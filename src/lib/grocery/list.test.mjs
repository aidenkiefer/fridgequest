import assert from "node:assert/strict";
import { test } from "node:test";
import {
  groceryErrorMessage,
  groceryListText,
  isGroceryItemId,
  isKitchenDate,
  isShareToken,
} from "./list.ts";

test("grocery list text is copy-ready", () => {
  assert.equal(groceryListText([]), "Grocery list");
  assert.equal(
    groceryListText([
      { name: "Milk", quantity: 70, unit: "ml" },
      { name: "Oats", quantity: 40, unit: "g" },
    ]),
    "Grocery list\n- Milk: 70 ml\n- Oats: 40 g",
  );
});

test("share tokens, item ids, and kitchen dates stay strict", () => {
  assert.equal(isShareToken("a".repeat(64)), true);
  assert.equal(isShareToken("A".repeat(64)), false);
  assert.equal(isShareToken("abc"), false);
  assert.equal(isGroceryItemId("00000000-0000-4000-8000-000000000001"), true);
  assert.equal(isGroceryItemId("milk"), false);
  assert.equal(isKitchenDate("2026-12-28"), true);
  assert.equal(isKitchenDate("2026-02-30"), false);
});

test("grocery errors stay cook-facing", () => {
  assert.equal(
    groceryErrorMessage("23505", "already_on_list"),
    "Those missing items are already on your grocery list.",
  );
  assert.equal(
    groceryErrorMessage("22023", "nothing_missing"),
    "Your pantry already has enough for this recipe.",
  );
});
