import assert from "node:assert/strict";
import { test } from "node:test";
import { limitRecipeAccess } from "./access.ts";

function fakeQuery() {
  const filters = [];
  return {
    filters,
    or(value) {
      filters.push(value);
      return this;
    },
  };
}

test("viewing a recipe leaves friend visibility to row security", () => {
  assert.deepEqual(limitRecipeAccess(fakeQuery(), "view", "me").filters, []);
});

test("cooking is limited to starters and the cook's own recipes", () => {
  assert.deepEqual(limitRecipeAccess(fakeQuery(), "cook", "me").filters, [
    "user_id.is.null,user_id.eq.me",
  ]);
});
