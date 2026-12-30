// node --experimental-strip-types --test src/lib/recipes/matching.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { ingredientChecklist, matchRecipe, suggestRecipes } from "./matching.ts";

const today = "2026-12-31";
const tomorrow = "2027-01-01";
const egg = { ingredientId: "egg", unit: "count", quantity: 1 };
const rice = { ingredientId: "brown-rice", unit: "g", quantity: 100 };
const milk = { ingredientId: "milk", unit: "ml", quantity: 200 };

test("combines lots and uses the earliest eligible date across required ingredients", () => {
  const result = matchRecipe(
    [egg, rice, milk],
    [
      { ...egg, quantity: 2, expiresOn: null },
      { ...rice, quantity: 40, expiresOn: tomorrow },
      { ...rice, quantity: 60 },
      { ...milk, expiresOn: today },
    ],
    today,
  );
  assert.deepEqual(result, { canCook: true, missing: [], earliestExpiry: today });
});

test("sums repeated requirements and reports every shortage in first-seen order", () => {
  const result = matchRecipe(
    [rice, milk, rice, egg],
    [egg, rice, { ...rice, quantity: 40 }],
    today,
  );
  assert.deepEqual(result, {
    canCook: false,
    missing: [
      { ingredientId: "brown-rice", unit: "g", required: 200, available: 140, missing: 60 },
      { ingredientId: "milk", unit: "ml", required: 200, available: 0, missing: 200 },
    ],
    earliestExpiry: null,
  });
});

test("matches exact IDs and keeps counts, mass and volume separate", () => {
  const result = matchRecipe(
    [milk, { ...milk, unit: "g" }],
    [
      { ...milk, ingredientId: "oat-milk" },
      { ...milk, unit: "count", expiresOn: today },
      { ...milk, unit: "g" },
    ],
    today,
  );
  assert.equal(result.canCook, false);
  assert.deepEqual(result.missing, [
    { ingredientId: "milk", unit: "ml", required: 200, available: 0, missing: 200 },
  ]);
});

test("handles fractional quantities without hiding genuine shortages", () => {
  const requirements = [{ ...rice, quantity: 0.1 }, { ...rice, quantity: 0.2 }];
  const lots = Array.from({ length: 50 }, () => ({ ...rice, quantity: 0.1 }));
  assert.equal(matchRecipe([{ ...rice, quantity: 5 }], lots, today).canCook, true);
  assert.equal(matchRecipe(requirements, [{ ...rice, quantity: 0.3 }], today).canCook, true);
  const result = matchRecipe(requirements, [{ ...rice, quantity: 0.2 }], today);
  assert.deepEqual(result.missing, [
    { ingredientId: "brown-rice", unit: "g", required: 0.3, available: 0.2, missing: 0.1 },
  ]);
  assert.equal(matchRecipe([{ ...rice, quantity: 0.000001 }], [], today).canCook, false);
});

test("ignores past dates, malformed dates, and unusable quantities", () => {
  const result = matchRecipe(
    [egg, egg],
    [
      { ...egg, expiresOn: "2026-12-30" },
      { ...egg, expiresOn: "2027-02-29" },
      { ...egg, expiresOn: "unknown" },
      { ...egg, quantity: 0 },
      { ...egg, quantity: -1 },
      { ...egg, quantity: Infinity },
      { ...egg, quantity: NaN },
      { ...egg, expiresOn: today },
    ],
    today,
  );
  assert.equal(result.canCook, false);
  assert.equal(result.missing[0].available, 1);
  assert.throws(() => matchRecipe([egg], [egg], "2026-02-29"), RangeError);
});

test("empty or invalid recipes are never suggested", () => {
  const invalid = [
    [],
    [{ ...egg, ingredientId: " " }],
    ...[0, -1, Infinity, NaN].map((quantity) => [egg, { ...egg, quantity }]),
  ];
  for (const requirements of invalid) {
    assert.equal(matchRecipe(requirements, [egg], today).canCook, false);
  }
});

test("ranks independent cookable alternatives by expiry, with stable ties and undated last", () => {
  const recipes = [
    { id: "a", ingredients: [rice] },
    { id: "b", ingredients: [egg] },
    { id: "c", ingredients: [milk] },
    { id: "d", ingredients: [milk, egg] },
    { id: "e", ingredients: [milk, milk] },
  ];
  const lots = [
    { ...egg, expiresOn: tomorrow },
    { ...milk, expiresOn: today },
    { ...rice, unit: "ml", expiresOn: today },
    rice,
  ];
  const before = structuredClone({ recipes, lots });
  const suggestions = suggestRecipes(recipes, lots, today);
  assert.deepEqual(suggestions.map(({ id }) => id), ["c", "d", "b", "a"]);
  assert.deepEqual({ recipes, lots }, before);
});

