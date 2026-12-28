import type { RecipeSnapshot } from "@/components/recipes/recipe-browser";

// Synthetic data for the opt-in browser test only. No account or network needed.
const today = "2026-12-28";
const banana = { ingredientId: "banana", name: "Banana", quantity: 1, unit: "count" } as const;
const oats = { ingredientId: "oats", name: "Oats", quantity: 40, unit: "g" } as const;
const milk = { ingredientId: "milk", name: "Milk", quantity: 150, unit: "ml" } as const;

export const snapshot: RecipeSnapshot = {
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
    },
  ],
};
