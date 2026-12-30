import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readPng, toGrid } from "../../../art-source/rd/tools/png-to-grid.mjs";
import { foodLooks, formatLook, ingredientArt, looks, parseLook, sameFood } from "./ingredient-families.ts";
import { ingredientSprites } from "./ingredient-sprites.ts";
import { palette } from "./pixel-grid.ts";
import { foodTemplates, spriteTemplates } from "./sprite-templates.ts";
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
  for (const [name, template] of Object.entries({ ...spriteTemplates, ...foodTemplates })) {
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
  for (const id of [...Object.keys(looks), ...Object.keys(foodLooks), ...Object.keys(sameFood)]) {
    assert.ok(ids.has(id), id);
    assert.ok(!Object.hasOwn(ingredientSprites, id), id);
  }
  for (const [id, food] of Object.entries(sameFood)) {
    assert.ok(
      Object.hasOwn(looks, food) || Object.hasOwn(foodLooks, food) || Object.hasOwn(ingredientSprites, food),
      id,
    );
  }
});

test("two different foods in the table never look the same", () => {
  const seen = new Map();
  for (const id of [...Object.keys(looks), ...Object.keys(foodLooks)]) {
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

test("no catalog ingredient is left on the plain crate", () => {
  // If this fails, a catalog id lost its art or a new one was seeded without any. Add art or an
  // entry in looks, foodLooks or sameFood; only widen this list for a food that truly has none.
  const crate = catalog.filter((id) => !pngIcons.includes(id) && ingredientArt(id).key === "unknown");
  assert.deepEqual(crate, []);
  assert.equal(new Set(catalog).size, 211, "the catalog size the audit in docs/art-provenance.md used");
});

test("batch 2 plan records what runs: every pick, id and picture", () => {
  const batch = JSON.parse(readFileSync(file("art-source/rd/batch-2.json"), "utf8"));
  const manifest = JSON.parse(readFileSync(file("art-source/rd/manifest.json"), "utf8"));
  assert.equal(batch.items.length, 28);
  const planned = batch.items.flatMap(({ covers }) => covers);
  assert.equal(planned.length, 48);
  assert.equal(new Set(planned).size, 48);
  for (const id of planned) assert.ok(catalog.includes(id), id);
  for (const item of batch.items) {
    // The recorded pick is the one in the manifest, and its file is still there.
    const [folder, name] = item.pick.startsWith("ingredients/egg-plants")
      ? ["ingredients/egg-plants", "recolor-0"]
      : [`ingredients/${item.key}`, manifest.picks[`ingredients/${item.key}`]];
    assert.equal(manifest.picks[`ingredients/${item.key}`], name, item.key);
    assert.ok(item.pick.includes(`${folder}/${name}`), item.key);
    assert.ok(readFileSync(file(`art-source/rd/${folder}/${name}.png`)).length > 0);
    for (const id of item.covers) assert.equal(item.art[id], ingredientArt(id).key, id);
  }
});

test("batch 2 art keeps each approved silhouette and an unbroken ink outline", () => {
  const mask = (rows) => rows.map((row) => row.replaceAll(/[^.]/g, "#")).join("\n");
  const manifest = JSON.parse(readFileSync(file("art-source/rd/manifest.json"), "utf8"));
  const source = (key) =>
    toGrid(readPng(readFileSync(file(`art-source/rd/ingredients/${key}/${manifest.picks[`ingredients/${key}`]}.png`))));
  const bases = {
    steak: "steak",
    "ground-meat": "mince",
    "fish-fillet": "fillet",
    shrimp: "prawn",
    "long-onion": "scallion",
    chilli: "chilli",
    "long-squash": "gourd",
  };
  const batch = JSON.parse(readFileSync(file("art-source/rd/batch-2.json"), "utf8"));
  const edge = (rows) =>
    rows.flatMap((row, y) =>
      Array.from(row, (pixel, x) => [pixel, x, y]).filter(
        ([pixel, x, y]) =>
          pixel !== "." &&
          [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => (rows[y + dy]?.[x + dx] ?? ".") === "."),
      ),
    );
  // The chilli stem is one pixel wide with nothing to outline it on the left, so it stays green.
  const stem = new Set(["10,2", "10,3"]);
  for (const { key, kind } of batch.items) {
    if (key === "egg-plants") continue;
    const grid = kind === "base" ? foodTemplates[bases[key]] : ingredientSprites[key];
    assert.ok(grid, key);
    assert.equal(mask(grid), mask(source(key)), `${key} silhouette`);
    for (const [pixel, x, y] of edge(grid)) {
      assert.ok(pixel === "k" || (key === "chilli" && stem.has(`${x},${y}`)), `${key} ${x},${y} ${pixel}`);
    }
  }
  assert.equal(mask(foodTemplates.gourd), mask(toGrid(readPng(readFileSync(file("art-source/rd/ingredients/egg-plants/recolor-0.png"))))));
});

test("variants of one shape differ, and a template holds no stray source color", () => {
  // Every letter that is not a slot is a part that never changes color.
  const fixed = {
    steak: "kcC",
    mince: "kCwsS",
    fillet: "k",
    prawn: "k",
    scallion: "kCctws",
    chilli: "k",
    gourd: "k",
  };
  for (const [base, template] of Object.entries(foodTemplates)) {
    assert.ok(Object.hasOwn(fixed, base), base);
    const used = Object.entries(foodLooks).filter(([, look]) => look[0] === base);
    assert.ok(used.length >= 2, base);
    const letters = new Set(template.join("").replaceAll(/[.1-5]/g, ""));
    assert.deepEqual([...letters].sort(), [...fixed[base]].sort(), base);
  }
});

test("saved looks keep working: new shapes are not offered or parsed as a chosen look", () => {
  assert.deepEqual(Object.keys(spriteTemplates).filter((name) => Object.hasOwn(foodTemplates, name)), []);
  for (const [id, look] of Object.entries(foodLooks)) {
    assert.equal(parseLook(formatLook(look)), null, id);
    assert.equal(ingredientArt(id).key, formatLook(look));
  }
  // A chosen look still wins over a catalog food's own art, as before.
  assert.equal(ingredientArt("beef", "Beef", "jar:sky:plain:red").key, "jar:sky:plain:red");
  assert.equal(ingredientArt("beef", "Beef", "steak:crimson:plain:red").key, "steak:crimson:plain:red");
});

test("custom and unknown names stay on the crate", () => {
  for (const [id, name] of [
    [undefined, "Steak"],
    [undefined, "Salmon"],
    [undefined, "Mushrooms"],
    [undefined, "Beef jerky"],
    ["dragonfruit", "Dragonfruit"],
    ["not-a-food", ""],
    ["Beef", "Beef"],
    ["steak", "Steak"],
    ["gourd", "Gourd"],
    ["", ""],
  ]) {
    assert.equal(ingredientArt(id, name).key, "unknown", `${id} ${name}`);
  }
  for (const id of ["constructor", "toString", "hasOwnProperty", "__proto__"]) {
    assert.equal(ingredientArt(id).key, "unknown", id);
  }
});

test("the converter reads a batch image and turns a color into a slot", () => {
  const png = readPng(readFileSync(file("public/art/ingredients/cheddar.png")));
  const grid = toGrid(png);
  assert.equal(grid.length, 16);
  assert.equal(grid[2], "......kook......");
  assert.equal(toGrid(png, { o: "2" })[2], "......k22k......");
  assert.throws(() => readPng(Buffer.from("not an image")), /Not a PNG/);
});
