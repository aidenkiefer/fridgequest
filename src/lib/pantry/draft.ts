import type { PantryDraft } from "@/components/pantry/inventory";

const categories = {
  produce: true,
  dairy: true,
  protein: true,
  pantry: true,
  other: true,
} as const;
const units = { count: true, g: true, ml: true } as const;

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
    return {
      ingredient_id: null,
      custom_name: name,
      custom_category: category,
      quantity,
      unit: draft.unit,
      expires_on: expires,
    };
  }

  if (typeof draft.ingredient_id !== "string" || !slug.test(draft.ingredient_id)) {
    return { error: "Choose an ingredient from the catalog." };
  }
  if (draft.custom_name != null || draft.custom_category != null) {
    return { error: "Catalog items keep the catalog name." };
  }

  return {
    ingredient_id: draft.ingredient_id,
    custom_name: null,
    custom_category: null,
    quantity,
    unit: draft.unit,
    expires_on: expires,
  };
}
