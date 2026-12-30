// node --experimental-strip-types --test src/lib/recipes/snapshot-map.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import {
  isRecipeId,
  kitchenLocalDate,
  toBrowseRecipes,
  toBrowserRecipe,
  toBrowserRecipes,
  toPantryLots,
} from "./snapshot-map.ts";

test("kitchenLocalDate uses the local calendar, not UTC", () => {
  const local = new Date(2026, 11, 28, 23, 30);
  assert.equal(kitchenLocalDate(local), "2026-12-28");
});

test("maps numeric strings and drops unnamed or invalid pantry lots", () => {
  assert.deepEqual(
    toPantryLots([
      { ingredient_id: "milk", quantity: "180.5", unit: "ml", expires_on: "2026-12-31" },
      { ingredient_id: null, quantity: 1, unit: "count", expires_on: null },
      { ingredient_id: "oats", quantity: 0, unit: "g", expires_on: null },
      { ingredient_id: "egg", quantity: 2, unit: "cup", expires_on: null },
    ]),
    [{ ingredientId: "milk", quantity: 180.5, unit: "ml", expiresOn: "2026-12-31", recipeUsage: "ingredient" }],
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

  assert.deepEqual(
    recipe?.ingredients.map(({ ingredientId, name, quantity, unit }) => ({
      ingredientId,
      name,
      quantity,
      unit,
    })),
    [
      { ingredientId: "banana", name: "Banana", quantity: 1, unit: "count" },
      { ingredientId: "oats", name: "Oats", quantity: 40, unit: "g" },
    ],
  );
  assert.equal(recipe?.ingredients[0].tags?.flavor.sweet, 5);
  assert.equal(recipe?.tags?.effort, "quick");
  assert.deepEqual(
    recipe?.steps.map((step) => step.instruction),
    ["Slice the banana.", "Blend."],
  );
});

test("rejects malformed recipe ids", () => {
  assert.equal(isRecipeId("00000000-0000-4000-8000-000000000003"), true);
  assert.equal(isRecipeId("shake"), false);
});

test("falls back to catalog names, drops blank steps, and rejects unusable recipes", () => {
  const names = new Map([["oats", "Rolled oats"]]);
  const recipe = toBrowserRecipe(
    {
      id: "00000000-0000-4000-8000-000000000002",
      title: "Overnight oats",
      source: "personal",
      source_url: null,
      attribution: null,
      image_url: null,
      recipe_ingredients: [
        {
          position: 1,
          ingredient_id: "oats",
          quantity: 40,
          unit: "g",
          ingredients: null,
        },
      ],
      recipe_steps: [
        { position: 1, instruction: "  ", timer_seconds: null },
        { position: 2, instruction: "Stir.", timer_seconds: null },
      ],
    },
    names,
  );
  assert.equal(recipe?.ingredients[0].name, "Rolled oats");
  assert.deepEqual(
    recipe?.steps.map((step) => step.instruction),
    ["Stir."],
  );

  assert.equal(
    toBrowserRecipe({
      id: "00000000-0000-4000-8000-000000000002",
      title: "  ",
      source: "personal",
      source_url: null,
      attribution: null,
      image_url: null,
      recipe_ingredients: [],
      recipe_steps: [],
    }),
    null,
  );
  assert.equal(
    toBrowserRecipe({
      id: "00000000-0000-4000-8000-000000000002",
      title: "Bad unit",
      source: "personal",
      source_url: null,
      attribution: null,
      image_url: null,
      recipe_ingredients: [
        {
          position: 1,
          ingredient_id: "oats",
          quantity: 40,
          unit: "cup",
          ingredients: { name: "Oats" },
        },
      ],
      recipe_steps: [{ position: 1, instruction: "Stir.", timer_seconds: null }],
    }),
    null,
  );
});

test("keeps readable recipes, drops broken rows, and sorts by title", () => {
  const recipes = toBrowserRecipes([
    {
      id: "00000000-0000-4000-8000-000000000003",
      title: "Banana oat shake",
      source: "original",
      source_url: null,
      attribution: "FridgeQuest test kitchen",
      image_url: null,
      recipe_ingredients: [
        {
          position: 1,
          ingredient_id: "banana",
          quantity: 1,
          unit: "count",
          ingredients: { name: "Banana" },
        },
      ],
      recipe_steps: [{ position: 1, instruction: "Blend.", timer_seconds: 30 }],
    },
    {
      id: "00000000-0000-4000-8000-000000000099",
      title: "Broken",
      source: "unknown",
      source_url: null,
      attribution: null,
      image_url: null,
      recipe_ingredients: [],
      recipe_steps: [],
    },
    {
      id: "00000000-0000-4000-8000-000000000001",
      title: "Apple oats",
      source: "personal",
      source_url: null,
      attribution: null,
      image_url: null,
      recipe_ingredients: [
        {
          position: 1,
          ingredient_id: "oats",
          quantity: 40,
          unit: "g",
          ingredients: { name: "Oats" },
        },
      ],
      recipe_steps: [{ position: 1, instruction: "Stir.", timer_seconds: null }],
    },
  ]);
  assert.deepEqual(
    recipes.map((recipe) => recipe.title),
    ["Apple oats", "Banana oat shake"],
  );
});

test("carries recipe usage from database rows through the pantry adapter", () => {
  const base = { ingredient_id: "instant-ramen", quantity: 1, unit: "count", expires_on: null };
  assert.deepEqual(
    toPantryLots([
      { ...base, recipe_usage: "addon_only" },
      { ...base, recipe_usage: "excluded" },
    ]).map((lot) => lot.recipeUsage),
    ["addon_only", "excluded"],
  );
});

test("the recipe list gets no steps or credits, and no recipe that cannot be cooked", () => {
  const line = { ingredientId: "oats", name: "Oats", quantity: 40, unit: "g" };
  const oats = {
    id: "a",
    title: "Oats",
    source: "original",
    attribution: "FridgeQuest",
    tags: null,
    ingredients: [{ ...line, tags: { cost: 1 } }],
    steps: [{ instruction: "Stir.", timer_seconds: null }],
  };
  assert.deepEqual(
    toBrowseRecipes([oats, { ...oats, id: "b", steps: [] }, { ...oats, id: "c", ingredients: [] }]),
    [{ id: "a", title: "Oats", source: "original", tags: null, ingredients: [line] }],
  );
});

test("custom ingredients keep their name and database key, from recipe to list to pantry", () => {
  const recipe = toBrowserRecipe({
    id: "00000000-0000-4000-8000-000000000004",
    title: "Jam toast",
    source: "personal",
    source_url: null,
    attribution: null,
    image_url: null,
    recipe_ingredients: [
      {
        position: 1,
        ingredient_id: null,
        custom_name: "Dragonfruit Jam",
        custom_name_key: "dragonfruit jam",
        quantity: "30",
        unit: "g",
        ingredients: null,
      },
    ],
    recipe_steps: [{ position: 1, instruction: "Spread.", timer_seconds: null }],
  });
  const line = {
    ingredientId: null,
    customKey: "dragonfruit jam",
    name: "Dragonfruit Jam",
    quantity: 30,
    unit: "g",
  };
  assert.deepEqual(recipe.ingredients, [{ ...line, tags: null }]);
  assert.ok(recipe.tags.minutes > 0);
  assert.ok(!recipe.tags.tags.some((tag) => tag === "vegetarian" || tag === "vegan"));
  assert.deepEqual(toBrowseRecipes([recipe])[0].ingredients, [line]);
  assert.deepEqual(
    toPantryLots([
      {
        ingredient_id: null,
        custom_name_key: "dragonfruit jam",
        quantity: 50,
        unit: "g",
        expires_on: null,
      },
    ]),
    [
      {
        ingredientId: null,
        customKey: "dragonfruit jam",
        quantity: 50,
        unit: "g",
        expiresOn: null,
        recipeUsage: "ingredient",
      },
    ],
  );
});
