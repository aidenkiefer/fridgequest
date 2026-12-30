import { matchesCatalogName } from "../../lib/pantry/catalog-names.ts";
import { resolveIngredientTags } from "../../lib/tags/resolve.ts";
import type { IngredientTags, KitchenTag } from "@/lib/tags/types";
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
  onLogMeal?: (id: string, quantity: number, requestId: string) => Promise<void>;
};

export { localCalendarDate as localDate } from "../../lib/pantry/local-date.ts";

export function freshness(
  expires: string | null,
  today: string | null,
): "expired" | "today" | "soon" | "fresh" | "undated" | null {
  if (!expires) return "undated";
  if (!today) return null;
  // Compare calendar dates, not elapsed local hours across DST changes.
  const days = (Date.parse(expires) - Date.parse(today)) / 86_400_000;
  if (days < 0) return "expired";
  if (days === 0) return "today";
  return days <= 3 ? "soon" : "fresh";
}

/** How far off the expiration date is. Each step has its own tile border. */
export const shelfLabels = {
  expired: "Expired",
  today: "Today",
  soon: "1–3 days",
  week: "4–7 days",
  fresh: "Over a week",
  undated: "No date",
};
export type Shelf = keyof typeof shelfLabels;

function daysLeft(expires: string | null, today: string | null) {
  return expires && today ? Math.round((Date.parse(expires) - Date.parse(today)) / 86_400_000) : null;
}

/** Splits "fresh" at a week. Everything else follows freshness(). */
export function shelfOf(expires: string | null, today: string | null): Shelf | null {
  const status = freshness(expires, today);
  return status === "fresh" && daysLeft(expires, today)! <= 7 ? "week" : status;
}

export function shelfText(days: number | null) {
  if (days === null) return "No date";
  if (days === 0) return "Expires today";
  if (days === 1) return "Expires tomorrow";
  if (days > 0) return `${days} days left`;
  return days === -1 ? "Expired yesterday" : `Expired ${-days} days ago`;
}

export const sortLabels = {
  expiry: "Expires first",
  name: "A to Z",
  category: "By category",
  used: "Most used",
};

/** Choices in one list widen it. Different lists narrow each other. */
export type PantryView = {
  query: string;
  sort: keyof typeof sortLabels;
  shelves: readonly Shelf[];
  kinds: readonly PantryKind[];
  categories: readonly (keyof typeof categories)[];
  tags: readonly KitchenTag[];
};

export const emptyView: PantryView = {
  query: "",
  sort: "expiry",
  shelves: [],
  kinds: [],
  categories: [],
  tags: [],
};

export type PantryEntry = {
  item: PantryItem;
  name: string;
  category: keyof typeof categories;
  ingredient: Ingredient | undefined;
  tags: IngredientTags | null;
  shelf: Shelf | null;
  days: number | null;
};

export function pantryEntries(
  { items, catalog, links = [] }: Pick<PantryProps, "items" | "catalog" | "links">,
  today: string | null,
): PantryEntry[] {
  const ingredients = new Map(catalog.map((entry) => [entry.id, entry]));
  return items.map((item) => {
    const ingredient = ingredients.get(item.ingredient_id ?? "");
    return {
      item,
      name: item.custom_name ?? ingredient?.name ?? item.ingredient_id ?? "",
      category: ingredient?.category ?? item.custom_category ?? "other",
      ingredient,
      tags: ingredient ? resolveIngredientTags(ingredient, links) : null,
      shelf: shelfOf(item.expires_on, today),
      days: daysLeft(item.expires_on, today),
    };
  });
}

const categoryOrder = Object.keys(categories);
const allows = <T,>(chosen: readonly T[], value: T | null) =>
  !chosen.length || (value !== null && chosen.includes(value));

export function viewPantry(entries: readonly PantryEntry[], view: PantryView): PantryEntry[] {
  const query = view.query.trim();
  return entries
    .filter(({ item, name, category, ingredient, tags, shelf }) =>
      allows(view.shelves, shelf) &&
      allows(view.kinds, item.pantry_kind) &&
      allows(view.categories, category) &&
      view.tags.every((tag) => tags?.tags.includes(tag)) &&
      (!query || matchesCatalogName({ id: ingredient?.id ?? "", name }, query)))
    .sort((a, b) => {
      const first =
        view.sort === "used" ? b.item.use_count - a.item.use_count
        : view.sort === "category" ? categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category)
        : view.sort === "name" ? a.name.localeCompare(b.name)
        : 0;
      // Ties go to whatever expires first. Undated food comes last.
      return first || (a.item.expires_on ?? "9999-99").localeCompare(b.item.expires_on ?? "9999-99") ||
        a.name.localeCompare(b.name);
    });
}
