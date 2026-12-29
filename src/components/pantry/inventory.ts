import type { Enums, Tables } from "@/lib/supabase/database.types";

export const units = { count: "Count", g: "Grams (g)", ml: "Milliliters (ml)" };
export const categories = {
  produce: "Produce",
  dairy: "Dairy",
  protein: "Protein",
  pantry: "Pantry staples",
  other: "Other",
};

export type PantryKind = Enums<"pantry_kind">;
export type RecipeUsage = Enums<"recipe_usage">;

export const kindLabels: Record<PantryKind, string> = {
  regular: "Regular",
  staple: "Staple",
  leftover: "Leftover",
  ready_meal: "Quick meal",
};
export const kindViews: Record<PantryKind, string> = {
  regular: "Regular",
  staple: "Staples",
  leftover: "Leftovers",
  ready_meal: "Quick Meals",
};

export function isQuickKind(kind: PantryKind) {
  return kind === "leftover" || kind === "ready_meal";
}

/** What a new item of this kind does in recipe matching unless the cook says otherwise. */
export function defaultUsage(kind: PantryKind): RecipeUsage {
  return isQuickKind(kind) ? "excluded" : "ingredient";
}

/** Changing kind applies that kind's default. Changing back restores the saved choice. */
export function usageForKind(
  saved: Pick<PantryItem, "pantry_kind" | "recipe_usage"> | null,
  kind: PantryKind,
): RecipeUsage {
  return saved && saved.pantry_kind === kind ? saved.recipe_usage : defaultUsage(kind);
}

/** Three calendar days after the cook's local date (YYYY-MM-DD). */
export function suggestedLeftoverDate(today: string) {
  return new Date(Date.parse(today) + 3 * 86_400_000).toISOString().slice(0, 10);
}

/** Art for a leftover or quick meal that has no catalog ingredient of its own. */
export function quickArt(kind: PantryKind) {
  return isQuickKind(kind)
    ? `/art/ingredients/${kind === "leftover" ? "leftovers" : "ready-meal"}.png`
    : null;
}

export type Ingredient = Tables<"ingredients">;

export type PantryDraft = (
  | { ingredient_id: string; custom_name: null; custom_category: null; custom_look?: null }
  | {
      ingredient_id: null;
      custom_name: string;
      custom_category: keyof typeof categories | null;
      /** A chosen picture, from formatLook(). Null follows the name. */
      custom_look?: string | null;
    }
) & {
  quantity: number;
  unit: keyof typeof units;
  expires_on: string | null;
  pantry_kind?: Enums<"pantry_kind">;
  recipe_usage?: Enums<"recipe_usage">;
};

export type PantryItem = Pick<
  Tables<"pantry_items">,
  | "id"
  | "ingredient_id"
  | "custom_name"
  | "custom_category"
  | "quantity"
  | "unit"
  | "expires_on"
  | "use_count"
  | "pantry_kind"
  | "recipe_usage"
> & { custom_look?: string | null };

export type PantryProps = {
  catalog: readonly Ingredient[];
  items: readonly PantryItem[];
  links?: readonly { ingredient_id: string; related_id: string; kind: string }[];
  temporary?: boolean;
  /** Offer the picture picker for custom items. Saving needs pantry_items.custom_look. */
  customLooks?: boolean;
  onAdd: (draft: PantryDraft) => Promise<void>;
  onEdit: (id: string, draft: PantryDraft) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
};

export const freshnessLabels = {
  expired: "Expired",
  today: "Expires today",
  soon: "Use soon",
  fresh: "Fresh",
  undated: "No date",
};

export { localCalendarDate as localDate } from "../../lib/pantry/local-date.ts";

export function freshness(
  expires: string | null,
  today: string | null,
): keyof typeof freshnessLabels | null {
  if (!expires) return "undated";
  if (!today) return null;
  // Compare calendar dates, not elapsed local hours across DST changes.
  const days = (Date.parse(expires) - Date.parse(today)) / 86_400_000;
  if (days < 0) return "expired";
  if (days === 0) return "today";
  return days <= 3 ? "soon" : "fresh";
}

export function visibleItems(
  { items, catalog, links = [] }: Pick<PantryProps, "items" | "catalog" | "links">,
  today: string | null,
  filter: string,
  sort: string,
  kind: PantryKind | "" = "",
) {
  const ingredients = new Map(catalog.map((entry) => [entry.id, entry]));
  return items
    .map((item) => {
      const ingredient = ingredients.get(item.ingredient_id ?? "");
      return {
        item,
        name: item.custom_name ?? ingredient?.name ?? item.ingredient_id,
        category: ingredient?.category ?? item.custom_category ?? "other",
        icon: ingredient?.icon_key,
        ingredient,
        links,
        status: freshness(item.expires_on, today),
      };
    })
    .filter(({ item }) => !kind || item.pantry_kind === kind)
    .filter(({ category, status }) => !filter || filter === category || filter === status)
    .sort((a, b) => {
      if (sort === "used") return b.item.use_count - a.item.use_count;
      if (sort === "category") return a.category.localeCompare(b.category);
      if (!a.item.expires_on) return b.item.expires_on ? 1 : 0;
      if (!b.item.expires_on) return -1;
      return a.item.expires_on.localeCompare(b.item.expires_on);
    });
}
