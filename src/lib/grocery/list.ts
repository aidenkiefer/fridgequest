import { formatMeasure } from "../recipes/measures.ts";
import type { UnitSystem } from "../units";

export type GroceryUnit = "count" | "g" | "ml";

export type GroceryLine = {
  id: string;
  ingredientId: string | null;
  name: string;
  iconKey?: string;
  quantity: number;
  unit: GroceryUnit;
};

export type SharedGroceryLine = {
  name: string;
  quantity: number;
  unit: GroceryUnit;
};

const units = new Set(["count", "g", "ml"]);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const token = /^[a-f0-9]{64}$/;
const calendarDate = /^\d{4}-\d{2}-\d{2}$/;

export function isGroceryItemId(value: unknown): value is string {
  return typeof value === "string" && uuid.test(value);
}

export function isShareToken(value: unknown): value is string {
  return typeof value === "string" && token.test(value);
}

export function isKitchenDate(value: unknown): value is string {
  if (typeof value !== "string" || !calendarDate.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function asGroceryUnit(value: unknown): GroceryUnit | null {
  return typeof value === "string" && units.has(value) ? (value as GroceryUnit) : null;
}

export function asQuantity(value: unknown) {
  const quantity = typeof value === "number" ? value : Number(value);
  return Number.isFinite(quantity) && quantity > 0 ? quantity : null;
}

export function groceryListText(
  items: readonly (Pick<GroceryLine, "name" | "quantity" | "unit"> & { ingredientId?: string | null })[],
  system: UnitSystem = "metric",
) {
  if (!items.length) return "Grocery list";
  return ["Grocery list", ...items.map(({ name, quantity, unit, ingredientId }) =>
    `- ${name}: ${formatMeasure(quantity, unit, system, ingredientId)}`)].join("\n");
}

export function groceryErrorMessage(code: string | undefined, message: string | undefined) {
  if (code === "42501") return "Sign in to use your grocery list.";
  if (message?.includes("already_on_list") || code === "23505") {
    return "Those missing items are already on your grocery list.";
  }
  if (message?.includes("nothing_missing")) {
    return "Your pantry already has enough for this recipe.";
  }
  if (message?.includes("recipe_unavailable")) return "That recipe is unavailable.";
  if (message?.includes("item_unavailable")) return "That item is no longer on your list.";
  return "We couldn’t update your grocery list. Please try again.";
}
