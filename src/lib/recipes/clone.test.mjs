import assert from "node:assert/strict";
import test from "node:test";
import { cloneRecipeResult } from "./clone.ts";

test("read clone RPC success and unavailable errors", () => {
  assert.equal(
    cloneRecipeResult("a0000000-0000-4000-8000-000000000001", null),
    "ok",
  );
  assert.equal(cloneRecipeResult(null, { message: "recipe_unavailable" }), "unavailable");
  assert.equal(cloneRecipeResult(null, { message: "boom" }), "error");
});
