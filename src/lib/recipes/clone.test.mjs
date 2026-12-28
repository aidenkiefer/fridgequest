import assert from "node:assert/strict";
import test from "node:test";
import { cloneRecipeResult } from "./clone.ts";
import { splitOwnedAndNeeded } from "./matching.ts";

const today = "2026-12-28";
const eggs = { ingredientId: "eggs", name: "Eggs", quantity: 2, unit: "count" };
const tomato = { ingredientId: "tomato", name: "Tomato", quantity: 1, unit: "count" };
const salt = { ingredientId: "salt", name: "Salt", quantity: 1, unit: "count" };

test("split owned pantry items from ingredients still needed", () => {
  const split = splitOwnedAndNeeded(
    [eggs, tomato, salt],
    [
      { ingredientId: "eggs", quantity: 6, unit: "count", expiresOn: null },
      { ingredientId: "salt", quantity: 1, unit: "count", expiresOn: today },
    ],
    today,
  );
  assert.deepEqual(
    split.owned.map((line) => line.ingredientId),
    ["eggs", "salt"],
  );
  assert.deepEqual(split.needed, [
    { ...tomato, missing: 1, available: 0 },
  ]);
});

test("treat a short lot as needed and ignore expired stock", () => {
  const split = splitOwnedAndNeeded(
    [eggs],
    [
      { ingredientId: "eggs", quantity: 1, unit: "count", expiresOn: null },
      { ingredientId: "eggs", quantity: 4, unit: "count", expiresOn: "2026-12-27" },
    ],
    today,
  );
  assert.equal(split.owned.length, 0);
  assert.equal(split.needed[0]?.missing, 1);
  assert.equal(split.needed[0]?.available, 1);
});

test("read clone RPC success and unavailable errors", () => {
  assert.equal(
    cloneRecipeResult("a0000000-0000-4000-8000-000000000001", null),
    "ok",
  );
  assert.equal(cloneRecipeResult(null, { message: "recipe_unavailable" }), "unavailable");
  assert.equal(cloneRecipeResult(null, { message: "boom" }), "error");
});
