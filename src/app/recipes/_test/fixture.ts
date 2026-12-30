import type { BrowserRecipe, RecipeSnapshot } from "@/components/recipes/recipe-browser";
import type { CatalogItem, OwnIngredient, PersonalRecipe } from "@/app/recipes/new/recipe";
import type { QuickMealRow } from "@/lib/recipes/quick-meals";
import { catalogIngredientTags } from "@/lib/tags/catalog";
import { deriveDishTags } from "@/lib/tags/derive";
import { starterDishTags } from "@/lib/tags/dishes";

// Synthetic data for the opt-in browser test only. No account or network needed.
const today = "2026-12-28";
const bananaTags = catalogIngredientTags("banana", "Banana", "produce");
const oatsTags = catalogIngredientTags("oats", "Oats", "pantry");
const milkTags = catalogIngredientTags("milk", "Milk", "dairy");
const eggsTags = catalogIngredientTags("eggs", "Eggs", "protein");
const oilTags = catalogIngredientTags("oil", "Cooking oil", "pantry");
const saltTags = catalogIngredientTags("salt", "Salt", "pantry");
const banana = {
  ingredientId: "banana",
  name: "Banana",
  quantity: 1,
  unit: "count",
  tags: bananaTags,
} as const;
const oats = {
  ingredientId: "oats",
  name: "Oats",
  quantity: 40,
  unit: "g",
  tags: oatsTags,
} as const;
const milk = {
  ingredientId: "milk",
  name: "Milk",
  quantity: 150,
  unit: "ml",
  tags: milkTags,
} as const;

export const quickMealRows: QuickMealRow[] = [
  {
    id: "55555555-5555-4555-8555-555555555555",
    custom_name: "Instant ramen",
    pantry_kind: "ready_meal",
    quantity: 4,
    unit: "count",
    expires_on: null,
    ingredients: null,
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    custom_name: "Veggie chili",
    pantry_kind: "leftover",
    quantity: 2,
    unit: "count",
    expires_on: "2026-12-30",
    ingredients: null,
  },
];

export const snapshot: Omit<RecipeSnapshot, "recipes"> & { recipes: readonly BrowserRecipe[] } = {
  today,
  lots: [
    { ingredientId: "banana", unit: "count", quantity: 1, expiresOn: today },
    { ingredientId: "oats", unit: "g", quantity: 100, expiresOn: null },
    { ingredientId: "milk", unit: "ml", quantity: 180, expiresOn: "2026-12-31" },
    { ingredientId: "milk", unit: "ml", quantity: 100, expiresOn: "2026-12-27" },
  ],
  recipes: [
    {
      id: "00000000-0000-4000-8000-000000000001",
      title: "Creamy porridge",
      source: "personal",
      ingredients: [oats, { ...milk, quantity: 250 }],
      steps: [
        { instruction: "Combine the oats and milk.", timer_seconds: null },
        { instruction: "Simmer until creamy, stirring often.", timer_seconds: 300 },
      ],
      tags: deriveDishTags([oatsTags, milkTags], [{ timer_seconds: 300 }], "Creamy porridge"),
    },
    {
      id: "00000000-0000-4000-8000-000000000002",
      title: "Overnight oats",
      source: "personal",
      ingredients: [oats, milk],
      steps: [
        { instruction: "Stir the oats and milk together.", timer_seconds: null },
        { instruction: "Cover and refrigerate overnight.", timer_seconds: null },
      ],
      tags: deriveDishTags([oatsTags, milkTags], [], "Overnight oats"),
    },
    {
      id: "00000000-0000-4000-8000-000000000003",
      title: "Banana oat shake",
      source: "original",
      attribution: "FridgeQuest test kitchen",
      ingredients: [banana, oats, milk],
      steps: [
        { instruction: "Peel the banana and slice it into a blender.", timer_seconds: null },
        { instruction: "Add the oats and milk. Blend until smooth.", timer_seconds: 30 },
      ],
      tags: deriveDishTags(
        [bananaTags, oatsTags, milkTags],
        [{ timer_seconds: 30 }],
        "Banana oat shake",
      ),
    },
    {
      id: "f0000000-0000-4000-8000-000000000001",
      title: "Golden Skillet Eggs",
      source: "original",
      attribution: "FridgeQuest",
      ingredients: [
        { ingredientId: "eggs", name: "Eggs", quantity: 2, unit: "count", tags: eggsTags },
        { ingredientId: "oil", name: "Cooking oil", quantity: 5, unit: "ml", tags: oilTags },
        { ingredientId: "salt", name: "Salt", quantity: 1, unit: "g", tags: saltTags },
      ],
      steps: [
        { instruction: "Beat the eggs and salt with a fork until streak-free.", timer_seconds: null },
        { instruction: "Warm the oil in a small nonstick skillet over medium-low heat.", timer_seconds: null },
        {
          instruction:
            "Pour in the eggs. Fold from the edges to the center for about 3 minutes, until firm with no liquid egg left.",
          timer_seconds: 180,
        },
      ],
      tags: starterDishTags["f0000000-0000-4000-8000-000000000001"],
    },
  ],
};

const plainTags = {
  cost_tier: 1,
  kitchen_tags: [],
  flavor_sweet: 0,
  flavor_savory: 0,
  flavor_salty: 0,
  flavor_sour: 0,
  flavor_spicy: 0,
  flavor_umami: 0,
};

export const catalog: CatalogItem[] = [
  { id: "banana", name: "Banana", default_unit: "count", category: "produce", ...plainTags },
  { id: "eggs", name: "Eggs", default_unit: "count", category: "protein", ...plainTags },
  { id: "milk", name: "Milk", default_unit: "ml", category: "dairy", ...plainTags },
  { id: "oats", name: "Oats", default_unit: "g", category: "pantry", ...plainTags },
  { id: "oil", name: "Cooking oil", default_unit: "ml", category: "pantry", ...plainTags },
  { id: "salt", name: "Salt", default_unit: "g", category: "pantry", ...plainTags },
];

export const own: OwnIngredient[] = [
  { key: "dragonfruit jam", name: "Dragonfruit jam", units: ["g"] },
];

/** A fixture recipe in the shape the recipe editor loads. */
export function editable(id: unknown): PersonalRecipe | null {
  const recipe = snapshot.recipes.find((item) => item.id === id);
  if (!recipe) return null;
  return {
    id: recipe.id,
    title: recipe.title,
    recipe_ingredients: recipe.ingredients.map(({ ingredientId, quantity, unit }) => ({
      ingredient_id: ingredientId,
      quantity,
      unit,
    })),
    recipe_steps: recipe.steps.map(({ instruction, timer_seconds }) => ({
      instruction,
      timer_seconds,
    })),
  };
}

/** Readable names for every pairing and swap, which mostly fall outside the catalog above. */
export const names: Record<string, string> = Object.fromEntries(
  snapshot.recipes
    .flatMap(({ ingredients }) => ingredients)
    .flatMap(({ tags }) => [...(tags?.pairs ?? []), ...(tags?.swaps ?? [])])
    .map((id) => [id, id[0].toUpperCase() + id.slice(1).replaceAll("-", " ")]),
);
