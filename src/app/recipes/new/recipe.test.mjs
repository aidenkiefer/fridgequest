// node --experimental-strip-types --test src/app/recipes/new/recipe.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { ownIngredients, parseRecipe, timerMinutes, versionOf } from "./recipe.ts";

function recipeForm({
  title = "  Skillet eggs  ",
  ingredients = [{ id: "eggs", quantity: "2", unit: "count" }],
  steps = [{ instruction: "  Fry until set.  ", timer: "3" }],
} = {}) {
  const form = new FormData();
  form.set("title", title);
  for (const ingredient of ingredients) {
    form.append("ingredient", ingredient.id ?? "");
    form.append("custom", ingredient.custom ?? "");
    form.append("quantity", ingredient.quantity);
    form.append("unit", ingredient.unit);
  }
  for (const step of steps) {
    form.append("instruction", step.instruction);
    form.append("minutes", step.timer);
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
    "Use an amount like 2, 0.5 or 1 1/2 for ingredient 1.",
  );
  assert.equal(
    parseRecipe(recipeForm({ ingredients: [{ id: "milk", quantity: "0", unit: "ml" }] })).error,
    "Use an amount like 2, 0.5 or 1 1/2 for ingredient 1.",
  );
});

test("requires a written step and timers in minutes", () => {
  assert.equal(
    parseRecipe(recipeForm({ steps: [] })).error,
    "Include at least one cooking step.",
  );
  assert.equal(
    parseRecipe(recipeForm({ steps: [{ instruction: "  ", timer: "" }] })).error,
    "Write an instruction for step 1.",
  );
  assert.equal(
    parseRecipe(recipeForm({ steps: [{ instruction: "Simmer.", timer: "1:30" }] })).error,
    "Enter minutes for step 1, like 5 or 1.5, or leave its timer blank.",
  );
  assert.equal(
    parseRecipe(recipeForm({ steps: [{ instruction: "Simmer.", timer: "0" }] })).error,
    "Enter minutes for step 1, like 5 or 1.5, or leave its timer blank.",
  );
});

test("a new version keeps the recipe but not its id", () => {
  const recipe = { id: "a", title: "Eggs", recipe_ingredients: [], recipe_steps: [] };
  assert.deepEqual(versionOf(recipe), { ...recipe, id: null, title: "Eggs (my version)" });
});

test("kitchen measures and minutes are saved in stored units", () => {
  const recipe = parseRecipe(
    recipeForm({
      ingredients: [
        { id: "milk", quantity: "1 1/2", unit: "cup" },
        { id: "flour", quantity: "1", unit: "cup" },
      ],
      steps: [{ instruction: "Whisk.", timer: "1.5" }],
    }),
  );
  assert.deepEqual(recipe.ingredients, [
    { ingredient_id: "milk", quantity: 360, unit: "ml" },
    { ingredient_id: "flour", quantity: 120, unit: "g" },
  ]);
  assert.equal(recipe.steps[0].timer_seconds, 90);
});

test("a saved timer survives being edited", () => {
  for (const seconds of [1, 30, 45, 100, 180, 3601]) {
    const steps = [{ instruction: "Wait.", timer: timerMinutes(seconds) }];
    assert.equal(parseRecipe(recipeForm({ steps })).steps[0].timer_seconds, seconds);
  }
  assert.equal(timerMinutes(null), "");
});

test("saves the cook's own ingredients by name, beside catalog ones", () => {
  const { ingredients } = parseRecipe(
    recipeForm({
      ingredients: [
        { id: "eggs", quantity: "2", unit: "count" },
        { custom: "  Dragonfruit   jam ", quantity: "2", unit: "tbsp" },
        // Named like a catalog item we know the weight of, but still not that item.
        { custom: "flour", quantity: "1", unit: "cup" },
      ],
    }),
  );
  assert.deepEqual(ingredients, [
    { ingredient_id: "eggs", quantity: 2, unit: "count" },
    { custom_name: "Dragonfruit jam", quantity: 30, unit: "ml" },
    { custom_name: "flour", quantity: 240, unit: "ml" },
  ]);
});

test("each row needs exactly one ingredient, with a name that fits", () => {
  const error = (row) =>
    parseRecipe(recipeForm({ ingredients: [{ quantity: "1", unit: "g", ...row }] })).error;
  assert.equal(error({ custom: " \t " }), "Choose an ingredient and unit for row 1.");
  assert.equal(error({ id: "eggs", custom: "Eggs" }), "Choose an ingredient and unit for row 1.");
  assert.equal(
    error({ custom: "a".repeat(101) }),
    "Use 100 characters or fewer to name ingredient 1.",
  );
  assert.equal(error({ custom: "a".repeat(100) }), undefined);
});

test("offers each of the cook's own pantry names once, with all its units", () => {
  assert.deepEqual(
    ownIngredients([
      { custom_name: "Dragonfruit  Jam", custom_name_key: "dragonfruit jam", unit: "g" },
      { custom_name: "chili crisp", custom_name_key: "chili crisp", unit: "ml" },
      { custom_name: "dragonfruit jam", custom_name_key: "dragonfruit jam", unit: "count" },
      { custom_name: "dragonfruit jam", custom_name_key: "dragonfruit jam", unit: "g" },
    ]),
    [
      { key: "chili crisp", name: "chili crisp", units: ["ml"] },
      { key: "dragonfruit jam", name: "Dragonfruit Jam", units: ["g", "count"] },
    ],
  );
});
