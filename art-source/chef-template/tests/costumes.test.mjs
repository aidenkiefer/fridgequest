import assert from "node:assert/strict";
import test from "node:test";
import { THEMED_BOXES } from "../costumes.mjs";
import { PIECES, encode } from "../export-app.mjs";
import { drawApron, drawHat } from "../template.mjs";

test("every themed box has the planned number of each rarity", () => {
  for (const [box, pieces] of Object.entries(THEMED_BOXES)) {
    const count = (rarity) => pieces.filter((piece) => piece.rarity === rarity).length;
    assert.deepEqual([count("common"), count("uncommon"), count("legendary")], [4, 6, 2], box);
    assert.ok(count("rare") >= 2 && count("rare") <= 3, `${box} rares`);
    for (const rarity of ["common", "uncommon", "rare", "legendary"]) {
      assert.deepEqual([...new Set(pieces.filter((piece) => piece.rarity === rarity).map(({ slot }) => slot))].sort(), ["apron", "hat"], `${box} ${rarity}`);
    }
  }
});

test("costumes have their own names and fit the app's picture format", () => {
  const costumes = Object.values(THEMED_BOXES).flat();
  const slugs = [...PIECES, ...costumes].map(({ slug }) => slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const design of costumes) {
    assert.match(design.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    const { rows } = encode((design.slot === "hat" ? drawHat : drawApron)(design));
    assert.ok(rows.replaceAll("/", "").length > 50, `${design.slug} is drawn`);
  }
});
