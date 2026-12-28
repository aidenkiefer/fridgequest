import assert from "node:assert/strict";
import test from "node:test";
import { pantryNudge } from "./nudge.ts";

const catalog = [
  { id: "spinach", name: "Spinach", category: "produce", icon_key: "spinach", default_unit: "g" },
  { id: "milk", name: "Milk", category: "dairy", icon_key: "milk", default_unit: "ml" },
];

test("empty pantry gets a stocking tip", () => {
  assert.deepEqual(pantryNudge([], catalog, "2026-12-28"), {
    mood: "idle",
    line: "Add what you have and I'll help you cook.",
  });
});

test("fresh shelves get a calm tip", () => {
  const items = [
    { id: "a", ingredient_id: "milk", custom_name: null, expires_on: "2027-01-10" },
  ];
  assert.equal(pantryNudge(items, catalog, "2026-12-28").mood, "idle");
});

test("spinach expiring today makes the chef sweat", () => {
  const items = [
    { id: "a", ingredient_id: "spinach", custom_name: null, expires_on: "2026-12-28" },
    { id: "b", ingredient_id: "milk", custom_name: null, expires_on: "2026-12-30" },
  ];
  assert.deepEqual(pantryNudge(items, catalog, "2026-12-28"), {
    mood: "sweat",
    line: "Your Spinach and 1 more are getting sleepy! Time to make something quick?",
  });
});
