import type { Ingredient, PantryItem } from "@/components/pantry/inventory";
import { catalogIngredientTags } from "@/lib/tags/catalog";
import type { LinkRow } from "@/lib/tags/resolve";

function catalogItem(
  id: string,
  name: string,
  category: Ingredient["category"],
  unit: Ingredient["default_unit"],
): Ingredient {
  const tags = catalogIngredientTags(id, name, category);
  return {
    id,
    name,
    category,
    icon_key: id,
    default_unit: unit,
    cost_tier: tags.cost,
    kitchen_tags: tags.tags,
    flavor_sweet: tags.flavor.sweet,
    flavor_savory: tags.flavor.savory,
    flavor_salty: tags.flavor.salty,
    flavor_sour: tags.flavor.sour,
    flavor_spicy: tags.flavor.spicy,
    flavor_umami: tags.flavor.umami,
  };
}

export const catalog: Ingredient[] = [
  catalogItem("eggs", "Eggs", "protein", "count"),
  catalogItem("spinach", "Spinach", "produce", "g"),
  catalogItem("tomato", "Tomato", "produce", "count"),
  catalogItem("yogurt", "Plain yogurt", "dairy", "g"),
  catalogItem("lemon", "Lemon", "produce", "count"),
  catalogItem("garlic", "Garlic", "produce", "count"),
  catalogItem("sour-cream", "Sour cream", "dairy", "g"),
  catalogItem("cheddar", "Cheddar cheese", "dairy", "g"),
  catalogItem("bread", "Bread", "pantry", "count"),
  catalogItem("tofu", "Tofu", "protein", "g"),
];

export const items: PantryItem[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    ingredient_id: "eggs",
    custom_name: null,
    custom_category: null,
    quantity: 6,
    unit: "count",
    expires_on: "2026-12-30",
    use_count: 2,
    pantry_kind: "regular",
    recipe_usage: "ingredient",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    ingredient_id: "tomato",
    custom_name: null,
    custom_category: null,
    quantity: 3,
    unit: "count",
    expires_on: "2026-12-28",
    use_count: 1,
    pantry_kind: "regular",
    recipe_usage: "ingredient",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    ingredient_id: "yogurt",
    custom_name: null,
    custom_category: null,
    quantity: 170,
    unit: "g",
    expires_on: null,
    use_count: 0,
    pantry_kind: "regular",
    recipe_usage: "ingredient",
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    ingredient_id: null,
    custom_name: "Garden herbs",
    custom_category: "produce",
    quantity: 1,
    unit: "count",
    expires_on: null,
    use_count: 0,
    pantry_kind: "regular",
    recipe_usage: "ingredient",
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    ingredient_id: null,
    custom_name: "Veggie chili",
    custom_category: null,
    quantity: 2,
    unit: "count",
    expires_on: "2026-12-30",
    use_count: 0,
    pantry_kind: "leftover",
    recipe_usage: "excluded",
  },
];

export const links: LinkRow[] = [
  { ingredient_id: "tomato", related_id: "garlic", kind: "synergy" },
  { ingredient_id: "yogurt", related_id: "sour-cream", kind: "substitute" },
];
