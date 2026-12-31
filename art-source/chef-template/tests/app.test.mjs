import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { eyeColors, hairColors, options, readChef, skins } from "../../../src/lib/profile/chef.ts";
import { chefArt } from "../../../src/lib/profile/chef-art.ts";
import { chefPaths, chefPixels, garmentFrames } from "../../../src/lib/profile/chef-pixels.ts";
import { parseMonthlySet, parseQuestBoard } from "../../../src/lib/quests/board.ts";
import { cosmetics, mapCosmetic } from "../../../src/lib/quests/catalog.ts";
import { isShiny } from "../../../src/lib/quests/shinies.ts";
import { wearables } from "../../../src/lib/quests/wearables.ts";
import { CLASSIC_DESIGNS } from "../classics.mjs";
import { BOXES, WEARABLES } from "../boxes.mjs";
import { clock } from "../costume-kit.mjs";
import { LEGENDARIES, artFile, catalogFile, motionFile } from "../export-app.mjs";
import { shopShape } from "../pieces.mjs";
import { shinyRows } from "../shiny-rows.mjs";
import { EYES, HAIRS, SKINS, drawChef } from "../heads.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const costumes = "../../../supabase/migrations/20261230032000_costume_sets.sql";
const approved = ["../../rd/cosmetics/variations", "../../rd/cosmetics/designs", "../out/gear", "../out/shapes", "../out/summer"].flatMap(
  (batch) => JSON.parse(read(`${batch}/catalog.json`)).items,
);
const ids = Object.keys(wearables);
const design = Object.fromEntries([...CLASSIC_DESIGNS, ...WEARABLES].map((piece) => [piece.slug, piece]));

test("the app carries every approved piece under its approved name", () => {
  assert.equal(approved.length, 96 + 28 + 28 + 60 + 8);
  assert.deepEqual(
    ids.slice(0, approved.length).map((id) => ({ slug: id, name: wearables[id].name, slot: wearables[id].slot })),
    approved.map(({ slug, name, slot }) => ({ slug, name, slot })),
  );
  assert.equal(ids.length, approved.length + 183);
  for (const id of ids) assert.equal(mapCosmetic(wearables[id].slot, id), id);
});

