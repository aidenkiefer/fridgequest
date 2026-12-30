import assert from "node:assert/strict";
import test from "node:test";
import { quickMealOptions } from "./quick-meals.ts";

const today = "2026-12-31";
const base = {
  id: "leftover",
  custom_name: "Stew",
  ingredients: null,
  pantry_kind: "leftover",
  quantity: 2,
  unit: "count",
  expires_on: today,
};

test("quick meals sort by expiry and show both kinds regardless of recipe usage", () => {
  const rows = [
    { ...base, id: "undated", pantry_kind: "ready_meal", expires_on: null, recipe_usage: "excluded" },
    { ...base, id: "tied-first", recipe_usage: "excluded" },
    { ...base, id: "past", expires_on: "2026-12-30" },
    { ...base, id: "tied-second", recipe_usage: "addon_only" },
    { ...base, id: "ready", pantry_kind: "ready_meal", expires_on: "2027-01-01",
      custom_name: null, ingredients: { name: "Instant ramen" }, recipe_usage: "addon_only" },
    { ...base, id: "zero", quantity: 0 },
    { ...base, id: "regular", pantry_kind: "regular" },
    { ...base, id: "staple", pantry_kind: "staple" },
  ];

  const options = quickMealOptions(rows, today);
  assert.deepEqual(options.map(({ id }) => id), ["tied-first", "tied-second", "ready", "undated"]);
  assert.deepEqual(options[2], {
    id: "ready", name: "Instant ramen", pantryKind: "ready_meal", look: null,
    quantity: 2, unit: "count", expiresOn: "2027-01-01",
  });
});

test("quick meals accept an empty pantry and reject invalid local dates", () => {
  assert.deepEqual(quickMealOptions([], today), []);
  assert.throws(() => quickMealOptions([], "2027-02-29"), RangeError);
});
