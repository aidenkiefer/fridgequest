import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readPng, toGrid } from "../../../art-source/rd/tools/png-to-grid.mjs";
import { formatLook, ingredientArt, looks, parseLook, sameFood } from "./ingredient-families.ts";
import { ingredientSprites } from "./ingredient-sprites.ts";
import { palette } from "./pixel-grid.ts";
import { spriteTemplates } from "./sprite-templates.ts";
import { ramps, tint } from "./sprite-tint.ts";

const file = (path) => new URL(`../../../${path}`, import.meta.url);
const catalog = ["seed.sql", "themealdb-seed.sql"].flatMap((seed) =>
  [
    ...readFileSync(file(`supabase/${seed}`), "utf8").matchAll(
      /\('([a-z0-9-]+)', '(?:[^']|'')*', '(?:produce|dairy|protein|pantry|other)', '\1'/g,
    ),
  ].map((match) => match[1]),
);
const pngIcons = ["cheddar", "spinach", "tofu"];

test("every base and color fills all its slots from the palette", () => {
  for (const [name, template] of Object.entries(spriteTemplates)) {
    assert.equal(template.length, 16, name);
    for (const fill of Object.keys(ramps)) {
      for (const pattern of ["plain", "flecks", "bands"]) {
        for (const row of tint(template, fill, pattern, fill)) {
          assert.match(row, /^[.a-zA-Z]{16}$/, `${name} ${fill}`);
          for (const pixel of row) assert.ok(pixel === "." || Object.hasOwn(palette, pixel));
        }
      }
    }
  }
});

test("the tables name real catalog ids, and never hide a drawn sprite", () => {
  const ids = new Set(catalog);
  for (const id of [...Object.keys(looks), ...Object.keys(sameFood)]) {
    assert.ok(ids.has(id), id);
    assert.ok(!Object.hasOwn(ingredientSprites, id), id);
  }
  for (const [id, food] of Object.entries(sameFood)) {
    assert.ok(Object.hasOwn(looks, food) || Object.hasOwn(ingredientSprites, food), id);
  }
});

test("two different foods in the table never look the same", () => {
  const seen = new Map();
  for (const id of Object.keys(looks)) {
    const picture = ingredientArt(id).sprite.join("\n");
    assert.equal(seen.get(picture), undefined, `${id} matches ${seen.get(picture)}`);
    seen.set(picture, id);
  }
});

test("the fallback runs own sprite, same food, family, name, then crate", () => {
  assert.equal(ingredientArt("tomato").key, "tomato");
  assert.equal(ingredientArt("macaroni").key, "pasta");
  assert.equal(ingredientArt("chilli-powder").key, ingredientArt("chili-powder").key);
  assert.match(ingredientArt("paprika").key, /^jar:orange/);
  assert.match(ingredientArt(undefined, "BBQ Sauce").key, /^bottle/);
  assert.match(ingredientArt(undefined, "ground cumin").key, /^jar/);
  assert.match(ingredientArt(undefined, "Dragonfruit jam").key, /^jar/);
  assert.match(ingredientArt("chipotle-powder").key, /^jar/);
  for (const name of ["", "Ground beef", "Garden herb pie", "Milkshake", "Milk chocolate", "constructor"]) {
    assert.equal(ingredientArt(undefined, name).key, "unknown", name);
  }
  assert.equal(ingredientArt("__proto__").key, "unknown");
});

test("a chosen look wins, and text the app can't draw is ignored", () => {
  assert.equal(ingredientArt(undefined, "BBQ sauce", "jar:sky:bands:red").key, "jar:sky:bands:red");
  assert.equal(formatLook(["jar", "sky"]), "jar:sky:plain:red");
  for (const look of Object.values(looks)) assert.ok(parseLook(formatLook(look)));
  for (const bad of [null, "", "jar", "jar:sky:plain", "jar:sky:plain:red:x", "constructor:sky:plain:red",
    "jar:toString:plain:red", "jar:sky:dots:red", ["jar", "sky", "plain", "red"]]) {
    assert.equal(parseLook(bad), null, String(bad));
  }
  assert.match(ingredientArt(undefined, "BBQ sauce", "gone:sky:plain:red").key, /^bottle/);
});

test("the next batch covers exactly the ingredients that still show the crate", () => {
  const { items } = JSON.parse(readFileSync(file("art-source/rd/batch-2.json"), "utf8"));
  const planned = items.flatMap(({ covers }) => covers);
  const crate = catalog.filter(
    (id) => !pngIcons.includes(id) && ingredientArt(id).key === "unknown",
  );
  assert.deepEqual(planned.sort(), [...new Set(crate)].sort());
});

test("the converter reads a batch image and turns a color into a slot", () => {
  const png = readPng(readFileSync(file("public/art/ingredients/cheddar.png")));
  const grid = toGrid(png);
  assert.equal(grid.length, 16);
  assert.equal(grid[2], "......kook......");
  assert.equal(toGrid(png, { o: "2" })[2], "......k22k......");
  assert.throws(() => readPng(Buffer.from("not an image")), /Not a PNG/);
});
