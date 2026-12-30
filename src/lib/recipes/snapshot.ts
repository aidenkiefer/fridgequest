import { isLocalCalendarDay } from "@/lib/pantry/local-date";
import type { BrowseRecipe, BrowserRecipe } from "@/components/recipes/recipe-browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import type { LinkRow } from "@/lib/tags/resolve";
import { limitRecipeAccess, type RecipeUse } from "./access";
import { quickMealOptions, type QuickMealOption, type QuickMealRow } from "./quick-meals";
import {
  isRecipeId,
  pantryLotColumns,
  toBrowseRecipes,
  toBrowserRecipe,
  toBrowserRecipes,
  toPantryLots,
  type CatalogName,
  type RecipeRow,
} from "./snapshot-map";

export {
  kitchenLocalDate,
  type CatalogName,
} from "./snapshot-map";

export type RecipeKitchen = {
  recipes: BrowseRecipe[];
  lots: ReturnType<typeof toPantryLots>;
  /** Unfiltered by date: the browser applies the cook's local day. */
  quickMeals: QuickMealRow[];
};

export type RecipeLoadFailure =
  | { status: "unconfigured" }
  | { status: "signed-out" }
  | { status: "error"; message: string };

export type RecipeSnapshotResult =
  | RecipeLoadFailure
  | { status: "ok"; kitchen: RecipeKitchen };

export type AuthorizedRecipeResult =
  | RecipeLoadFailure
  | { status: "not-found" }
  /** `names` covers the ingredients its pairings and swaps point to. */
  | { status: "ok"; recipe: BrowserRecipe; names: Record<string, string> };

const recipeSelect = `
  id, title, source, source_id, source_url, attribution, image_url,
  cost_tier, effort, minutes, kitchen_tags,
  flavor_sweet, flavor_savory, flavor_salty, flavor_sour, flavor_spicy, flavor_umami,
  recipe_ingredients (
    position, ingredient_id, quantity, unit,
    ingredients (
      name, category, cost_tier, kitchen_tags,
      flavor_sweet, flavor_savory, flavor_salty, flavor_sour, flavor_spicy, flavor_umami
    )
  ),
  recipe_steps ( position, instruction, timer_seconds )
`;

const ingredientTagSelect =
  "id, name, category, cost_tier, kitchen_tags, flavor_sweet, flavor_savory, flavor_salty, flavor_sour, flavor_spicy, flavor_umami";

const loadError = "We couldn’t load your recipes. Try again.";

async function requireAccount(): Promise<
  | { account: NonNullable<Awaited<ReturnType<typeof getAuthenticatedUser>>> }
  | { failure: RecipeLoadFailure }
> {
  const account = await getAuthenticatedUser();
  if (account) return { account };
  return {
    failure: {
      status: isSupabaseConfigured() ? "signed-out" : "unconfigured",
    },
  };
}

async function catalogLookup(
  supabase: NonNullable<Awaited<ReturnType<typeof getAuthenticatedUser>>>["supabase"],
) {
  const [{ data, error }, links] = await Promise.all([
    supabase.from("ingredients").select(ingredientTagSelect),
    supabase.from("ingredient_links").select("ingredient_id, related_id, kind"),
  ]);
  if (error) throw error;
  if (links.error) throw links.error;
  const rows = (data ?? []) as CatalogName[];
  return {
    names: new Map(rows.map((row) => [row.id, row.name])),
    catalog: new Map(rows.map((row) => [row.id, row])),
    links: (links.data ?? []) as LinkRow[],
  };
}

/** Signed-in kitchen: visible recipes, catalog pantry lots. Custom lots omitted. */
function selectQuickMeals(
  { supabase, user }: NonNullable<Awaited<ReturnType<typeof getAuthenticatedUser>>>,
) {
  return supabase
    .from("pantry_items")
    .select("id, custom_name, custom_look, pantry_kind, quantity, unit, expires_on, ingredients(name)")
    .eq("user_id", user.id)
    .in("pantry_kind", ["leftover", "ready_meal"])
    .gt("quantity", 0);
}

