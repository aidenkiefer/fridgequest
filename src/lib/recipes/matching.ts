import { isLocalCalendarDay } from "../pantry/local-date.ts";
import type { Enums } from "../supabase/database.types";

/**
 * Adapters supply normalized quantities, never free-text measures. A line has a
 * catalog ID, or the key the database made from the cook's own ingredient name.
 */
export type RecipeRequirement = {
  ingredientId: string | null;
  customKey?: string | null;
  quantity: number;
  unit: "count" | "g" | "ml";
};

export type PantryLot = RecipeRequirement & {
  expiresOn?: string | null;
  recipeUsage?: Enums<"recipe_usage">;
};

export type MissingIngredient = Pick<RecipeRequirement, "ingredientId" | "customKey" | "unit"> & {
  required: number;
  available: number;
  missing: number;
};

export type RecipeMatch = {
  canCook: boolean;
  missing: MissingIngredient[];
  earliestExpiry: string | null;
};

function isValid({ ingredientId, customKey, quantity, unit }: RecipeRequirement) {
  const identity = ingredientId ?? customKey;
  return (
    typeof identity === "string" &&
    identity.trim() !== "" &&
    Number.isFinite(quantity) &&
    quantity > 0 &&
    (unit === "count" || unit === "g" || unit === "ml")
  );
}

// Never infer density, piece weight or serving size from an ingredient ID.
// A custom name never matches a catalog item, even when the text is the same.
export function stockKey({
  ingredientId,
  customKey,
  unit,
}: Pick<RecipeRequirement, "ingredientId" | "customKey" | "unit">) {
  return ingredientId === null ? `${unit}:custom:${customKey}` : `${unit}:catalog:${ingredientId}`;
}

function earlier(a: string | null, b: string | null) {
  return a === null || (b !== null && b < a) ? b : a;
}

// Drop floating-point noise after each addition so it can't build up across
// lots (e.g. fifty 0.1 g lots must cover 5 g). Keep whole counts exact.
function amount(value: number) {
  return Number.isInteger(value) ? value : Number(value.toPrecision(15));
}

// Subtracting close amounts leaves noise that 15 digits still shows (453.59 -
// 453.58). Amounts are stored to 4 places, so a real shortfall is never finer.
function shortfall(required: number, available: number) {
  const gap = required - available;
  return Number(gap.toFixed(4)) || gap;
}

function indexPantry(lots: readonly PantryLot[], today: string) {
  if (!isLocalCalendarDay(today)) throw new RangeError("Expected a local date (YYYY-MM-DD)");
  const stock = new Map<string, { quantity: number; expiry: string | null }>();
  for (const lot of lots) {
    // Requirements name an exact ingredient and unit. Add-ons can satisfy
    // those exact keys, and no category or substitution pool sees their stock.
    if (lot.recipeUsage === "excluded") continue;
    const expiry = lot.expiresOn ?? null;
    if (!isValid(lot) || (expiry !== null && (!isLocalCalendarDay(expiry) || expiry < today))) {
      continue;
    }
    const key = stockKey(lot);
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
    const key = stockKey(line);
    const quantity = amount((totals.get(key)?.quantity ?? 0) + line.quantity);
    if (!Number.isFinite(quantity)) {
      return { canCook: false, missing: [], earliestExpiry: null };
    }
    totals.set(key, { ...line, quantity });
  }

  const missing: MissingIngredient[] = [];
  let earliestExpiry: string | null = null;
  for (const [key, { ingredientId, customKey, unit, quantity }] of totals) {
    const lot = stock.get(key);
    const available = lot?.quantity ?? 0;
    earliestExpiry = earlier(earliestExpiry, lot?.expiry ?? null);
    if (quantity > available) {
      missing.push({
        ingredientId,
        ...(ingredientId === null && { customKey }),
        unit,
        required: quantity,
        available,
        missing: shortfall(quantity, available),
      });
    }
  }
  const canCook = totals.size > 0 && missing.length === 0;
  return { canCook, missing, earliestExpiry: canCook ? earliestExpiry : null };
}

export type NamedRequirement = RecipeRequirement & { name: string };

/** A recipe ingredient against the pantry. Nothing is missing when it is covered. */
export type ChecklistLine = NamedRequirement & { missing: number; available: number };

/** Each ingredient once, in recipe order, with repeated lines added together. */
export function ingredientChecklist<T extends NamedRequirement>(
  ingredients: readonly T[],
  lots: readonly PantryLot[],
  today: string,
): (T & ChecklistLine)[] {
  const { missing } = matchRecipe(ingredients, lots, today);
  const gaps = new Map(missing.map((gap) => [stockKey(gap), gap]));
  const lines = new Map<string, T & ChecklistLine>();
  for (const line of ingredients) {
    const key = stockKey(line);
    const quantity = amount((lines.get(key)?.quantity ?? 0) + line.quantity);
    const gap = gaps.get(key);
    lines.set(key, {
      ...(lines.get(key) ?? line),
      quantity,
      missing: gap?.missing ?? 0,
      available: gap?.available ?? quantity,
    });
  }
  return [...lines.values()];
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
