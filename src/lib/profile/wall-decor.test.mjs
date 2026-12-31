import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { hangDecor, wallDecor } from "./wall-decor.ts";

// In percent of the wall. A piece is widest on the narrowest tall phone: 96px of about 335px.
const widestPiece = 29;
const leastGap = 15;

test("every piece of wall decor has art", () => {
  for (const name of Object.keys(wallDecor)) {
    assert.ok(existsSync(new URL(`../../../public/art/decor/${name}.png`, import.meta.url)), name);
  }
});

test("decor lands within its limits", () => {
  const seen = new Set();
  for (let i = 0; i < 5000; i += 1) {
    const [left, right] = hangDecor();
    assert.notEqual(left.name, right.name);
    assert.ok(right.x - left.x - widestPiece >= leastGap, "pieces are at least 15% of the wall apart");
    for (const { name, x, y } of [left, right]) {
      seen.add(name);
      assert.ok(x - widestPiece / 2 >= 0 && x + widestPiece / 2 <= 100, `${name} fits on the wall`);
      if (name === "window") assert.ok(Math.abs(y - 50) <= 10, "windows stay near the middle");
    }
  }
  assert.equal(seen.size, Object.keys(wallDecor).length);
});
