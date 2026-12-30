import assert from "node:assert/strict";
import { test } from "node:test";
import { parseLootBox, parseLootPrize, percent } from "./loot-box.ts";

const box = {
  id: "garden-1",
  name: "Garden Box",
  price: 100,
  chances: [
    { rarity: "common", per_thousand: 300, items: ["mint"] },
    { rarity: "uncommon", per_thousand: 600, items: ["mint-check"] },
    { rarity: "rare", per_thousand: 75, items: ["carrot-patch-overalls"] },
    { rarity: "legendary", per_thousand: 25, items: ["koi-pond-stockpot-helmet"] },
  ],
};

test("a complete loot box keeps its price, odds and pieces", () => {
  const parsed = parseLootBox(box);
  assert.equal(parsed?.price, 100);
  assert.deepEqual(parsed?.chances.map(({ perThousand }) => percent(perThousand)), ["30%", "60%", "7.5%", "2.5%"]);
});

test("a box is hidden when its odds or pieces can't be shown in full", () => {
  assert.equal(parseLootBox(null), null);
  assert.equal(parseLootBox({ ...box, chances: box.chances.slice(1) }), null);
  assert.equal(parseLootBox({ ...box, chances: [{ ...box.chances[0], items: ["future-hat"] }, ...box.chances.slice(1)] }), null);
  assert.equal(parseLootBox({ ...box, price: 0 }), null);
});

test("a prize must be a piece the app knows", () => {
  assert.deepEqual(parseLootPrize({ id: "mint", rarity: "common", is_new: true, crumbs: 12 }), {
    id: "mint",
    rarity: "common",
    isNew: true,
    crumbs: 12,
  });
  assert.equal(parseLootPrize({ id: "future-hat", rarity: "common", is_new: true, crumbs: 12 }), null);
});