test("the database rows match the pieces the app can draw", () => {
  const folder = "../../../supabase/migrations";
  const sql = readdirSync(new URL(folder, import.meta.url)).map((file) => read(`${folder}/${file}`)).join("\n");
  const rows = [...sql.matchAll(/\('([^']+)', '(apron|hat)', '([^']+)', (\d+), false, '(?:shop|crate)', '(\w+)'(?:, '[\w-]+')?\)/g)];
  // The rarity audit changed some of them later.
  const audit = new Map([...sql.matchAll(/^  \('([^']+)', '(common|uncommon|rare|legendary)'\)/gm)].map(([, id, rarity]) => [id, rarity]));
  assert.deepEqual(Object.fromEntries(rows.map(([, id, slot, name, , rarity]) => [id, { slot, name, starter: false, rarity: audit.get(id) ?? rarity }])), wearables);
});

test("the database has a row for every Shiny", () => {
  assert.ok(shinyRows() === read("../../../supabase/migrations/20261231041000_shiny_catalog.sql"), "Run shiny-rows.mjs into a new migration");
});

test("the database sells the twelve planned boxes", () => {
  const sql = read(costumes);
  const loot = [...sql.matchAll(/^  \('([a-z-]+)-1', '([^']+)'\)/gm)];
  assert.deepEqual(
    Object.fromEntries(BOXES.map(({ id }) => [id, loot.filter(([, box]) => box === id).map(([, , piece]) => piece)])),
    Object.fromEntries(BOXES.map(({ id, pieces }) => [id, pieces.map(({ slug }) => slug)])),
  );
  for (const { id, name } of BOXES) assert.ok(sql.includes(`('${id}-1', '${name}', 100, true, `), name);
});

test("the shop knows the shape of every hat and apron", () => {
  const sql = read("../../../supabase/migrations/20261230018000_shape_variety.sql").split(") as known (id, shape)")[0];
  const rows = [...sql.matchAll(/^  \('([^']+)', '([^']+)'\)/gm)].filter(([, , shape]) => shape !== "background");
  // Later pieces say their shape as they are added.
  const later = read("../../../supabase/migrations/20261230019000_summer_set.sql") + read(costumes);
  rows.push(...later.matchAll(/^  \('([^']+)', '(?:apron|hat)', .*, '([\w-]+)'\)/gm));
  const redrawn = later.split("set shape = id where id in (")[1].split(")")[0];
  rows.push(...[...redrawn.matchAll(/'([^']+)'/g)].map(([, id]) => [, id, id]));
  assert.deepEqual(Object.fromEntries(rows.map(([, id, shape]) => [id, shape])), Object.fromEntries(Object.entries(design).map(([id, piece]) => [id, shopShape(piece)])));
});

test("the exported art is up to date", () => {
  assert.ok(artFile() === read("../../../src/lib/profile/chef-art.ts"), "Run art-source/chef-template/export-app.mjs");
  for (const design of LEGENDARIES) {
    assert.ok(motionFile(design) === read(`../../../public/art/chef-motion/${design.slug}.json`), `Run export-app.mjs: ${design.slug}`);
  }
  assert.ok(catalogFile() === read("../../../src/lib/quests/wearables.ts"), "Run art-source/chef-template/export-app.mjs");
});

test("every hat and apron has its own art", () => {
  const clothes = Object.keys(cosmetics).filter((id) => cosmetics[id].slot !== "background" && !isShiny(id));
  assert.deepEqual(Object.keys(chefArt.clothes).sort(), clothes.sort());
  assert.equal(new Set(ids.map((id) => JSON.stringify(chefArt.clothes[id]))).size, ids.length);
});

test("the app uses the template's skin, hair and eye colors", () => {
  assert.deepEqual(Object.keys(skins).sort(), Object.keys(SKINS).sort());
  for (const [key, { face, shade, hand, blush }] of Object.entries(SKINS)) assert.deepEqual(skins[key], { face, shade, hand, blush });
  for (const [key, { base, light, shade }] of Object.entries(HAIRS)) assert.deepEqual(hairColors[key], { hair: base, shine: light, shade });
  assert.deepEqual(eyeColors, EYES);
});

const template = (look, hat, apron) => {
  const { data } = drawChef({ ...look, hair: look.hairColor, eye: look.eyeColor }, { hat: design[hat], apron: design[apron] });
  return Array.from({ length: data.length / 4 }, (_, at) =>
    data[at * 4 + 3] ? `#${[...data.subarray(at * 4, at * 4 + 3)].map((v) => v.toString(16).padStart(2, "0")).join("")}` : undefined);
};

test("every legendary moves in the app as it does in the template", () => {
  const [hats, aprons] = ["hat", "apron"].map((slot) => LEGENDARIES.filter((piece) => piece.slot === slot).map(({ slug }) => slug));
  const frames = Object.fromEntries(LEGENDARIES.map(({ slug }) => [slug, garmentFrames(slug, JSON.parse(read(`../../../public/art/chef-motion/${slug}.json`)))]));
  const { skin, hairColor, eyeColor, hairstyle, expression } = readChef(null);
  for (let i = 0; i < Math.max(hats.length, aprons.length); i += 1) {
    const [hat, apron] = [hats[i % hats.length], aprons[i % aprons.length]];
    for (const frame of [0, 5, 15]) {
      clock.frame = frame;
      const expected = template({ skin, hairColor, eyeColor, hairstyle, expression }, hat, apron);
      clock.frame = 0;
      assert.deepEqual(chefPixels({ ...readChef(null), hat, apron }, "idle", { hat: frames[hat][frame], apron: frames[apron][frame] }), expected, `${hat} ${apron} ${frame}`);
    }
  }
});

test("the app draws the same chef as the template", () => {
  const list = (group) => Object.keys(options[group]);
  const hats = Object.keys(design).filter((id) => design[id].slot === "hat");
  const aprons = Object.keys(design).filter((id) => design[id].slot === "apron");
  // Enough chefs to wear every piece and use every option.
  for (let i = 0; i < Math.max(hats.length, aprons.length); i += 1) {
    const pick = (values, step = 1) => values[(i * step) % values.length];
    const look = {
      skin: pick(list("skin")), hairColor: pick(list("hairColor")), eyeColor: pick(list("eyeColor"), 2),
      hairstyle: pick(list("hairstyle")), expression: pick(list("expression"), 5),
    };
    const [hat, apron] = [pick(hats), pick(aprons)];
    const expected = template(look, hat, apron);
    assert.deepEqual(chefPixels({ ...readChef(null), ...look, hat, apron }), expected, `${JSON.stringify(look)} ${hat} ${apron}`);
  }
});

test("the paths cover each pixel once", () => {
  const chef = { ...readChef(null), hat: "lava-horned-helmet", apron: "kraken-overalls" };
  const painted = new Array(80 * 94).fill(undefined);
  for (const { fill, d } of chefPaths(chef, "sweat")) {
    for (const [, x, y, w, h] of d.matchAll(/M(\d+) (-?\d+)h(\d+)v(\d+)h-\d+z/g)) {
      for (let row = 0; row < Number(h); row += 1) for (let i = 0; i < Number(w); i += 1) {
        const at = (Number(y) + 6 + row) * 80 + Number(x) + i;
        assert.equal(painted[at], undefined);
        painted[at] = fill;
      }
    }
  }
  assert.deepEqual(painted, chefPixels(chef, "sweat"));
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

test("the monthly set lists its pieces, or hides when it has none", () => {
  const set = { name: "Deep Sea", resets_at: "2027-01-01T06:00:00+00:00", items: [
    { id: "shark-bite-hood", price: 375, rarity: "legendary", owned: true },
    { id: "not-in-this-version", price: 375, rarity: "legendary", owned: false },
  ] };
  assert.deepEqual(parseMonthlySet(set), { name: "Deep Sea", resetsAt: set.resets_at, items: [
    { id: "shark-bite-hood", slot: "hat", name: "Shark Bite Hood", price: 375, rarity: "legendary", owned: true },
  ] });
  assert.equal(parseMonthlySet({ ...set, items: [] }), null);
  assert.equal(parseMonthlySet(null), null);
});
