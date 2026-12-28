import assert from "node:assert/strict";
import test from "node:test";
import {
  formatCookedAt,
  mergeLoggedMeals,
  ownedPhotoPaths,
  toLoggedMeal,
  toLoggedMeals,
} from "./meals.ts";

const meal = {
  id: "a0000000-0000-4000-8000-000000000001",
  title: "  Golden Skillet Eggs  ",
  photo_path: null,
  cooked_at: "2026-12-28T10:15:00.000Z",
};

test("keep a completed meal and drop incomplete rows", () => {
  assert.deepEqual(toLoggedMeal(meal), {
    id: meal.id,
    ownerId: null,
    title: "Golden Skillet Eggs",
    photoPath: null,
    cookedAt: meal.cooked_at,
    postedAt: null,
  });
  assert.equal(toLoggedMeal({ ...meal, title: "   " }), null);
  assert.equal(toLoggedMeal({ ...meal, id: "not-a-meal" }), null);
  assert.equal(toLoggedMeal({ ...meal, cooked_at: "soon" }), null);
  assert.equal(
    toLoggedMeal({ ...meal, photo_path: "../secret.jpg" }),
    null,
  );
});

test("list only valid meals and keep a cook's own photo paths", () => {
  const photo = `${meal.id}/dish.jpg`;
  const meals = toLoggedMeals([
    meal,
    { ...meal, id: "bad" },
    { ...meal, id: "b0000000-0000-4000-8000-000000000002", photo_path: photo },
  ]);
  assert.equal(meals.length, 2);
  assert.deepEqual(ownedPhotoPaths(meals, meal.id), [photo]);
  assert.deepEqual(ownedPhotoPaths(meals, "c0000000-0000-4000-8000-000000000003"), []);
});

test("merge owned and cook-along meals newest first", () => {
  const older = toLoggedMeal({
    ...meal,
    id: "b0000000-0000-4000-8000-000000000002",
    cooked_at: "2026-12-27T10:15:00.000Z",
  });
  const newer = toLoggedMeal(meal);
  assert.ok(older && newer);
  assert.deepEqual(
    mergeLoggedMeals([[older], [newer, older]]).map((entry) => entry.id),
    [newer.id, older.id],
  );
});

test("format the cooked date for the log", () => {
  assert.equal(formatCookedAt(meal.cooked_at), "Dec 28, 2026");
  assert.equal(formatCookedAt("nope"), "");
});
