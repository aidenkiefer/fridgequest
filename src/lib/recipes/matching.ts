import { isLocalCalendarDay } from "../pantry/local-date.ts";
import type { Enums } from "../supabase/database.types";

/** Adapters supply catalog IDs and normalized quantities, never free-text measures. */
export type RecipeRequirement = {
  ingredientId: string;
  quantity: number;
  unit: "count" | "g" | "ml";
};

export type PantryLot = RecipeRequirement & {
  expiresOn?: string | null;
  recipeUsage?: Enums<"recipe_usage">;
};

export type MissingIngredient = Pick<RecipeRequirement, "ingredientId" | "unit"> & {
  required: number;
  available: number;
  missing: number;
};

export type RecipeMatch = {
  canCook: boolean;
  missing: MissingIngredient[];
  earliestExpiry: string | null;
};

function isValid({ ingredientId, quantity, unit }: RecipeRequirement) {
  return (
    typeof ingredientId === "string" &&
    ingredientId.trim() !== "" &&
    Number.isFinite(quantity) &&
    quantity > 0 &&
    (unit === "count" || unit === "g" || unit === "ml")
  );
}

// Never infer density, piece weight or serving size from an ingredient ID.
function keyOf({ ingredientId, unit }: RecipeRequirement) {
  return `${unit}:${ingredientId}`;
}

function earlier(a: string | null, b: string | null) {
  return a === null || (b !== null && b < a) ? b : a;
}

// Drop floating-point noise after each addition so it can't build up across
// lots (e.g. fifty 0.1 g lots must cover 5 g). Keep whole counts exact.
function amount(value: number) {
  return Number.isInteger(value) ? value : Number(value.toPrecision(15));
}

function indexPantry(lots: readonly PantryLot[], today: string) {
  if (!isLocalCalendarDay(today)) throw new RangeError("Expected a local date (YYYY-MM-DD)");
  const stock = new Map<string, { quantity: number; expiry: string | null }>();
  for (const lot of lots) {
    // All current requirements name a catalog ID and unit. Add-ons can satisfy
    // those exact keys, and no category or substitution pool sees their stock.
    if (lot.recipeUsage === "excluded") continue;
    const expiry = lot.expiresOn ?? null;
    if (!isValid(lot) || (expiry !== null && (!isLocalCalendarDay(expiry) || expiry < today))) {
      continue;
    }
    const key = keyOf(lot);
    const prior = stock.get(key);
    stock.set(key, {
      quantity: amount((prior?.quantity ?? 0) + lot.quantity),
      expiry: earlier(prior?.expiry ?? null, expiry),
    });
  }
  return stock;
}

function compareStock(
  requirements: readonly RecipeRequirement[],
  stock: ReturnType<typeof indexPantry>,
): RecipeMatch {
  // Sum repeated lines before comparing, so two steps can't reuse the same lot.
  const totals = new Map<string, RecipeRequirement>();
  for (const line of requirements) {
    if (!isValid(line)) return { canCook: false, missing: [], earliestExpiry: null };
    const key = keyOf(line);
    const quantity = amount((totals.get(key)?.quantity ?? 0) + line.quantity);
    if (!Number.isFinite(quantity)) {
      return { canCook: false, missing: [], earliestExpiry: null };
    }
    totals.set(key, { ...line, quantity });
  }

  const missing: MissingIngredient[] = [];
  let earliestExpiry: string | null = null;
  for (const [key, { ingredientId, unit, quantity }] of totals) {
    const lot = stock.get(key);
    const available = lot?.quantity ?? 0;
    earliestExpiry = earlier(earliestExpiry, lot?.expiry ?? null);
    if (quantity > available) {
      missing.push({
        ingredientId,
        unit,
        required: quantity,
        available,
        missing: amount(quantity - available),
      });
    }
  }
  const canCook = totals.size > 0 && missing.length === 0;
  return { canCook, missing, earliestExpiry: canCook ? earliestExpiry : null };
}

export type NamedRequirement = RecipeRequirement & { name: string };

export type PantrySplit = {
  owned: NamedRequirement[];
  needed: (NamedRequirement & { missing: number; available: number })[];
};

/** Split recipe lines into pantry-covered ingredients and still-needed amounts. */
export function splitOwnedAndNeeded(
  ingredients: readonly NamedRequirement[],
  lots: readonly PantryLot[],
  today: string,
): PantrySplit {
  const match = matchRecipe(ingredients, lots, today);
  const missing = new Map(
    match.missing.map((line) => [`${line.unit}:${line.ingredientId}`, line]),
  );
  const owned: NamedRequirement[] = [];
  const needed: PantrySplit["needed"] = [];
  const seen = new Set<string>();

  for (const line of ingredients) {
    const key = `${line.unit}:${line.ingredientId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const gap = missing.get(key);
    if (gap) {
      needed.push({
        ...line,
        quantity: gap.required,
        missing: gap.missing,
        available: gap.available,
      });
    } else {
      const quantity = ingredients
        .filter(
          (item) =>
            item.ingredientId === line.ingredientId && item.unit === line.unit,
        )
        .reduce((sum, item) => sum + item.quantity, 0);
      owned.push({ ...line, quantity });
    }
  }

  return { owned, needed };
}

/** Pass the kitchen's local YYYY-MM-DD. Lots expiring today are still usable. */
export function matchRecipe(
  requirements: readonly RecipeRequirement[],
  lots: readonly PantryLot[],
  today: string,
): RecipeMatch {
  return compareStock(requirements, indexPantry(lots, today));
}

/** Match many recipes against one pantry, in the same order, indexing the pantry once. */
export function matchRecipes(
  recipes: readonly { ingredients: readonly RecipeRequirement[] }[],
  lots: readonly PantryLot[],
  today: string,
): RecipeMatch[] {
  const stock = indexPantry(lots, today);
  return recipes.map((recipe) => compareStock(recipe.ingredients, stock));
}

/** Compare each option independently, earliest expiry first, retaining ties. */
export function suggestRecipes<T extends { ingredients: readonly RecipeRequirement[] }>(
  recipes: readonly T[],
  lots: readonly PantryLot[],
  today: string,
): T[] {
  const stock = indexPantry(lots, today);
  return recipes
    .map((recipe) => ({ recipe, ...compareStock(recipe.ingredients, stock) }))
    .filter((match) => match.canCook)
    .sort((a, b) => {
      if (a.earliestExpiry === b.earliestExpiry) return 0;
      return earlier(a.earliestExpiry, b.earliestExpiry) === a.earliestExpiry ? -1 : 1;
    })
    .map(({ recipe }) => recipe);
}
