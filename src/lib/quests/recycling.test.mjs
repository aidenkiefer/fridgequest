import assert from "node:assert/strict";
import test from "node:test";
import { canAdd, clearSlot, copiesIn, emptySlots, fillSlot, recycleRates } from "./recycling.ts";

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

const has = (id, rarity, quantity) => ({ id, rarity, quantity });

test("pieces of one rarity go in together, as long as copies last", () => {
  assert.ok(canAdd(has("mint", "common", 1), emptySlots, null));
  assert.ok(canAdd(has("cocoa", "common", 1), ["mint", null, null], "common"));
  assert.equal(canAdd(has("mint", "common", 1), ["mint", null, null], "common"), false);
  assert.equal(canAdd(has("tiger-hood", "rare", 1), ["mint", null, null], "common"), false);
  assert.equal(canAdd(has("white", "common", 1), emptySlots, null), false);
});

test("only three of the same legendary go in, and never a shiny", () => {
  const slots = fillSlot(emptySlots, "shark-bite-hood", recycleRates.legendary.uses);
  assert.ok(canAdd(has("shark-bite-hood", "legendary", 3), emptySlots, null));
  assert.ok(canAdd(has("shark-bite-hood", "legendary", 3), slots, "legendary"));
  assert.equal(canAdd(has("shark-bite-hood", "legendary", 2), emptySlots, null), false);
  assert.equal(canAdd(has("kraken-overalls", "legendary", 3), slots, "legendary"), false);
  assert.equal(canAdd(has("shark-bite-hood-shiny-any", "shiny", 3), emptySlots, null), false);
});
