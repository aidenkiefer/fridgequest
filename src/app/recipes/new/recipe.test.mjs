// node --experimental-strip-types --test src/app/recipes/new/recipe.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { parseRecipe, versionOf } from "./recipe.ts";

function recipeForm({
  title = "  Skillet eggs  ",
  ingredients = [{ id: "eggs", quantity: "2", unit: "count" }],
  steps = [{ instruction: "  Fry until set.  ", timer: "180" }],
} = {}) {
  const form = new FormData();
  form.set("title", title);
  for (const ingredient of ingredients) {
    form.append("ingredient", ingredient.id);
    form.append("quantity", ingredient.quantity);
    form.append("unit", ingredient.unit);
  }
  for (const step of steps) {
    form.append("instruction", step.instruction);
    form.append("timer", step.timer);
  }
  return form;
}

test("trims a personal recipe and keeps measured rows in form order", () => {
  assert.deepEqual(parseRecipe(recipeForm()), {
    title: "Skillet eggs",
    ingredients: [{ ingredient_id: "eggs", quantity: 2, unit: "count" }],
    steps: [{ instruction: "Fry until set.", timer_seconds: 180 }],
  });
  assert.equal(
    parseRecipe(recipeForm({ steps: [{ instruction: "Serve.", timer: "" }] })).steps[0]
      .timer_seconds,
    null,
  );
});

test("rejects incomplete titles, mismatched rows, and unsafe amounts", () => {
  assert.equal(parseRecipe(recipeForm({ title: "   " })).error, "Give your recipe a name.");
  assert.equal(
    parseRecipe(recipeForm({ ingredients: [] })).error,
    "Check the ingredient list and include at least one measurement.",
  );
  assert.equal(
    parseRecipe(recipeForm({ ingredients: [{ id: "", quantity: "1", unit: "g" }] })).error,
    "Choose an ingredient and unit for row 1.",
  );
  assert.equal(
    parseRecipe(recipeForm({ ingredients: [{ id: "milk", quantity: "1.00001", unit: "ml" }] }))
      .error,
    "Use a positive amount with up to 4 decimal places for ingredient 1.",
  );
  assert.equal(
    parseRecipe(recipeForm({ ingredients: [{ id: "milk", quantity: "0", unit: "ml" }] })).error,
    "Use a positive amount with up to 4 decimal places for ingredient 1.",
  );
});

test("requires a written step and whole-second timers", () => {
  assert.equal(
    parseRecipe(recipeForm({ steps: [] })).error,
    "Include at least one cooking step.",
  );
  assert.equal(
    parseRecipe(recipeForm({ steps: [{ instruction: "  ", timer: "" }] })).error,
    "Write an instruction for step 1.",
  );
  assert.equal(
    parseRecipe(recipeForm({ steps: [{ instruction: "Simmer.", timer: "1.5" }] })).error,
    "Enter whole seconds for step 1 or leave its timer blank.",
  );
  assert.equal(
    parseRecipe(recipeForm({ steps: [{ instruction: "Simmer.", timer: "0" }] })).error,
    "Enter whole seconds for step 1 or leave its timer blank.",
  );
});

test("a new version keeps the recipe but not its id", () => {
  const recipe = { id: "a", title: "Eggs", recipe_ingredients: [], recipe_steps: [] };
  assert.deepEqual(versionOf(recipe), { ...recipe, id: null, title: "Eggs (my version)" });
});
