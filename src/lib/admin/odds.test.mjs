import assert from "node:assert/strict";
import { test } from "node:test";
import { averagePrize, isSpread, parseOdds, perThousand } from "./odds.ts";

const standard = { common: 250, uncommon: 550, rare: 125, legendary: 75 };

test("a template must cover the whole box", () => {
  assert.ok(isSpread(standard));
  assert.ok(isSpread({ common: 1000, uncommon: 0, rare: 0, legendary: 0 }));
  assert.ok(!isSpread({ ...standard, common: 249 }));
  assert.ok(!isSpread({ common: 1100, uncommon: -100, rare: 0, legendary: 0 }));
  assert.ok(!isSpread({ common: 1000 }));
  assert.ok(!isSpread(null));
});

test("templates keep their odds and boxes, without any that can't be read", () => {
  assert.deepEqual(parseOdds([{ id: "one", name: "Standard", ...standard, boxes: ["castle-1", 2] }, { id: "two", name: "Broken" }, null]), [
    { id: "one", name: "Standard", spread: standard, boxes: ["castle-1"] },
  ]);
  assert.deepEqual(parseOdds(null), []);
});

test("percentages go to one decimal", () => {
  assert.deepEqual(["12.5", "7", "0.1", "100", "33.30", "5."].map(perThousand), [125, 70, 1, 1000, 333, 50]);
  assert.deepEqual(["", "-5", "12.55", "101", "1e2", "abc"].map(perThousand), Array(6).fill(null));
});

test("the average prize uses shop prices", () => {
  const prices = { common: 30, uncommon: 85, rare: 170, legendary: 375 };
  assert.equal(averagePrize(standard, prices), 104);
  assert.equal(averagePrize({ common: 1000, uncommon: 0, rare: 0, legendary: 0 }, prices), 30);
});
