import type { BrowserRecipe } from "@/components/recipes/recipe-browser";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import {
  isRecipeId,
  toBrowserRecipe,
  toBrowserRecipes,
  toPantryLots,
  type CatalogName,
  type PantryRow,
  type RecipeRow,
} from "./snapshot-map";

export {
  kitchenLocalDate,
  type CatalogName,
} from "./snapshot-map";

export type RecipeKitchen = {
  recipes: BrowserRecipe[];
  lots: ReturnType<typeof toPantryLots>;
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
  | { status: "ok"; recipe: BrowserRecipe };

const recipeSelect = `
  id, title, source, source_url, attribution, image_url,
  recipe_ingredients (
    position, ingredient_id, quantity, unit,
    ingredients ( name )
  ),
  recipe_steps ( position, instruction, timer_seconds )
`;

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

async function catalogNames(
  supabase: NonNullable<Awaited<ReturnType<typeof getAuthenticatedUser>>>["supabase"],
) {
  const { data, error } = await supabase.from("ingredients").select("id, name");
  if (error) throw error;
  return new Map((data as CatalogName[] | null)?.map((row) => [row.id, row.name]));
}

/** Signed-in kitchen: visible recipes, catalog pantry lots. Custom lots omitted. */
export async function loadRecipeSnapshot(): Promise<RecipeSnapshotResult> {
  const auth = await requireAccount();
  if ("failure" in auth) return auth.failure;

  try {
    const { supabase, user } = auth.account;
    const [recipes, pantry, names] = await Promise.all([
      supabase
        .from("recipes")
        .select(recipeSelect)
        .or(`user_id.is.null,user_id.eq.${user.id}`)
        .order("title"),
      supabase
        .from("pantry_items")
        .select("ingredient_id, quantity, unit, expires_on")
        .not("ingredient_id", "is", null),
      catalogNames(supabase),
    ]);
    if (recipes.error) throw recipes.error;
    if (pantry.error) throw pantry.error;

    return {
      status: "ok",
      kitchen: {
        recipes: toBrowserRecipes((recipes.data ?? []) as RecipeRow[], names),
        lots: toPantryLots((pantry.data ?? []) as PantryRow[]),
      },
    };
  } catch {
    return { status: "error", message: loadError };
  }
}

/** One recipe the signed-in viewer may read. Ingredients and steps stay in position order. */
export async function loadAuthorizedRecipe(
  recipeId: string,
): Promise<AuthorizedRecipeResult> {
  const auth = await requireAccount();
  if ("failure" in auth) return auth.failure;
  if (!isRecipeId(recipeId)) return { status: "not-found" };

  try {
    const { supabase, user } = auth.account;
    const [{ data, error }, names] = await Promise.all([
      supabase
        .from("recipes")
        .select(recipeSelect)
        .eq("id", recipeId)
        .or(`user_id.is.null,user_id.eq.${user.id}`)
        .maybeSingle(),
      catalogNames(supabase),
    ]);
    if (error) throw error;
    const recipe = data ? toBrowserRecipe(data as RecipeRow, names) : null;
    return recipe ? { status: "ok", recipe } : { status: "not-found" };
  } catch {
    return { status: "error", message: loadError };
  }
}

/** Cooking RecipeReader shape: null unless the signed-in viewer can read that id. */
export async function readAuthorizedRecipe(
  recipeId: string,
): Promise<BrowserRecipe | null> {
  const result = await loadAuthorizedRecipe(recipeId);
  return result.status === "ok" ? result.recipe : null;
}
