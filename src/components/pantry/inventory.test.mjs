// node --experimental-strip-types --test src/components/pantry/inventory.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import {
  defaultUsage,
  emptyView,
  freshness,
  isQuickKind,
  pantryEntries,
  shelfOf,
  shelfText,
  suggestedLeftoverDate,
  usageForKind,
  viewPantry,
} from "./inventory.ts";

test("freshness uses calendar days, including across daylight saving", () => {
  const today = "2026-03-08";
  assert.equal(freshness(null, today), "undated");
  assert.equal(freshness("2026-03-07", today), "expired");
  assert.equal(freshness(today, today), "today");
  assert.equal(freshness("2026-03-09", today), "soon");
  assert.equal(freshness("2026-03-11", today), "soon");
  assert.equal(freshness("2026-03-12", today), "fresh");
});

const pantry = {
  catalog: [{ id: "milk", name: "Milk", category: "dairy", icon_key: "milk" }],
  items: [
    { id: "a", ingredient_id: "milk", use_count: 1, expires_on: null },
    {
      id: "b",
      custom_name: "Mint",
      custom_category: "produce",
      use_count: 2,
      expires_on: "2027-01-02",
    },
    { id: "c", ingredient_id: "milk", use_count: 0, expires_on: "2026-12-31" },
  ],
};

const today = "2026-12-29";
const ids = (view = {}, props = pantry) =>
  viewPantry(pantryEntries(props, today), { ...emptyView, ...view }).map(({ item }) => item.id);

test("borders step from expired to more than a week", () => {
  const steps = { "2026-12-28": "expired", "2026-12-29": "today", "2026-12-30": "soon", "2027-01-01": "soon", "2027-01-02": "week", "2027-01-05": "week", "2027-01-06": "fresh" };
  for (const [date, shelf] of Object.entries(steps)) assert.equal(shelfOf(date, today), shelf, date);
  assert.equal(shelfOf(null, today), "undated");
  assert.equal(shelfOf("2027-01-06", null), null);
  assert.deepEqual([null, 0, 1, 5, -1, -4].map(shelfText), [
    "No date", "Expires today", "Expires tomorrow", "5 days left", "Expired yesterday", "Expired 4 days ago",
  ]);
});

test("keep separate lots, sort undated last, and leave source order intact", () => {
  assert.deepEqual(ids(), ["c", "b", "a"]);
  assert.deepEqual(ids({ sort: "used" }), ["b", "a", "c"]);
  assert.deepEqual(ids({ sort: "category" }), ["b", "c", "a"]);
  assert.deepEqual(ids({ sort: "name" }), ["c", "a", "b"]);
  assert.deepEqual(
    pantry.items.map((item) => item.id),
    ["a", "b", "c"],
  );
});

test("filters cover both catalog and custom items", () => {
  assert.deepEqual(ids({ categories: ["dairy"] }), ["c", "a"]);
  assert.deepEqual(ids({ categories: ["produce"] }), ["b"]);
  assert.deepEqual(ids({ shelves: ["soon"] }), ["c"]);
  assert.deepEqual(ids({ shelves: ["week"] }), ["b"]);
  assert.deepEqual(ids({ shelves: ["undated"] }), ["a"]);
  assert.deepEqual(ids({ shelves: ["expired"] }), []);
});

test("choices in one group widen the list, and groups narrow each other", () => {
  assert.deepEqual(ids({ shelves: ["soon", "week"] }), ["c", "b"]);
  assert.deepEqual(ids({ shelves: ["soon", "week"], categories: ["dairy"] }), ["c"]);
  assert.deepEqual(ids({ shelves: ["week"], query: "milk" }), []);
});

test("search ignores case and spaces, and knows green onions", () => {
  const props = {
    catalog: [...pantry.catalog, { id: "scallions", name: "Scallions", category: "produce" }],
    items: [...pantry.items, { id: "d", ingredient_id: "scallions", use_count: 0, expires_on: null }],
  };
  assert.deepEqual(ids({ query: " MIL " }, props), ["c", "a"]);
  assert.deepEqual(ids({ query: "min" }, props), ["b"]);
  assert.deepEqual(ids({ query: "green onions" }, props), ["d"]);
});

test("a tag needs a catalog ingredient that has it", () => {
  const props = {
    catalog: [
      { id: "tofu", name: "Tofu", category: "protein", kitchen_tags: ["vegan", "high-protein"] },
      { id: "beef", name: "Beef", category: "protein", kitchen_tags: ["high-protein"] },
    ],
    items: ["tofu", "beef"].map((id) => ({ id, ingredient_id: id, use_count: 0, expires_on: null }))
      .concat({ id: "x", custom_name: "Mystery", use_count: 0, expires_on: null }),
  };
  assert.deepEqual(ids({ tags: ["high-protein"] }, props), ["beef", "tofu"]);
  assert.deepEqual(ids({ tags: ["high-protein", "vegan"] }, props), ["tofu"]);
});

test("leftovers and quick meals start outside recipe matching", () => {
  assert.equal(defaultUsage("regular"), "ingredient");
  assert.equal(defaultUsage("staple"), "ingredient");
  assert.equal(defaultUsage("leftover"), "excluded");
  assert.equal(defaultUsage("ready_meal"), "excluded");
});

test("changing kind applies its default and changing back restores the saved usage", () => {
  const saved = { pantry_kind: "ready_meal", recipe_usage: "addon_only" };
  assert.equal(usageForKind(saved, "regular"), "ingredient");
  assert.equal(usageForKind(saved, "leftover"), "excluded");
  assert.equal(usageForKind(saved, "ready_meal"), "addon_only");
  assert.equal(usageForKind(null, "ready_meal"), "excluded");
});

test("the suggested leftover date is three calendar days ahead", () => {
  assert.equal(suggestedLeftoverDate("2026-12-30"), "2027-01-02");
  assert.equal(suggestedLeftoverDate("2026-03-07"), "2026-03-10");
  assert.equal(suggestedLeftoverDate("2028-02-27"), "2028-03-01");
});

test("a pantry group narrows the list and combines with the other filters", () => {
  const items = [
    { id: "a", custom_name: "Chili", pantry_kind: "leftover", expires_on: "2026-12-30" },
    { id: "b", custom_name: "Ramen", pantry_kind: "ready_meal", expires_on: null },
    { id: "c", custom_name: "Mint", pantry_kind: "regular", expires_on: null },
  ];
  const props = { items, catalog: [] };
  assert.deepEqual(ids({ kinds: ["leftover"] }, props), ["a"]);
  assert.deepEqual(ids({ kinds: ["ready_meal"], shelves: ["undated"] }, props), ["b"]);
  assert.deepEqual(ids({ kinds: ["leftover"], shelves: ["undated"] }, props), []);
  assert.equal(ids({}, props).length, 3);
  assert.equal(isQuickKind("leftover"), true);
  assert.equal(isQuickKind("regular"), false);
});
