// node --experimental-strip-types --test src/lib/pantry/staples.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import {
  isStapleId,
  parseQuantity,
  STAPLE_DEFAULTS,
  STAPLE_IDS,
} from "./staples.ts";

test("staple ids are the catalog starting set", () => {
  assert.deepEqual([...STAPLE_IDS], ["salt", "oil", "eggs", "rice", "milk", "bread"]);
  assert.equal(isStapleId("eggs"), true);
  assert.equal(isStapleId("butter"), false);
  for (const id of STAPLE_IDS) {
    assert.equal(STAPLE_DEFAULTS[id].quantity > 0, true);
  }
});

test("count staples need whole amounts; mass and volume can be fractional", () => {
  assert.equal(parseQuantity("12", "count"), 12);
  assert.equal(parseQuantity("1.5", "count"), null);
  assert.equal(parseQuantity("500.5", "g"), 500.5);
  assert.equal(parseQuantity("250", "ml"), 250);
});

test("rejects empty, non-positive, and oversized staple amounts", () => {
  assert.equal(parseQuantity("", "g"), null);
  assert.equal(parseQuantity("0", "g"), null);
  assert.equal(parseQuantity("-1", "ml"), null);
  assert.equal(parseQuantity("nope", "count"), null);
  assert.equal(parseQuantity("1000001", "g"), null);
  assert.equal(parseQuantity("1000000", "g"), 1_000_000);
});
