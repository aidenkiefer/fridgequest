import assert from "node:assert/strict";
import { test } from "node:test";
import { parseGifts } from "./gifts.ts";

const gift = { id: "g1", received: true, friend_id: "f1", cosmetic_id: null, rarity: null, crate_id: null, crate_name: null };

test("the inbox lists pieces and boxes, and skips what it can't draw", () => {
  assert.deepEqual(
    parseGifts([
      { ...gift, cosmetic_id: "mint", rarity: "rare" },
      { ...gift, id: "g2", received: false, crate_id: "lemon-1", crate_name: "Lemon Box" },
      { ...gift, id: "g3", cosmetic_id: "piece-from-the-future", rarity: "rare" },
      { ...gift, id: "g4", friend_id: null, from_kitchen: true, quantity: 3, crate_id: "lemon-1", crate_name: "Lemon Box" },
      { ...gift, id: "g5", friend_id: null, cosmetic_id: "mint", rarity: "rare" },
      null,
    ]),
    [
      { id: "g1", received: true, friendId: "f1", quantity: 1, item: { kind: "piece", id: "mint", rarity: "rare" } },
      { id: "g2", received: false, friendId: "f1", quantity: 1, item: { kind: "box", id: "lemon-1", name: "Lemon Box" } },
      { id: "g4", received: true, friendId: null, quantity: 3, item: { kind: "box", id: "lemon-1", name: "Lemon Box" } },
    ],
  );
  assert.deepEqual(parseGifts(null), []);
});
