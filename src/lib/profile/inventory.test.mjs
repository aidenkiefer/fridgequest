import assert from "node:assert/strict";
import { test } from "node:test";
import { inventoryItems } from "./inventory.ts";

const row = (cosmetic_id, rarity, quantity = 1) => ({ cosmetic_id, quantity, cosmetics: { rarity } });

test("the inventory lists the rarest pieces first and starter clothes last", () => {
  const items = inventoryItems([
    row("white", "common"),
    row("denim-kitchen-overalls", "common"),
    row("koi-pond-stockpot-helmet", "legendary", 2),
    row("carrot-patch-overalls", "rare"),
    row("piece-from-the-future", "rare"),
  ]);
  assert.deepEqual(items.map(({ id }) => id).slice(0, 3), [
    "koi-pond-stockpot-helmet",
    "carrot-patch-overalls",
    "denim-kitchen-overalls",
  ]);
  assert.deepEqual(items.slice(3).map(({ id }) => id).sort(), ["cream", "toque", "white"]);
  assert.equal(items[0].quantity, 2);
});

test("a cook who has never visited the shop still has starter clothes", () => {
  assert.deepEqual(inventoryItems([]).map(({ id }) => id).sort(), ["cream", "toque", "white"]);
});
