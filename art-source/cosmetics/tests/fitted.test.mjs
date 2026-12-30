import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { cosmetics, mapCosmetic } from "../../../src/lib/quests/catalog.ts";
import { parseQuestBoard } from "../../../src/lib/quests/board.ts";
import { wearableLayer, wearables } from "../../../src/lib/quests/wearables.ts";
import { baseChef, combos, paintedChef } from "./helpers.mjs";

const approved = ["variations", "designs"].flatMap(
  (batch) =>
    JSON.parse(readFileSync(new URL(`../../rd/cosmetics/${batch}/catalog.json`, import.meta.url), "utf8")).items,
);
const ids = Object.keys(wearables);

test("the app carries every approved piece under its approved name and rarity", () => {
  assert.equal(approved.length, 96 + 28);
  assert.deepEqual(
    ids.map((id) => ({ slug: id, name: wearables[id].name, slot: wearables[id].slot, rarity: wearables[id].rarity })),
    approved.map(({ slug, name, slot, rarity }) => ({ slug, name, slot, rarity })),
  );
  for (const id of ids) assert.equal(mapCosmetic(wearables[id].slot, id), id);
});

test("the database rows match the pieces the app can draw", () => {
  const sql = readFileSync(
    new URL("../../../supabase/migrations/20261230013000_layered_cosmetics.sql", import.meta.url),
    "utf8",
  );
  const rows = [...sql.matchAll(/\('([^']+)', '(apron|hat)', '([^']+)', (\d+), false, '(?:shop|crate)', '(\w+)'\)/g)];
  assert.deepEqual(
    rows.map(([, id, slot, name, , rarity]) => ({ id, slot, name, rarity })),
    ids.map((id) => ({ id, slot: wearables[id].slot, name: wearables[id].name, rarity: wearables[id].rarity })),
  );
});

test("older clothes keep their ids and have no layer", () => {
  for (const id of ["white", "strawberry", "mint", "gingham", "cocoa", "toque", "berry", "mint-toque", "baker", "bandana"]) {
    assert.ok(cosmetics[id].cloth, id);
    assert.equal(wearableLayer(id), undefined);
  }
});

test("every piece stays on the chef's canvas and looks different from the rest", () => {
  const seen = new Set();
  for (const id of ids) {
    const layer = wearableLayer(id);
    for (const { fill, d } of layer) {
      assert.match(fill, /^#[0-9a-f]{6}$/);
      for (const [, x, y, run] of d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
        assert.ok(Number(x) + Number(run) <= 40 && Number(y) < 44, id);
      }
    }
    seen.add(JSON.stringify(layer));
  }
  assert.equal(seen.size, ids.length);
});

test("a saved piece is drawn on every hairstyle and named in the label", () => {
  for (const { presentation, hairstyle } of combos()) {
    const plain = paintedChef(baseChef(presentation, hairstyle)).pixels;
    for (const [slot, id] of [["apron", "stitch-pocket-apron-mint-dots"], ["apron", "market-pocket-apron-plum-diagonal-berry-trim"], ["hat", "apple-hat-berry-plain"], ["hat", "little-lemon-beret-sky-stripes"], ["hat", "gingham-knotted-kerchief"], ["hat", "koi-pond-stockpot-helmet"], ["apron", "midnight-snack-overalls"]]) {
      const { pixels, markup } = paintedChef(baseChef(presentation, hairstyle, { [slot]: id }));
      assert.notDeepEqual(pixels, plain);
      assert.ok(markup.includes(wearables[id].name));
      for (const { d } of wearableLayer(id)) assert.ok(markup.includes(d), `${id} on ${hairstyle}`);
    }
  }
});

test("the shop shows the price the database charges", () => {
  const board = parseQuestBoard({
    crumbs: 50,
    today: "2026-12-30",
    week: "2026-W53",
    week_start: "2026-12-28",
    owned: [],
    equipped: {},
    shop: [
      { id: "apple-hat-berry-plain", price: 41, owned: false },
      { id: "apple-hat-berry-dots", owned: false },
      { id: "not-in-this-version", price: 41, owned: false },
    ],
    quests: [{ id: "cook-meal", cadence: "daily", title: "Cook", target: 1, reward: 4, progress: 0, period: "2026-12-30" }],
  });
  assert.deepEqual(board.shop.map(({ id, price }) => [id, price]), [["apple-hat-berry-plain", 41]]);
});