export async function loadRecipeSnapshot(): Promise<RecipeSnapshotResult> {
  const auth = await requireAccount();
  if ("failure" in auth) return auth.failure;

  try {
    const { supabase, user } = auth.account;
    const [recipes, pantry, catalog, quickMeals] = await Promise.all([
      supabase
        .from("recipes")
        .select(recipeSelect)
        .or(`user_id.is.null,user_id.eq.${user.id}`)
        .order("title"),
      supabase
        .from("pantry_items")
        .select(pantryLotColumns)
        .not("ingredient_id", "is", null),
      catalogLookup(supabase),
      selectQuickMeals(auth.account).order("id"),
    ]);
    if (recipes.error) throw recipes.error;
    if (pantry.error) throw pantry.error;
    if (quickMeals.error) throw quickMeals.error;

    return {
      status: "ok",
      kitchen: {
        recipes: toBrowseRecipes(
          toBrowserRecipes(
            (recipes.data ?? []) as RecipeRow[],
            catalog.names,
            catalog.catalog,
            catalog.links,
          ),
        ),
        lots: toPantryLots(pantry.data ?? []),
        quickMeals: quickMeals.data ?? [],
      },
    };
  } catch {
    return { status: "error", message: loadError };
  }
}

/** One recipe the signed-in viewer may open. Ingredients and steps stay in position order. */
export async function loadAuthorizedRecipe(
  recipeId: string,
  use: RecipeUse = "view",
): Promise<AuthorizedRecipeResult> {
  const auth = await requireAccount();
  if ("failure" in auth) return auth.failure;
  if (!isRecipeId(recipeId)) return { status: "not-found" };

  try {
    const { supabase, user } = auth.account;
    const [{ data, error }, catalog] = await Promise.all([
      limitRecipeAccess(
        supabase.from("recipes").select(recipeSelect).eq("id", recipeId),
        use,
        user.id,
      ).maybeSingle(),
      catalogLookup(supabase),
    ]);
    if (error) throw error;
    const recipe = data
      ? toBrowserRecipe(
          data as RecipeRow,
          catalog.names,
          catalog.catalog,
          catalog.links,
        )
      : null;
    if (!recipe) return { status: "not-found" };
    const related = recipe.ingredients.flatMap(({ tags }) => [
      ...(tags?.pairs ?? []),
      ...(tags?.swaps ?? []),
    ]);
    const names = Object.fromEntries(
      related.flatMap((id) => {
        const name = catalog.names.get(id);
        return name ? [[id, name]] : [];
      }),
    );
    return { status: "ok", recipe, names };
  } catch {
    return { status: "error", message: loadError };
  }
}

/** Cooking RecipeReader shape: null unless the signed-in viewer can cook that id. */
export async function readAuthorizedRecipe(
  recipeId: string,
): Promise<BrowserRecipe | null> {
  const result = await loadAuthorizedRecipe(recipeId, "cook");
  return result.status === "ok" ? result.recipe : null;
}

export type QuickMealResult =
  | RecipeLoadFailure
  | { status: "invalid-date" }
  | { status: "ok"; meals: QuickMealOption[] };

/** Standalone pantry portions for the cook's local day, regardless of recipe usage. */
export async function loadQuickMeals(today: string): Promise<QuickMealResult> {
  const auth = await requireAccount();
  if ("failure" in auth) return auth.failure;
  if (!isLocalCalendarDay(today)) return { status: "invalid-date" };

  try {
    const { data, error } = await selectQuickMeals(auth.account)
      .or(`expires_on.is.null,expires_on.gte.${today}`)
      .order("expires_on", { nullsFirst: false })
      .order("id");
    if (error) throw error;
    return { status: "ok", meals: quickMealOptions(data ?? [], today) };
  } catch {
    return { status: "error", message: "We couldn’t load your quick meals. Try again." };
  }
}
