import assert from "node:assert/strict";
import { test } from "node:test";
import {
  browseRecipes,
  emptyView,
  filterCount,
  pantryChoices,
  readView,
  recipeEntries,
  toggleFilter,
  toggleIngredient,
  writeView,
} from "./browse.ts";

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
  assert.deepEqual(titles({ filters: { pantry: ["ready"] } }), ["Milk pudding", "Zesty rice"]);
  assert.deepEqual(titles({ filters: { pantry: ["almost"] } }), ["Egg toast", "Tavë Kosi"]);
  assert.deepEqual(titles({ filters: { pantry: ["ready"], time: ["30"] } }), ["Milk pudding"]);
  assert.deepEqual(titles({ filters: { diet: ["high-protein"] } }), ["Milk pudding"]);
  assert.deepEqual(titles({ filters: { from: ["mine"] } }), ["Egg toast"]);
  assert.equal(titles({ filters: { from: ["starters"] } }).length, 4);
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

test("diet narrows with each choice, and flavor, style and cost widen", () => {
  assert.deepEqual(titles({ filters: { diet: ["vegetarian"] } }), ["Zesty rice", "Apple bake"]);
  assert.deepEqual(titles({ filters: { diet: ["vegetarian", "vegan"] } }), ["Zesty rice"]);
  assert.equal(titles({ filters: { flavor: ["spicy", "sweet"] } }).length, 4);
  assert.deepEqual(titles({ filters: { flavor: ["sweet"] } }), []);
  assert.equal(titles({ filters: { cost: ["1", "3"] } }).length, 4);
});

test("ingredients match all together or any one of them", () => {
  assert.deepEqual(titles({ includes: ["rice"] }), ["Zesty rice", "Tavë Kosi"]);
  assert.deepEqual(titles({ includes: ["rice", "yogurt"] }), ["Tavë Kosi"]);
  assert.deepEqual(titles({ includes: ["egg", "yogurt"] }), []);
  assert.deepEqual(titles({ includes: ["egg", "yogurt"], match: "any" }), ["Egg toast", "Tavë Kosi"]);
  assert.deepEqual(titles({ includes: ["egg", "milk"], match: "any", filters: { pantry: ["ready"] } }), ["Milk pudding"]);
});

test("a meal narrows the list, and all or no meal does not", () => {
  assert.deepEqual(titles({ meal: "breakfast" }), ["Egg toast"]);
  assert.deepEqual(titles({ meal: "snack" }), ["Milk pudding"]);
  assert.equal(titles({ meal: "all" }).length, 5);
});

test("ingredient choices are usable pantry food that a recipe needs, soonest first", () => {
  const own = { ingredientId: null, customKey: "nduja", name: "Nduja", quantity: 1, unit: "count" };
  const lot = (ingredientId, expiresOn = null, extra = {}) =>
    ({ ingredientId, quantity: 1, unit: "count", expiresOn, ...extra });
  const recipes = recipeEntries([recipe("One", [need("rice"), need("egg"), need("ham"), need("old"), own])], [], today);
  const lots = [
    lot("rice"),
    lot("egg", "2026-12-31"),
    lot("egg", "2026-12-28"),
    lot("old", "2026-12-27"),
    lot("ham", null, { recipeUsage: "excluded" }),
    lot("unused"),
    lot(null, "2026-12-30", { customKey: "nduja" }),
  ];
  assert.deepEqual(pantryChoices(recipes, lots, today), [
    { key: "egg", ingredientId: "egg", name: "egg" },
    { key: "own:nduja", ingredientId: null, name: "Nduja" },
    { key: "rice", ingredientId: "rice", name: "rice" },
  ]);
  assert.deepEqual(
    browseRecipes(recipes, { ...emptyView, includes: ["own:nduja"] }).map((entry) => entry.title),
    ["one"],
  );
});

test("one-choice groups replace, and the rest add up", () => {
  let view = toggleFilter(emptyView, "time", "15");
  view = toggleFilter(view, "time", "30");
  assert.deepEqual(view.filters, { time: ["30"] });
  view = toggleFilter(toggleFilter(view, "style", "cozy"), "style", "soupy");
  view = toggleIngredient(view, "egg");
  assert.equal(filterCount(view), 4);
  view = toggleIngredient(toggleFilter(view, "time", "30"), "egg");
  assert.deepEqual(view.filters, { style: ["cozy", "soupy"] });
  assert.deepEqual(view.includes, []);
});

test("a view survives the URL, and unknown values fall back", () => {
  const view = {
    meal: "dinner",
    query: "egg & rice",
    sort: "quick",
    filters: { pantry: ["ready"], diet: ["vegan", "vegetarian"] },
    includes: ["egg", "own:nduja, hot"],
    match: "any",
  };
  assert.deepEqual(readView(new URLSearchParams(writeView(view))), view);
  assert.equal(writeView(emptyView), "");
  assert.deepEqual(
    readView(new URLSearchParams("sort=toString&pantry=constructor&diet=keto&q=&meal=valueOf")),
    emptyView,
  );
});

test("a link to a search or filter opens the whole list, not the meal picker", () => {
  assert.equal(readView(new URLSearchParams("pantry=ready")).meal, "all");
  assert.equal(readView(new URLSearchParams("q=milk")).meal, "all");
  assert.equal(readView(new URLSearchParams("")).meal, null);
});
