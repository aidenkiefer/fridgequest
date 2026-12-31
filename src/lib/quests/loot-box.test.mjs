import assert from "node:assert/strict";
import { test } from "node:test";
import { parseLootBox, parseLootBoxes, parseLootPrize, parseSavedBoxes } from "./loot-box.ts";

const box = {
  id: "garden-1",
  name: "Garden Box",
  price: 100,
  chances: [
    { rarity: "common", per_thousand: 250, items: ["mint"] },
    { rarity: "uncommon", per_thousand: 550, items: ["mint-check"] },
    { rarity: "rare", per_thousand: 125, items: ["carrot-patch-overalls"] },
    { rarity: "legendary", per_thousand: 75, items: ["koi-pond-stockpot-helmet"] },
  ],
};

test("a complete loot box keeps its price, odds and pieces", () => {
  const parsed = parseLootBox(box);
  assert.equal(parsed?.price, 100);
  assert.deepEqual(parsed?.chances.map(({ perThousand }) => perThousand), [250, 550, 125, 75]);
});

test("a box is hidden when its odds don't add up or it holds an unknown piece", () => {
  assert.equal(parseLootBox(null), null);
  assert.equal(parseLootBox({ ...box, chances: box.chances.slice(1) }), null);
  assert.equal(parseLootBox({ ...box, chances: [{ ...box.chances[0], items: ["future-hat"] }, ...box.chances.slice(1)] }), null);
  assert.equal(parseLootBox({ ...box, price: 0 }), null);
});

test("the week's boxes keep their order, without any this version can't show", () => {
  assert.deepEqual(parseLootBoxes([{ ...box, id: "castle-1" }, { ...box, price: 0 }, box]).map(({ id }) => id), ["castle-1", "garden-1"]);
  assert.deepEqual(parseLootBoxes(null), []);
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

test("saved boxes keep their id, art and name", () => {
  assert.deepEqual(parseSavedBoxes([{ id: "one", crate_id: "lemon-1", name: "Lemon Box" }, { id: 2 }, null]), [
    { id: "one", boxId: "lemon-1", name: "Lemon Box" },
  ]);
  assert.deepEqual(parseSavedBoxes(null), []);
});
