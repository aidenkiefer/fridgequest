import type { BrowseRecipe, BrowserRecipe } from "../../components/recipes/recipe-browser";
import {
  resolveDishTags,
  resolveIngredientTags,
  type IngredientTagRow,
  type LinkRow,
} from "../tags/resolve.ts";
import { emptyFlavor, type IngredientTags } from "../tags/types.ts";
import type { Enums } from "../supabase/database.types";
import type { PantryLot, RecipeRequirement } from "./matching";

const units = new Set(["count", "g", "ml"]);
const sources = new Set(["personal", "original", "themealdb"]);

export type CatalogName = IngredientTagRow & { id: string; name: string };

export const pantryLotColumns = 
  "ingredient_id, custom_name_key, quantity, unit, expires_on, recipe_usage";

export type PantryRow = {
  ingredient_id: string | null;
  custom_name_key?: string | null;
  quantity: unknown;
  unit: unknown;
  expires_on: string | null;
  recipe_usage?: Enums<"recipe_usage">;
};

export type RecipeIngredientRow = {
  position: number;
  ingredient_id: string | null;
  custom_name?: string | null;
  custom_name_key?: string | null;
  quantity: unknown;
  unit: unknown;
  ingredients:
    | (IngredientTagRow & { name: string })
    | (IngredientTagRow & { name: string })[]
    | { name: string }
    | { name: string }[]
    | null;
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
  source_id?: string | null;
  source_url: string | null;
  attribution: string | null;
  image_url: string | null;
  cost_tier?: unknown;
  effort?: unknown;
  minutes?: unknown;
  kitchen_tags?: unknown;
  flavor_sweet?: unknown;
  flavor_savory?: unknown;
  flavor_salty?: unknown;
  flavor_sour?: unknown;
  flavor_spicy?: unknown;
  flavor_umami?: unknown;
  recipe_ingredients: RecipeIngredientRow[] | null;
  recipe_steps: RecipeStepRow[] | null;
};

/** Kitchen local calendar date. Call in the browser, not from the server clock. */
export { localCalendarDate as kitchenLocalDate } from "../pantry/local-date.ts";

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

function nestedIngredient(nested: RecipeIngredientRow["ingredients"]) {
  return Array.isArray(nested) ? nested[0] : nested;
}

function catalogName(
  ingredientId: string,
  nested: RecipeIngredientRow["ingredients"],
  names: ReadonlyMap<string, string>,
) {
  const fromJoin = nestedIngredient(nested)?.name;
  const name = fromJoin?.trim() || names.get(ingredientId)?.trim();
  return name || ingredientId;
}

function byPosition<T extends { position: number }>(rows: readonly T[]) {
  return [...rows].sort((a, b) => a.position - b.position);
}

/** An ingredient we know nothing about must stop a dish being called vegetarian or vegan. */
const unknownTags: IngredientTags = {
  cost: 1,
  flavor: emptyFlavor(),
  tags: [],
  pairs: [],
  swaps: [],
};

/** The one identity a row has, or null for a row with neither. */
function identity(row: { ingredient_id: string | null; custom_name_key?: string | null }) {
  if (row.ingredient_id) return { ingredientId: row.ingredient_id };
  if (row.custom_name_key) return { ingredientId: null, customKey: row.custom_name_key };
  return null;
}

export function toPantryLots(rows: readonly PantryRow[]): PantryLot[] {
  const lots: PantryLot[] = [];
  for (const row of rows) {
    const quantity = asQuantity(row.quantity);
    const unit = asUnit(row.unit);
    const item = identity(row);
    if (!item || quantity === null || unit === null) continue;
    lots.push({
      ...item,
      quantity,
      unit,
      expiresOn: row.expires_on,
      recipeUsage: row.recipe_usage ?? "ingredient",
    });
  }
  return lots;
}

/** Drop recipes nobody could cook, and everything the recipe list does not show. */
export function toBrowseRecipes(recipes: readonly BrowserRecipe[]): BrowseRecipe[] {
  return recipes
    .filter(({ ingredients, steps }) => ingredients.length && steps.length)
    .map(({ id, title, source, tags, ingredients }) => ({
      id,
      title,
      source,
      tags,
      ingredients: ingredients.map(({ ingredientId, customKey, name, quantity, unit }) => ({
        ingredientId,
        ...(ingredientId === null && { customKey }),
        name,
        quantity,
        unit,
      })),
    }));
}

export function toBrowserRecipe(
  row: RecipeRow,
  names: ReadonlyMap<string, string> = new Map(),
  catalog: ReadonlyMap<string, IngredientTagRow> = new Map(),
  links: readonly LinkRow[] = [],
): BrowserRecipe | null {
  if (!row.id || !row.title.trim() || !sources.has(row.source)) return null;

  const ingredients: BrowserRecipe["ingredients"][number][] = [];
  for (const line of byPosition(row.recipe_ingredients ?? [])) {
    const quantity = asQuantity(line.quantity);
    const unit = asUnit(line.unit);
    const item = identity(line);
    if (!item || quantity === null || unit === null) return null;
    if (item.ingredientId === null) {
      // The catalog knows no flavors, pairings or swaps for a cook's own ingredient.
      const name = line.custom_name?.trim() || item.customKey;
      ingredients.push({ ...item, name, quantity, unit, tags: null });
      continue;
    }
    const nested = nestedIngredient(line.ingredients);
    const tagRow = {
      ...(catalog.get(item.ingredientId) ?? {}),
      ...(nested && "id" in nested ? nested : {}),
      id: item.ingredientId,
      name: catalogName(item.ingredientId, line.ingredients, names),
    };
    ingredients.push({
      ingredientId: item.ingredientId,
      name: tagRow.name ?? item.ingredientId,
      quantity,
      unit,
      tags: resolveIngredientTags(tagRow, links),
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
    tags: resolveDishTags(
      row,
      ingredients.map((item) => item.tags ?? unknownTags),
      steps,
    ),
  };
}

export function toBrowserRecipes(
  rows: readonly RecipeRow[],
  names: ReadonlyMap<string, string> = new Map(),
  catalog: ReadonlyMap<string, IngredientTagRow> = new Map(),
  links: readonly LinkRow[] = [],
) {
  return rows
    .map((row) => toBrowserRecipe(row, names, catalog, links))
    .filter((recipe): recipe is BrowserRecipe => recipe !== null)
    .sort((a, b) => a.title.localeCompare(b.title));
}
