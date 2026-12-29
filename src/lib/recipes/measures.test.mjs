import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { isMeasureUnit, measureGroups, parseAmount, toStored } from "./measures.ts";

test("reads decimals and fractions, and nothing else", () => {
  for (const [text, amount] of [
    ["2", 2],
    [" 0.25 ", 0.25],
    [".5", 0.5],
    ["1/2", 0.5],
    ["1 1/2", 1.5],
    ["1½", 1.5],
    ["¾", 0.75],
  ]) {
    assert.equal(parseAmount(text), amount, text);
  }
  for (const text of ["", "0", "0/2", "1/0", "-1", "1e3", "two", "1.00001", "1/2/3", "1 2"]) {
    assert.equal(parseAmount(text), null, text);
  }
});

test("saves kitchen measures as grams or milliliters", () => {
  assert.deepEqual(toStored("milk", 1, "cup"), { quantity: 240, unit: "ml" });
  assert.deepEqual(toStored("oil", 2, "tbsp"), { quantity: 30, unit: "ml" });
  assert.deepEqual(toStored("beef", 1, "lb"), { quantity: 453.59, unit: "g" });
  assert.deepEqual(toStored("onion", 1 / 3, "count"), { quantity: 0.3333, unit: "count" });
  // A known weight becomes grams. An unknown one is never guessed.
  assert.deepEqual(toStored("flour", 1 / 3, "cup"), { quantity: 40, unit: "g" });
  assert.deepEqual(toStored("salt", 1, "tsp"), { quantity: 6, unit: "g" });
  assert.deepEqual(toStored("basil", 1, "cup"), { quantity: 240, unit: "ml" });
  assert.deepEqual(toStored("constructor", 1, "cup"), { quantity: 240, unit: "ml" });
  assert.equal(toStored("milk", 0.00001, "ml"), null);
  assert.equal(toStored("milk", 9_999_999_999, "cup"), null);
});

test("every offered unit is accepted, and only those", () => {
  for (const [unit] of Object.values(measureGroups).flat()) assert.ok(isMeasureUnit(unit), unit);
  for (const unit of ["", "pinch", "constructor", null]) assert.ok(!isMeasureUnit(unit));
});

test("weights are listed only for ingredients the catalog weighs in grams", () => {
  const sql = ["seed.sql", "themealdb-seed.sql"]
    .map((file) => readFileSync(new URL(`../../../supabase/${file}`, import.meta.url), "utf8"))
    .join("\n");
  const weighed = new Set(
    [...sql.matchAll(/\('([a-z0-9-]+)', '(?:[^']|'')*', '[a-z]+', '\1', 'g'/g)].map((m) => m[1]),
  );
  const source = readFileSync(new URL("./measures.ts", import.meta.url), "utf8");
  const table = /gramsPerCup[^{]*\{([^}]*)\}/.exec(source)[1];
  const ids = [...table.matchAll(/^\s+"?([a-z-]+)"?:/gm)].map((m) => m[1]);
  assert.ok(ids.length > 20);
  for (const id of ids) assert.ok(weighed.has(id), id);
});
