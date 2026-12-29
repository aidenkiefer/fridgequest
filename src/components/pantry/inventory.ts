import type { Enums, Tables } from "@/lib/supabase/database.types";

export const units = { count: "Count", g: "Grams (g)", ml: "Milliliters (ml)" };
export const categories = {
  produce: "Produce",
  dairy: "Dairy",
  protein: "Protein",
  pantry: "Pantry staples",
  other: "Other",
};

export type Ingredient = Tables<"ingredients">;

export type PantryDraft = (
  | { ingredient_id: string; custom_name: null; custom_category: null }
  | {
      ingredient_id: null;
      custom_name: string;
      custom_category: keyof typeof categories | null;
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
>;

export type PantryProps = {
  catalog: readonly Ingredient[];
  items: readonly PantryItem[];
  links?: readonly { ingredient_id: string; related_id: string; kind: string }[];
  temporary?: boolean;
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
    .filter(({ category, status }) => !filter || filter === category || filter === status)
    .sort((a, b) => {
      if (sort === "used") return b.item.use_count - a.item.use_count;
      if (sort === "category") return a.category.localeCompare(b.category);
      if (!a.item.expires_on) return b.item.expires_on ? 1 : 0;
      if (!b.item.expires_on) return -1;
      return a.item.expires_on.localeCompare(b.item.expires_on);
    });
}