test("excluded meals never unlock an exact recipe or affect its expiry rank", () => {
  const dinner = { ingredientId: "frozen-dinner", unit: "count", quantity: 1 };
  const excluded = { ...dinner, recipeUsage: "excluded", expiresOn: today };
  assert.deepEqual(matchRecipe([dinner], [excluded], today).missing, [
    { ingredientId: "frozen-dinner", unit: "count", required: 1, available: 0, missing: 1 },
  ]);

  const staple = { ...milk, recipeUsage: "ingredient", expiresOn: tomorrow };
  const expiredSooner = { ...milk, recipeUsage: "excluded", expiresOn: today };
  assert.equal(matchRecipe([milk], [staple, expiredSooner], today).earliestExpiry, tomorrow);
  assert.deepEqual(
    suggestRecipes(
      [{ id: "dinner", ingredients: [dinner] }, { id: "milk", ingredients: [milk] }],
      [excluded, staple],
      today,
    ).map(({ id }) => id),
    ["milk"],
  );
});

test("add-ons count for an exact recipe line and never substitute for a different catalog ID", () => {
  const ramen = { ingredientId: "instant-ramen", unit: "count", quantity: 1 };
  const noodles = { ...ramen, ingredientId: "noodles" };
  const addon = { ...ramen, recipeUsage: "addon_only", expiresOn: today };

  assert.deepEqual(matchRecipe([ramen], [addon], today), {
    canCook: true, missing: [], earliestExpiry: today,
  });
  assert.equal(matchRecipe([noodles], [addon], today).missing[0].available, 0);
  assert.equal(matchRecipe([{ ...ramen, unit: "g" }], [addon], today).missing[0].available, 0);
  assert.equal(matchRecipe([ramen], [addon], tomorrow).canCook, false);
});

test("a tiny shortfall is exact, with no floating-point noise", () => {
  const short = (quantity, stocked, unit = "g") =>
    matchRecipe(
      [{ ingredientId: "chicken", quantity, unit }],
      [{ ingredientId: "chicken", quantity: stocked, unit }],
      "2026-12-28",
    ).missing[0]?.missing;
  assert.equal(short(453.59, 453.58), 0.01);
  assert.equal(short(0.3, 0.1), 0.2);
  assert.equal(short(1000.0001, 1000), 0.0001);
  assert.equal(short(3, 1, "count"), 2);
  assert.equal(short(453.59, 453.59), undefined);
});

test("the checklist keeps recipe order, adds repeats and shows what is missing", () => {
  const line = (ingredientId, quantity, unit = "count") => ({ ingredientId, name: ingredientId, quantity, unit });
  const today = "2026-12-28";
  const lots = [
    { ingredientId: "eggs", quantity: 1, unit: "count", expiresOn: null },
    { ingredientId: "eggs", quantity: 4, unit: "count", expiresOn: "2026-12-27" },
    { ingredientId: "salt", quantity: 1, unit: "g", expiresOn: today },
    { ingredientId: "milk", quantity: 1, unit: "count" },
  ];
  const summary = (stock) =>
    ingredientChecklist(
      [line("tomato", 1), line("eggs", 2), line("salt", 1, "g"), line("eggs", 1), line("milk", 5, "ml")],
      stock,
      today,
    ).map(({ name, quantity, missing, available }) => [name, quantity, missing, available]);
  assert.deepEqual(summary(lots), [
    ["tomato", 1, 1, 0],
    ["eggs", 3, 2, 1],
    ["salt", 1, 0, 1],
    ["milk", 5, 5, 0],
  ]);
  // Adding exactly the missing amount covers the line.
  const eggs = { ingredientId: "eggs", quantity: 2, unit: "count" };
  assert.deepEqual(summary([...lots, eggs])[1], ["eggs", 3, 0, 3]);
});

test("a custom ingredient matches only the same key and unit, never a catalog item", () => {
  const jam = { ingredientId: null, customKey: "jam", unit: "g", quantity: 30 };
  const lots = [
    { ...jam, quantity: 20, expiresOn: tomorrow },
    { ...jam, quantity: 10, expiresOn: today },
  ];
  assert.deepEqual(matchRecipe([jam, egg], [...lots, egg], today), {
    canCook: true,
    missing: [],
    earliestExpiry: today,
  });
  const others = [
    { ...jam, ingredientId: "jam", customKey: undefined },
    { ...jam, customKey: "plum jam" },
    { ...jam, unit: "ml" },
    { ...jam, recipeUsage: "excluded" },
  ];
  assert.deepEqual(matchRecipe([jam], others, today).missing, [
    { ingredientId: null, customKey: "jam", unit: "g", required: 30, available: 0, missing: 30 },
  ]);
  assert.equal(
    matchRecipe([{ ...jam, ingredientId: "jam", customKey: undefined }], lots, today).canCook,
    false,
  );
});

test("the checklist adds up different spellings of one custom ingredient", () => {
  const jam = { ingredientId: null, customKey: "jam", name: "Jam", unit: "g", quantity: 30 };
  assert.deepEqual(
    ingredientChecklist([jam, { ...jam, name: "JAM", quantity: 5 }], [{ ...jam, quantity: 20 }], today),
    [{ ...jam, quantity: 35, available: 20, missing: 15 }],
  );
});
