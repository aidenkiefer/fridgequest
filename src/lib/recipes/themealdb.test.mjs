// Run from the repo root:
// node --experimental-strip-types --test src/lib/recipes/themealdb.test.mjs
import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  convertMeasure,
  curateMeal,
  detectMeasureUnit,
  EXISTING_CATALOG,
  isEverydayMeal,
  mapIngredientName,
  parseMeasureNumber,
  recipeUuid,
  rightsAreClear,
  splitInstructions,
} from "./themealdb.ts";

test("skips meals whose publisher source is a third-party URL", () => {
  assert.equal(rightsAreClear({ strSource: null }), true);
  assert.equal(rightsAreClear({ strSource: "https://www.themealdb.com/meal/52771" }), true);
  assert.equal(rightsAreClear({ strSource: "https://www.bbcgoodfood.com/recipes/123" }), false);
  assert.equal(rightsAreClear({ strSource: "https://www.allrecipes.com/recipe/123" }), false);
  assert.equal(rightsAreClear({ strSource: "https://cookpad.com/recipe/123" }), false);
});

test("skips every publisher source that is not TheMealDB, including unlisted ones", () => {
  for (const strSource of [
    "https://unlisted-food-blog.example/recipe",
    "https://www.curiouscuisiniere.com/chakchouka/",
    "https://denmark.dk/people-and-culture/recipes/rye-bread/",
    "https://youtu.be/abc123",
    "https://www.pinterest.com/pin/1",
    "https://www.bbcgoodfood.com./recipes/123",
    "https://themealdb.com.evil.example/meal/1",
    "https://notthemealdb.com/meal/1",
    "https://themealdb.com@evil.example/meal/1",
    "https://evil.example/?from=https://themealdb.com",
    "ftp://themealdb.com/meal/1",
    "themealdb.com/meal/1",
    "//themealdb.com/meal/1",
    "javascript:alert(1)",
    "N/A",
  ]) {
    assert.equal(rightsAreClear({ strSource }), false, strSource);
  }
});

test("keeps records with no cited publisher or a TheMealDB source", () => {
  for (const strSource of [
    null,
    "",
    "   ",
    "http://themealdb.com/meal/1",
    "HTTPS://WWW.THEMEALDB.COM/meal/1",
    " https://www.themealdb.com./meal/1 ",
  ]) {
    assert.equal(rightsAreClear({ strSource }), true, String(strSource));
  }
});

test("drops numbered and heading-only instruction lines", () => {
  const steps = splitInstructions("1\n\nPreheat the oven.\n2\n\nBake the tray.\nInstructions");
  assert.deepEqual(
    steps.map((step) => step.instruction),
    ["Preheat the oven.", "Bake the tray."],
  );
});

test("parses mixed numbers, unicode fractions and glued units", () => {
  assert.equal(parseMeasureNumber("1 1/2 cups"), 1.5);
  assert.equal(parseMeasureNumber("¾ cup"), 0.75);
  assert.equal(detectMeasureUnit("1tbsp"), "tbsp");
  assert.equal(detectMeasureUnit("1/4 cup"), "cup");
});

test("maps pantry aliases and converts measures into catalog units", () => {
  assert.deepEqual(mapIngredientName("Olive Oil"), {
    id: "oil",
    catalog: EXISTING_CATALOG.oil,
  });
  assert.deepEqual(convertMeasure(EXISTING_CATALOG.oil, "1/4 cup"), {
    quantity: 60,
    unit: "ml",
  });
  assert.deepEqual(convertMeasure(EXISTING_CATALOG.garlic, "3 cloves"), {
    quantity: 3,
    unit: "count",
  });
  assert.deepEqual(convertMeasure(EXISTING_CATALOG.pasta, "1 pound"), {
    quantity: 453.592,
    unit: "g",
  });
});

test("curates a clear-rights meal and records TheMealDB credit", () => {
  const meal = {
    idMeal: "52771",
    strMeal: "Spicy Arrabiata Penne",
    strCategory: "Vegetarian",
    strArea: "Italian",
    strInstructions:
      "Bring a large pot of water to a boil. Add the pasta and cook according to the package.\nMeanwhile heat the oil and garlic, then add the tomatoes and simmer.",
    strMealThumb: "https://www.themealdb.com/images/media/meals/ustsqw1468250014.jpg",
    strSource: null,
    strIngredient1: "penne rigate",
    strMeasure1: "1 pound",
    strIngredient2: "olive oil",
    strMeasure2: "1/4 cup",
    strIngredient3: "garlic",
    strMeasure3: "3 cloves",
    strIngredient4: "chopped tomatoes",
    strMeasure4: "1 tin",
  };
  const curated = curateMeal(meal);
  assert.equal("skip" in curated, false);
  if ("skip" in curated) return;
  assert.equal(curated.sourceUrl, "https://www.themealdb.com/meal/52771");
  assert.match(curated.attribution, /TheMealDB/);
  assert.equal(curated.id, recipeUuid("52771"));
  assert.equal(curated.ingredients.find((line) => line.ingredientId === "pasta")?.unit, "g");
  assert.ok(splitInstructions(meal.strInstructions ?? "").length >= 2);
  assert.equal(isEverydayMeal(meal), true);
  assert.equal(
    isEverydayMeal({ ...meal, strMeal: "Achiote Oil (Aceite Achiotado) Recipe" }),
    false,
  );
});
