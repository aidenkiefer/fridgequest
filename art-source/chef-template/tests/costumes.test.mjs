import assert from "node:assert/strict";
import test from "node:test";
import { BOXES, EXISTING, NEW, ODDS, RARITIES, tier } from "../boxes.mjs";
import { PIECES, encode } from "../export-app.mjs";
import { COSTUME_SETS } from "../sets/index.mjs";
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
