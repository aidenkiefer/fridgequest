// node --experimental-strip-types --test src/lib/pantry/draft.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { isPantryItemId, parsePantryDraft } from "./draft.ts";

const catalogDraft = {
  ingredient_id: "milk",
  custom_name: null,
  custom_category: null,
  quantity: 1.5,
  unit: "g",
  expires_on: "2027-01-02",
};

test("accepts catalog and custom drafts", () => {
  assert.deepEqual(parsePantryDraft(catalogDraft), catalogDraft);
  assert.deepEqual(
    parsePantryDraft({
      ingredient_id: null,
      custom_name: "  Mint  ",
      custom_category: "produce",
      quantity: 2,
      unit: "count",
      expires_on: "",
    }),
    {
      ingredient_id: null,
      custom_name: "Mint",
      custom_category: "produce",
      quantity: 2,
      unit: "count",
      expires_on: null,
    },
  );
});

test("rejects pretend quantities, mixed catalog fields, and impossible dates", () => {
  assert.equal(parsePantryDraft({ ...catalogDraft, quantity: 0 }).error, "Enter a quantity greater than zero.");
  assert.equal(parsePantryDraft({ ...catalogDraft, quantity: Number.NaN }).error, "Enter a quantity greater than zero.");
  assert.equal(parsePantryDraft({ ...catalogDraft, unit: "cup" }).error, "Choose count, grams, or milliliters.");
  assert.equal(
    parsePantryDraft({ ...catalogDraft, custom_name: "Milk" }).error,
    "Catalog items keep the catalog name.",
  );
  assert.equal(
    parsePantryDraft({ ...catalogDraft, expires_on: "2027-02-31" }).error,
    "Enter a real expiration date, or leave it blank.",
  );
  assert.equal(
    parsePantryDraft({
      ingredient_id: null,
      custom_name: "   ",
      custom_category: "other",
      quantity: 1,
      unit: "count",
      expires_on: null,
    }).error,
    "Enter an item name of 1 to 100 characters.",
  );
});

test("keeps a chosen picture on custom items only", () => {
  const custom = { ...catalogDraft, ingredient_id: null, custom_name: "Mint" };
  const look = "jar:sky:bands:red";
  assert.equal(parsePantryDraft({ ...custom, custom_look: look }).custom_look, look);
  assert.equal(parsePantryDraft({ ...custom, custom_look: null }).custom_look, null);
  assert.ok(!("custom_look" in parsePantryDraft(custom)));
  for (const bad of ["jar:sky", "<svg>", "", 1]) {
    assert.equal(parsePantryDraft({ ...custom, custom_look: bad }).error, "Choose a picture from the list.");
  }
  assert.equal(
    parsePantryDraft({ ...catalogDraft, custom_look: look }).error,
    "Catalog items keep the catalog name.",
  );
  assert.equal(parsePantryDraft({ ...catalogDraft, custom_look: null }).custom_look, null);
});

test("item ids must be UUIDs", () => {
  assert.equal(isPantryItemId("1"), false);
  assert.equal(isPantryItemId("00000000-0000-4000-8000-000000000001"), true);
});

test("rejects missing drafts, oversized amounts, and unknown catalog slugs", () => {
  assert.equal(parsePantryDraft(null).error, "Enter a pantry item to save.");
  assert.equal(
    parsePantryDraft({ ...catalogDraft, quantity: 10_000_000_000 }).error,
    "Enter a quantity greater than zero.",
  );
  assert.equal(
    parsePantryDraft({ ...catalogDraft, ingredient_id: "Milk" }).error,
    "Choose an ingredient from the catalog.",
  );
  assert.equal(parsePantryDraft({ ...catalogDraft, quantity: 1.23456 }).quantity, 1.2346);
});

test("preserves validated pantry classifications and leaves omitted fields to the write boundary", () => {
  const quick = { ...catalogDraft, pantry_kind: "ready_meal", recipe_usage: "addon_only" };
  assert.deepEqual(parsePantryDraft(quick), quick);
  assert.deepEqual(
    parsePantryDraft({ ...catalogDraft, pantry_kind: "leftover", expires_on: null }),
    { ...catalogDraft, pantry_kind: "leftover", expires_on: null },
  );
  assert.deepEqual(
    parsePantryDraft({ ...catalogDraft, recipe_usage: "excluded" }),
    { ...catalogDraft, recipe_usage: "excluded" },
  );
  for (const bad of ["regular meal", "constructor", null, 1]) {
    assert.equal(parsePantryDraft({ ...catalogDraft, pantry_kind: bad }).error, "Choose a pantry item kind.");
    assert.equal(
      parsePantryDraft({ ...catalogDraft, recipe_usage: bad }).error,
      "Choose how the item can be used in recipes.",
    );
  }
});
