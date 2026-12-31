import assert from "node:assert/strict";
import test from "node:test";
import { BOXES, EXISTING, NEW, ODDS, PAIRS, RARITIES, tier } from "../boxes.mjs";
import { encode } from "../export-app.mjs";
import { PIECES } from "../pieces.mjs";
import { clock } from "../costume-kit.mjs";
import { COSTUME_SETS } from "../sets/index.mjs";
import { LEGENDS } from "../sets/legends.mjs";
import { drawApron, drawHat } from "../template.mjs";

test("costumes have their own names and fit the app's picture format", () => {
  const slugs = [...PIECES, ...NEW].map(({ slug }) => slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const design of NEW) {
    assert.match(design.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    const { rows } = encode((design.slot === "hat" ? drawHat : drawApron)(design));
    assert.ok(rows.replaceAll("/", "").length > 50, `${design.slug} is drawn`);
  }
});

test("a themed piece starts at Uncommon", () => {
  assert.deepEqual(NEW.filter(({ rarity }) => rarity === "common").map(({ name }) => name), []);
});

test("every hat and apron is in exactly one box", () => {
  const boxed = BOXES.flatMap(({ pieces }) => pieces.map(({ slug }) => slug));
  assert.equal(new Set(boxed).size, boxed.length);
  assert.deepEqual([...boxed].sort(), [...EXISTING, ...NEW].map(({ slug }) => slug).sort());
});

test("a costume set stays in one box, apart from the listed guests", () => {
  const guests = BOXES.flatMap((box) => box.guests ?? []);
  assert.equal(guests.length, 4);
  for (const set of Object.keys(COSTUME_SETS)) {
    const homes = BOXES.filter(({ pieces }) => pieces.some((piece) => piece.set === set && !guests.includes(piece.name)));
    assert.equal(homes.length, 1, set);
  }
});

test("each box has hats and clothes in every rarity, and a rarer piece is never easier to pull", () => {
  for (const box of BOXES) {
    const chance = Object.fromEntries(RARITIES.map((rarity) => [rarity, ODDS[rarity] / tier(box, rarity).length]));
    for (const rarity of RARITIES) assert.equal(new Set(tier(box, rarity).map(({ slot }) => slot)).size, 2, `${box.name} ${rarity}`);
    assert.ok(chance.uncommon >= chance.rare, `${box.name}: a rare is easier to pull than an uncommon`);
    assert.ok(chance.rare >= chance.legendary, `${box.name}: a legendary is easier to pull than a rare`);
  }
});

test("no box is short of showpieces", () => {
  for (const box of BOXES) {
    assert.ok(tier(box, "legendary").length >= 4, `${box.name} legendaries`);
    assert.ok(tier(box, "rare").length >= 4, `${box.name} rares`);
    assert.ok(tier(box, "uncommon").length >= 10, `${box.name} uncommons`);
  }
});

test("the two halves of a look share a box and a rarity", () => {
  for (const [hat, clothes] of Object.entries(PAIRS)) {
    const box = BOXES.find(({ pieces }) => pieces.some(({ name }) => name === hat));
    const [top, bottom] = [hat, clothes].map((name) => box.pieces.find((piece) => piece.name === name));
    assert.ok(top?.slot === "hat" && bottom?.slot === "apron", hat);
    assert.equal(top.rarity, bottom.rarity, hat);
  }
});

test("every legendary moves, and its first frame is the still picture", () => {
  assert.equal(LEGENDS.filter(({ name }) => EXISTING.some((piece) => piece.name === name)).length, 11);
  const picture = (piece) => { const art = (piece.slot === "hat" ? drawHat : drawApron)(piece); return Buffer.concat([art.data, art.fx?.data ?? Buffer.alloc(0)].map((part) => Buffer.from(part))); };
  for (const piece of [...EXISTING, ...NEW].filter(({ rarity }) => rarity === "legendary")) {
    const still = picture(piece);
    let moves = false;
    for (clock.frame = 1; clock.frame < clock.frames; clock.frame += 1) moves ||= !picture(piece).equals(still);
    clock.frame = 0;
    assert.ok(moves, piece.name);
  }
});
