import assert from "node:assert/strict";
import test from "node:test";
import { clearSlot, copiesIn, emptySlots, fillSlot, recycleRates } from "./recycling.ts";

test("a rare opens two more slots, and an empty recycler goes back to three", () => {
  const one = fillSlot(emptySlots, "shark-bite-hood", recycleRates.rare.uses);
  assert.deepEqual(one, ["shark-bite-hood", null, null, null, null]);
  assert.equal(clearSlot(one, 0), emptySlots);
  assert.equal(fillSlot(emptySlots, "mint", recycleRates.common.uses).length, 3);
});

test("a piece lands where it is dropped, or in the first free slot", () => {
  const dropped = fillSlot(emptySlots, "mint", 3, 2);
  assert.deepEqual(dropped, [null, null, "mint"]);
  assert.deepEqual(fillSlot(dropped, "cocoa", 3, 2), ["cocoa", null, "mint"]);
  const full = fillSlot(fillSlot(dropped, "mint", 3), "mint", 3);
  assert.equal(copiesIn(full, "mint"), 3);
  assert.equal(fillSlot(full, "cocoa", 3), full);
  assert.deepEqual(clearSlot(full, 1), ["mint", null, "mint"]);
});

test("legendaries have nothing to become", () => {
  assert.equal(recycleRates.legendary, undefined);
});
