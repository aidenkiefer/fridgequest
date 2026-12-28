// node --experimental-strip-types --test src/components/pantry/inventory.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { freshness, visibleItems } from "./inventory.ts";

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
