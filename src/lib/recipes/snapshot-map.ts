import type { BrowserRecipe } from "../../components/recipes/recipe-browser";
import type { PantryLot, RecipeRequirement } from "./matching";

const units = new Set(["count", "g", "ml"]);
const sources = new Set(["personal", "original", "themealdb"]);

export type CatalogName = { id: string; name: string };

export type PantryRow = {
  ingredient_id: string | null;
  quantity: unknown;
  unit: unknown;
  expires_on: string | null;
};

export type RecipeIngredientRow = {
  position: number;
  ingredient_id: string;
  quantity: unknown;
  unit: unknown;
  ingredients: { name: string } | { name: string }[] | null;
};

export type RecipeStepRow = {
  position: number;
  instruction: string;
  timer_seconds: number | null;
};

export type RecipeRow = {
  id: string;
  title: string;
  source: string;
  source_url: string | null;
  attribution: string | null;
  image_url: string | null;
  recipe_ingredients: RecipeIngredientRow[] | null;
  recipe_steps: RecipeStepRow[] | null;
};

/** Kitchen local calendar date. Call in the browser, not from the server clock. */
export function kitchenLocalDate(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function isRecipeId(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function asQuantity(value: unknown) {
  const quantity = typeof value === "number" ? value : Number(value);
  return Number.isFinite(quantity) && quantity > 0 ? quantity : null;
}

function asUnit(value: unknown): RecipeRequirement["unit"] | null {
  return typeof value === "string" && units.has(value)
    ? (value as RecipeRequirement["unit"])
    : null;
}

function catalogName(
  ingredientId: string,
  nested: RecipeIngredientRow["ingredients"],
  names: ReadonlyMap<string, string>,
) {
  const fromJoin = Array.isArray(nested) ? nested[0]?.name : nested?.name;
  const name = fromJoin?.trim() || names.get(ingredientId)?.trim();
  return name || ingredientId;
}

function byPosition<T extends { position: number }>(rows: readonly T[]) {
  return [...rows].sort((a, b) => a.position - b.position);
}

/** Catalog lots only. Custom pantry names cannot match recipe requirements. */
export function toPantryLots(rows: readonly PantryRow[]): PantryLot[] {
  const lots: PantryLot[] = [];
  for (const row of rows) {
    const quantity = asQuantity(row.quantity);
    const unit = asUnit(row.unit);
    if (!row.ingredient_id || quantity === null || unit === null) continue;
    lots.push({
      ingredientId: row.ingredient_id,
      quantity,
      unit,
      expiresOn: row.expires_on,
    });
  }
  return lots;
}

export function toBrowserRecipe(
  row: RecipeRow,
  names: ReadonlyMap<string, string> = new Map(),
): BrowserRecipe | null {
  if (!row.id || !row.title.trim() || !sources.has(row.source)) return null;

  const ingredients: BrowserRecipe["ingredients"][number][] = [];
  for (const line of byPosition(row.recipe_ingredients ?? [])) {
    const quantity = asQuantity(line.quantity);
    const unit = asUnit(line.unit);
    if (!line.ingredient_id || quantity === null || unit === null) return null;
    ingredients.push({
      ingredientId: line.ingredient_id,
      name: catalogName(line.ingredient_id, line.ingredients, names),
      quantity,
      unit,
    });
  }

  const steps = byPosition(row.recipe_steps ?? [])
    .filter((step) => step.instruction.trim())
    .map((step) => ({
      instruction: step.instruction,
      timer_seconds: step.timer_seconds,
    }));

  return {
    id: row.id,
    title: row.title,
    source: row.source as BrowserRecipe["source"],
    source_url: row.source_url,
    attribution: row.attribution,
    image_url: row.image_url,
    ingredients,
    steps,
  };
}

export function toBrowserRecipes(
  rows: readonly RecipeRow[],
  names: ReadonlyMap<string, string> = new Map(),
) {
  return rows
    .map((row) => toBrowserRecipe(row, names))
    .filter((recipe): recipe is BrowserRecipe => recipe !== null)
    .sort((a, b) => a.title.localeCompare(b.title));
}
