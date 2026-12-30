import assert from "node:assert/strict";
import { test } from "node:test";
import { browseRecipes, emptyView, readView, recipeEntries, writeView } from "./browse.ts";

const today = "2026-12-28";
const need = (id, quantity = 1) => ({ ingredientId: id, name: id, quantity, unit: "count" });
const tags = (minutes, list = []) => ({
  cost: 1,
  effort: "quick",
  minutes,
  flavor: { sweet: 0, savory: 0, salty: 0, sour: 0, spicy: 4, umami: 0 },
  tags: list,
});
const recipe = (title, ingredients, extra = {}) => ({
  id: title,
  title,
  source: "original",
  ingredients,
  steps: [{ instruction: "Cook.", timer_seconds: null }],
  ...extra,
});

const entries = recipeEntries(
  [
    recipe("Zesty rice", [need("rice")], { tags: tags(40, ["vegetarian", "vegan"]) }),
    recipe("Apple bake", [need("apple"), need("flour"), need("butter"), need("sugar")], {
      tags: tags(60, ["vegetarian"]),
    }),
    recipe("Egg toast", [need("egg"), need("bread")], { source: "personal", tags: tags(10) }),
    recipe("Milk pudding", [need("milk")], { tags: tags(20, ["high-protein"]) }),
    recipe("Tavë Kosi", [need("rice"), need("yogurt")]),
  ],
  [
    { ingredientId: "rice", quantity: 5, unit: "count", expiresOn: null },
    { ingredientId: "milk", quantity: 1, unit: "count", expiresOn: "2026-12-29" },
    { ingredientId: "egg", quantity: 1, unit: "count", expiresOn: null },
  ],
  today,
);
const titles = (view) =>
  browseRecipes(entries, { ...emptyView, ...view }).map(({ recipe }) => recipe.title);

test("the default order is cookable by expiry, then fewest missing", () => {
  assert.deepEqual(titles({}), ["Milk pudding", "Zesty rice", "Egg toast", "Tavë Kosi", "Apple bake"]);
});

test("search needs every word, ignores accents and case, and ranks titles first", () => {
  assert.deepEqual(titles({ query: " RICE " }), ["Zesty rice", "Tavë Kosi"]);
  assert.deepEqual(titles({ query: "tave rice" }), ["Tavë Kosi"]);
  assert.deepEqual(titles({ query: "spicy egg" }), ["Egg toast"]);
  assert.deepEqual(titles({ query: "rice pizza" }), []);
});

test("filters combine across groups", () => {
  assert.deepEqual(titles({ filters: { pantry: "ready" } }), ["Milk pudding", "Zesty rice"]);
  assert.deepEqual(titles({ filters: { pantry: "almost" } }), ["Egg toast", "Tavë Kosi"]);
  assert.deepEqual(titles({ filters: { pantry: "ready", time: "30" } }), ["Milk pudding"]);
  assert.deepEqual(titles({ filters: { diet: "protein" } }), ["Milk pudding"]);
  assert.deepEqual(titles({ filters: { from: "mine" } }), ["Egg toast"]);
  assert.equal(titles({ filters: { from: "starters" } }).length, 4);
});

test("sorts put unknown times last and break ties by title", () => {
  assert.deepEqual(titles({ sort: "quick" }), [
    "Egg toast",
    "Milk pudding",
    "Zesty rice",
    "Apple bake",
    "Tavë Kosi",
  ]);
  assert.equal(titles({ sort: "title" })[0], "Apple bake");
});

test("recipes whose amounts cannot be compared go last", () => {
  const broken = recipeEntries(
    [recipe("A broken", [need("rice", 0)]), recipe("B broken", [need("rice", 0)]), recipe("C far", [need("x")])],
    [],
    today,
  );
  assert.deepEqual(
    browseRecipes(broken, emptyView).map(({ recipe }) => recipe.title),
    ["C far", "A broken", "B broken"],
  );
});

test("a view survives the URL, and unknown values fall back", () => {
  const view = { query: "egg & rice", sort: "quick", filters: { pantry: "ready", diet: "vegan" } };
  assert.deepEqual(readView(new URLSearchParams(writeView(view))), view);
  assert.equal(writeView(emptyView), "");
  assert.deepEqual(
    readView(new URLSearchParams("sort=toString&pantry=constructor&diet=keto&q=")),
    emptyView,
  );
});
