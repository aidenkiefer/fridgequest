// node --experimental-strip-types --test src/components/pantry/inventory.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import {
  defaultUsage,
  freshness,
  quickArt,
  suggestedLeftoverDate,
  usageForKind,
  visibleItems,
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

function ids(filter, sort = "expiry") {
  return visibleItems(pantry, "2026-12-29", filter, sort).map(({ item }) => item.id);
}

test("keep separate lots, sort undated last, and leave source order intact", () => {
  assert.deepEqual(ids(""), ["c", "b", "a"]);
  assert.deepEqual(ids("", "used"), ["b", "a", "c"]);
  assert.deepEqual(ids("", "category"), ["a", "c", "b"]);
  assert.deepEqual(
    pantry.items.map((item) => item.id),
    ["a", "b", "c"],
  );
});

test("category and date filters cover both catalog and custom items", () => {
  assert.deepEqual(ids("dairy"), ["c", "a"]);
  assert.deepEqual(ids("produce"), ["b"]);
  assert.deepEqual(ids("soon"), ["c"]);
  assert.deepEqual(ids("fresh"), ["b"]);
  assert.deepEqual(ids("undated"), ["a"]);
  assert.deepEqual(ids("expired"), []);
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
  const names = (filter, kind) =>
    visibleItems({ items, catalog: [] }, "2026-12-29", filter, "expiry", kind).map((v) => v.name);
  assert.deepEqual(names("", "leftover"), ["Chili"]);
  assert.deepEqual(names("undated", "ready_meal"), ["Ramen"]);
  assert.deepEqual(names("undated", "leftover"), []);
  assert.equal(names("", "").length, 3);
  assert.equal(quickArt("leftover"), "/art/ingredients/leftovers.png");
  assert.equal(quickArt("regular"), null);
});
