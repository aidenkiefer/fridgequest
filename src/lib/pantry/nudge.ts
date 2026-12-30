import type { Ingredient, PantryItem } from "@/components/pantry/inventory";

export type PantryNudge = {
  mood: "idle" | "sweat";
  line: string;
};

type Freshness = "expired" | "today" | "soon" | "fresh" | "undated" | null;

function freshness(expires: string | null, today: string | null): Freshness {
  if (!expires) return "undated";
  if (!today) return null;
  const days = (Date.parse(expires) - Date.parse(today)) / 86_400_000;
  if (days < 0) return "expired";
  if (days === 0) return "today";
  return days <= 3 ? "soon" : "fresh";
}

function itemName(
  item: PantryItem,
  catalog: ReadonlyMap<string, Ingredient>,
) {
  return item.custom_name ?? catalog.get(item.ingredient_id ?? "")?.name ?? "that item";
}

function rank(status: Freshness) {
  if (status === "expired") return 0;
  if (status === "today") return 1;
  if (status === "soon") return 2;
  return 3;
}

export function pantryNudge(
  items: readonly PantryItem[],
  catalog: readonly Ingredient[],
  today: string | null,
): PantryNudge {
  if (!items.length) {
    return { mood: "idle", line: "Add what you have and I'll help you cook." };
  }

  const ingredients = new Map(catalog.map((entry) => [entry.id, entry]));
  const urgent = items
    .map((item) => ({
      item,
      name: itemName(item, ingredients),
      status: freshness(item.expires_on, today),
    }))
    .filter((entry) => rank(entry.status) < 3)
    .sort((a, b) => rank(a.status) - rank(b.status) || a.name.localeCompare(b.name));

  if (!urgent.length) {
    return {
      mood: "idle",
      line: "Everything looks fresh. What shall we cook?",
    };
  }

  const first = urgent[0];
  // Food that is only close to its date has not wilted.
  const extra = urgent.filter(({ status }) => (status === "expired") === (first.status === "expired")).length - 1;
  const more = extra > 0 ? ` and ${extra} more` : "";
  const verb = extra > 0 ? "are" : "is";

  if (first.status === "expired") {
    return {
      mood: "sweat",
      line: `Your ${first.name}${more} already wilted. Cook ${extra > 0 ? "them" : "it"} or clear the shelf.`,
    };
  }

  return {
    mood: "sweat",
    line: `Your ${first.name}${more} ${verb} getting sleepy! Time to make something quick?`,
  };
}
