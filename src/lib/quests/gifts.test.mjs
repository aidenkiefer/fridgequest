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
      null,
    ]),
    [
      { id: "g1", received: true, friendId: "f1", item: { kind: "piece", id: "mint", rarity: "rare" } },
      { id: "g2", received: false, friendId: "f1", item: { kind: "box", id: "lemon-1", name: "Lemon Box" } },
    ],
  );
  assert.deepEqual(parseGifts(null), []);
});
