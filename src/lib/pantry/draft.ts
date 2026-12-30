import type { PantryDraft } from "@/components/pantry/inventory";
import { formatLook, parseLook } from "../../components/art/ingredient-families.ts";
import { Constants, type Enums } from "../supabase/database.types.ts";

const categories = {
  produce: true,
  dairy: true,
  protein: true,
  pantry: true,
  other: true,
} as const;
const units = { count: true, g: true, ml: true } as const;

const pantryKinds = new Set<unknown>(Constants.public.Enums.pantry_kind);
const recipeUsages = new Set<unknown>(Constants.public.Enums.recipe_usage);

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const slug = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const calendarDate = /^\d{4}-\d{2}-\d{2}$/;
const maxQuantity = 9_999_999_999.9999;

export function isPantryItemId(value: unknown): value is string {
  return typeof value === "string" && uuid.test(value);
}

function isCategory(value: unknown): value is keyof typeof categories {
  return typeof value === "string" && value in categories;
}

function isUnit(value: unknown): value is keyof typeof units {
  return typeof value === "string" && value in units;
}

function isPantryKind(value: unknown): value is Enums<"pantry_kind"> {
  return pantryKinds.has(value);
}

function isRecipeUsage(value: unknown): value is Enums<"recipe_usage"> {
  return recipeUsages.has(value);
}

function isCalendarDate(value: string) {
  if (!calendarDate.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function quantityValue(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (value <= 0 || value > maxQuantity) return null;
  const rounded = Math.round(value * 10_000) / 10_000;
  return rounded > 0 ? rounded : null;
}

/** Re-check editor drafts on the server. Never trust the client payload. */
export function parsePantryDraft(input: unknown): PantryDraft | { error: string } {
  if (!input || typeof input !== "object") {
    return { error: "Enter a pantry item to save." };
  }

  const draft = input as Record<string, unknown>;
  const quantity = quantityValue(draft.quantity);
  if (quantity === null) return { error: "Enter a quantity greater than zero." };
  if (!isUnit(draft.unit)) return { error: "Choose count, grams, or milliliters." };

  const expires =
    draft.expires_on === null || draft.expires_on === undefined || draft.expires_on === ""
      ? null
      : draft.expires_on;
  if (expires !== null && (typeof expires !== "string" || !isCalendarDate(expires))) {
    return { error: "Enter a real expiration date, or leave it blank." };
  }

  const { pantry_kind: pantryKind, recipe_usage: recipeUsage } = draft;
  if (pantryKind !== undefined && !isPantryKind(pantryKind)) {
    return { error: "Choose a pantry item kind." };
  }
  if (recipeUsage !== undefined && !isRecipeUsage(recipeUsage)) {
    return { error: "Choose how the item can be used in recipes." };
  }

  // An omitted value uses the database default on insert and preserves an edit's
  // current classification. Explicit choices are independent of each other.
  const fields = {
    quantity,
    unit: draft.unit,
    expires_on: expires,
    ...(pantryKind === undefined ? {} : { pantry_kind: pantryKind }),
    ...(recipeUsage === undefined ? {} : { recipe_usage: recipeUsage }),
  };

  if (draft.ingredient_id === null) {
    const name = typeof draft.custom_name === "string" ? draft.custom_name.trim() : "";
    if (name.length < 1 || name.length > 100) {
      return { error: "Enter an item name of 1 to 100 characters." };
    }
    const category =
      draft.custom_category === null || draft.custom_category === undefined
        ? null
        : draft.custom_category;
    if (category !== null && !isCategory(category)) {
      return { error: "Choose a pantry category." };
    }
    const { custom_look: customLook } = draft;
    const look = parseLook(customLook);
    if (customLook != null && !look) return { error: "Choose a picture from the list." };
    return {
      ingredient_id: null,
      custom_name: name,
      custom_category: category,
      ...(customLook === undefined ? {} : { custom_look: look && formatLook(look) }),
      ...fields,
    };
  }

  if (typeof draft.ingredient_id !== "string" || !slug.test(draft.ingredient_id)) {
    return { error: "Choose an ingredient from the catalog." };
  }
  if (draft.custom_name != null || draft.custom_category != null || draft.custom_look != null) {
    return { error: "Catalog items keep the catalog name." };
  }

  return {
    ingredient_id: draft.ingredient_id,
    custom_name: null,
    custom_category: null,
    ...(draft.custom_look === undefined ? {} : { custom_look: null }),
    ...fields,
  };
}
