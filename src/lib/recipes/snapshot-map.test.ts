// Run from the repo root:
// out=$(mktemp -d) && npx tsc src/lib/recipes/snapshot-map.test.ts --outDir "$out" --target es2017 --module commonjs --skipLibCheck --esModuleInterop --jsx react-jsx && node --test "$out/snapshot-map.test.js"
import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  isRecipeId,
  kitchenLocalDate,
  toBrowserRecipe,
  toPantryLots,
} from "./snapshot-map";

test("kitchenLocalDate uses the local calendar, not UTC", () => {
  const local = new Date(2026, 11, 28, 23, 30);
  assert.equal(kitchenLocalDate(local), "2026-12-28");
});

test("maps numeric strings and drops custom or invalid pantry lots", () => {
  assert.deepEqual(
    toPantryLots([
      { ingredient_id: "milk", quantity: "180.5", unit: "ml", expires_on: "2026-12-31" },
      { ingredient_id: null, quantity: 1, unit: "count", expires_on: null },
      { ingredient_id: "oats", quantity: 0, unit: "g", expires_on: null },
      { ingredient_id: "egg", quantity: 2, unit: "cup", expires_on: null },
    ]),
    [{ ingredientId: "milk", quantity: 180.5, unit: "ml", expiresOn: "2026-12-31" }],
  );
});

test("orders recipe lines by position and keeps catalog names", () => {
  const recipe = toBrowserRecipe({
    id: "00000000-0000-4000-8000-000000000003",
    title: "Banana oat shake",
    source: "original",
    source_url: null,
    attribution: "FridgeQuest test kitchen",
    image_url: null,
    recipe_ingredients: [
      {
        position: 2,
        ingredient_id: "oats",
        quantity: "40",
        unit: "g",
        ingredients: { name: "Oats" },
      },
      {
        position: 1,
        ingredient_id: "banana",
        quantity: 1,
        unit: "count",
        ingredients: [{ name: "Banana" }],
      },
    ],
    recipe_steps: [
      { position: 2, instruction: "Blend.", timer_seconds: 30 },
      { position: 1, instruction: "Slice the banana.", timer_seconds: null },
    ],
  });

  assert.deepEqual(recipe?.ingredients, [
    { ingredientId: "banana", name: "Banana", quantity: 1, unit: "count" },
    { ingredientId: "oats", name: "Oats", quantity: 40, unit: "g" },
  ]);
  assert.deepEqual(
    recipe?.steps.map((step) => step.instruction),
    ["Slice the banana.", "Blend."],
  );
});

test("rejects malformed recipe ids", () => {
  assert.equal(isRecipeId("00000000-0000-4000-8000-000000000003"), true);
  assert.equal(isRecipeId("shake"), false);
});
