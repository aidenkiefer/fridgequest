import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { chefArt } from "../profile/chef-art.ts";
import { garmentArt, garmentFrames, recolorGarment } from "../profile/chef-pixels.ts";
import { shinyArt } from "../profile/shiny-art.ts";
import { cosmetics, isCosmeticId, mapCosmetic } from "./catalog.ts";
import { isShiny, shinies, shiniesOf } from "./shinies.ts";
import { wearables } from "./wearables.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const legendaries = Object.keys(wearables).filter((id) => wearables[id].rarity === "legendary");
const motion = (id) => JSON.parse(read(`../../../public/art/chef-motion/${id}.json`));

test("every Legendary has five Shinies, each a piece of its own", () => {
  assert.deepEqual(Object.keys(shinyArt).sort(), legendaries.sort());
  for (const id of legendaries) {
    const choices = shiniesOf(id);
    assert.equal(choices.length, 5, id);
    assert.equal(new Set(choices.map((one) => garmentArt(one).colors)).size, 5, id);
    for (const one of choices) {
      assert.match(one, /^[a-z0-9]+(-[a-z0-9]+)*$/);
      assert.ok(isCosmeticId(one) && isShiny(one));
      assert.equal(mapCosmetic(cosmetics[id].slot, one), one);
      assert.equal(cosmetics[one].rarity, "shiny");
    }
  }
  assert.equal(isShiny("shark-bite-hood"), false);
});

test("every color a Shiny changes is one its Legendary has", () => {
  for (const id of legendaries) {
    const { colors, fx, dye } = chefArt.clothes[id];
    const all = [colors, fx?.colors, dye?.replaceAll(">", " "), ...motion(id).flat().map((layer) => layer?.colors)].filter(Boolean).join(" ");
    const known = new Set(all.split(" "));
    for (const one of shiniesOf(id)) {
      for (const change of shinies[one].swap.split(" ")) {
        assert.match(change, /^#[0-9a-f]{6}>#[0-9a-f]{6}$/);
        assert.ok(known.has(change.split(">")[0]), `${one} ${change}`);
      }
    }
  }
});

test("a recolor reaches the sparks and the dye, but not what the dye replaces", () => {
  const piece = { colors: "#111111 #222222 -", rows: "a", fx: { colors: "#222222", rows: "a" }, dye: "#222222>#111111", open: true };
  assert.deepEqual(recolorGarment(piece, "#111111>#aaaaaa #222222>#bbbbbb"), {
    colors: "#aaaaaa #bbbbbb -", rows: "a", fx: { colors: "#bbbbbb", rows: "a" }, dye: "#222222>#aaaaaa", open: true,
  });
});

test("a Shiny moves as its Legendary does", () => {
  const [id, shiny] = ["shark-bite-hood", shiniesOf("shark-bite-hood")[0]];
  const swap = new Map(shinies[shiny].swap.split(" ").map((change) => change.split(">")));
  const [still, recolored] = [garmentFrames(id, motion(id)), garmentFrames(shiny, motion(id))];
  assert.equal(recolored.length, still.length);
  still.forEach(({ pixels }, frame) => {
    assert.deepEqual(recolored[frame].pixels, pixels.map((color) => swap.get(color) ?? color));
  });
});
