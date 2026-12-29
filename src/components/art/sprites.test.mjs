import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { dishSprites } from "./dish-sprites.ts";
import { ingredientSpriteKey, ingredientSprites } from "./ingredient-sprites.ts";
import { integerViewBox, palette, spritePaths } from "./pixel-grid.ts";

const supabase = new URL("../../../supabase/", import.meta.url);
const seeds = ["seed.sql", "themealdb-seed.sql"].map((file) =>
  readFileSync(new URL(file, supabase), "utf8"),
);

/** Seeded recipes that use each catalog id, across both seed files. */
function recipeUse() {
  const use = new Map();
  const count = (ids) =>
    new Set(ids).forEach((id) => use.set(id, (use.get(id) ?? 0) + 1));
  // First-party starters are JSON rows of [id, amount] pairs.
  for (const [list] of seeds[0].matchAll(/\[\["[a-z0-9-]+",\d[^']*?\]\]/g)) {
    count(JSON.parse(list).map(([id]) => id));
  }
  // Imported recipes have one VALUES block per recipe.
  for (const [block] of seeds[1].matchAll(
    /insert into public\.recipe_ingredients [\s\S]*?\) as v\(position/g,
  )) {
    count([...block.matchAll(/\(\d+, '([a-z0-9-]+)',/g)].map((match) => match[1]));
  }
  return use;
}

const catalogIds = new Set(
  seeds.flatMap((sql) =>
    [
      ...sql.matchAll(
        /\('([a-z0-9-]+)', '(?:[^']|'')*', '(?:produce|dairy|protein|pantry|other)', '\1'/g,
      ),
    ].map((match) => match[1]),
  ),
);

test("every sprite is a full square grid drawn from the palette", () => {
  for (const [sprites, size] of [
    [ingredientSprites, 16],
    [dishSprites, 24],
  ]) {
    for (const [key, sprite] of Object.entries(sprites)) {
      assert.equal(sprite.length, size, `${key} rows`);
      for (const row of sprite) {
        assert.equal(row.length, size, `${key} row "${row}"`);
        for (const pixel of row) {
          assert.ok(pixel === "." || Object.hasOwn(palette, pixel), `${key} "${pixel}"`);
        }
      }
      assert.ok(sprite.some((row) => row.includes(".")), `${key} keeps transparency`);
    }
  }
});

test("paths cover exactly the opaque pixels", () => {
  for (const sprite of Object.values(ingredientSprites)) {
    const drawn = spritePaths(sprite)
      .flatMap(({ d }) => [...d.matchAll(/h(\d+)v1/g)])
      .reduce((total, match) => total + Number(match[1]), 0);
    assert.equal(drawn, sprite.join("").replaceAll(".", "").length);
  }
});

test("ingredients used by ten or more seeded recipes have their own art", () => {
  const frequent = [...recipeUse()].filter(([, recipes]) => recipes >= 10);
  assert.ok(frequent.length >= 12, "seed parsing still finds the common ingredients");
  for (const [id] of frequent) {
    assert.equal(ingredientSpriteKey(id), id);
  }
});

test("each drawn key and alias is a real catalog icon_key", () => {
  assert.ok(catalogIds.size > 100, "seed parsing still finds the catalog");
  for (const key of Object.keys(ingredientSprites)) {
    if (key === "unknown") continue;
    assert.ok(catalogIds.has(key), key);
    assert.equal(ingredientSpriteKey(key), key);
  }
  assert.equal(ingredientSpriteKey("whole-milk"), "milk");
  assert.equal(ingredientSpriteKey("new-potatoes"), "potato");
});

test("custom items and unrecognized keys fall back to the crate", () => {
  for (const id of [undefined, "", "dragonfruit", "Milk", "constructor", "__proto__"]) {
    assert.equal(ingredientSpriteKey(id), "unknown", String(id));
  }
});

test("large placeholders land on whole pixels at every size the app asks for", () => {
  for (const size of [48, 64, 72, 88, 96, 112, 128]) {
    const [left, top, width, height] = integerViewBox(24, size).split(" ").map(Number);
    const scale = size / width;
    assert.ok(Math.abs(scale - Math.round(scale)) < 1e-9, `${size}px scale ${scale}`);
    assert.ok(Math.abs(left * scale - Math.round(left * scale)) < 1e-9, `${size}px offset`);
    assert.equal(left, top);
    assert.equal(width, height);
    assert.ok(width >= 24, `${size}px does not crop`);
  }
});
