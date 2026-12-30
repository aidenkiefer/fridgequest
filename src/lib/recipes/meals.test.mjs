import assert from "node:assert/strict";
import { test } from "node:test";
import { mealsFor } from "./meals.ts";

const cases = [
  ["blueberry skillet pancakes", ["breakfast"]],
  ["spinach egg breakfast wrap", ["breakfast"]],
  ["rommegrot - norwegian sour cream porridge", ["breakfast"]],
  ["garlicky tomato eggs", ["breakfast", "lunch"]],
  ["peanut butter banana shake", ["breakfast", "snack"]],
  ["tomato soup with toast croutons", ["lunch", "dinner"]],
  ["ramen noodles with boiled egg", ["lunch", "dinner"]],
  ["lasagna sandwiches", ["lunch"]],
  ["mediterranean pasta salad", ["lunch"]],
  ["vegan lasagna", ["dinner"]],
  ["cinnamon rice pudding", ["snack"]],
  ["danish rye bread", ["snack"]],
];

test("a title says when a dish is eaten, and the first match wins", () => {
  for (const [title, meals] of cases) assert.deepEqual(mealsFor(title, 20), meals, title);
});

test("an unclear title is lunch or dinner, or only dinner when it is slow", () => {
  assert.deepEqual(mealsFor("chicken handi", 30), ["lunch", "dinner"]);
  assert.deepEqual(mealsFor("chicken handi", null), ["lunch", "dinner"]);
  assert.deepEqual(mealsFor("chicken handi", 90), ["dinner"]);
});
