import assert from "node:assert/strict";
import test from "node:test";
import {
  formatTakeoutSaved,
  graveyardRecap,
  homeCookStreak,
  kitchenCalendarDay,
  weightedKitchenStreak,
  takeoutSavedUsd,
  utcDay,
} from "./insights.ts";

test("count a home-cook streak through today or yesterday", () => {
  assert.equal(utcDay("2026-12-28T10:15:00.000Z"), "2026-12-28");
  assert.equal(
    homeCookStreak(
      [
        "2026-12-28T10:15:00.000Z",
        "2026-12-27T22:00:00.000Z",
        "2026-12-27T08:00:00.000Z",
        "2026-12-26T12:00:00.000Z",
      ],
      "2026-12-28",
    ),
    3,
  );
  assert.equal(
    homeCookStreak(["2026-12-27T22:00:00.000Z"], "2026-12-28"),
    1,
  );
  assert.equal(
    homeCookStreak(["2026-12-26T12:00:00.000Z"], "2026-12-28"),
    0,
  );
  assert.equal(homeCookStreak([], "2026-12-28"), 0);
});

test("estimate takeout saved from logged home meals", () => {
  assert.equal(takeoutSavedUsd(0), 0);
  assert.equal(takeoutSavedUsd(3), 54);
  assert.equal(formatTakeoutSaved(54), "$54");
});

test("the graveyard counts custom ingredients by their key, apart from catalog ones", () => {
  const jam = { ingredientId: null, customName: "Jam", customKey: "jam" };
  const recap = graveyardRecap({
    today: "2026-12-28",
    catalog: [{ id: "jam", name: "Jam (catalog)" }],
    meals: [{ cookedAt: "2026-12-28T10:00:00.000Z", recipeId: "r1" }],
    recipeUses: [
      { recipeId: "r1", ...jam },
      { recipeId: "r1", ...jam, customName: "JAM" },
      { recipeId: "r1", ingredientId: "jam" },
    ],
    pantry: [
      { ...jam, useCount: 0, expiresOn: null },
      { ...jam, customName: "JAM", useCount: 0, expiresOn: null },
    ],
  });
  assert.deepEqual(
    recap.mostUsed.map(({ name, count }) => [name, count]),
    [["Jam", 1], ["Jam (catalog)", 1]],
  );
  assert.deepEqual(recap.unused.map(({ name, count }) => [name, count]), [["Jam", 2]]);
});

test("build a monthly graveyard from meals and unused pantry lots", () => {
  const recap = graveyardRecap({
    today: "2026-12-28",
    catalog: [
      { id: "eggs", name: "Eggs" },
      { id: "spinach", name: "Spinach" },
      { id: "rice", name: "Rice" },
    ],
    meals: [
      { cookedAt: "2026-12-28T10:00:00.000Z", recipeId: "r1" },
      { cookedAt: "2026-12-20T10:00:00.000Z", recipeId: "r1" },
      { cookedAt: "2026-12-18T10:00:00.000Z", recipeId: "r2" },
      { cookedAt: "2026-11-30T10:00:00.000Z", recipeId: "r2" },
      { cookedAt: "2026-12-12T10:00:00.000Z", recipeId: null },
    ],
    recipeUses: [
      { recipeId: "r1", ingredientId: "eggs" },
      { recipeId: "r1", ingredientId: "spinach" },
      { recipeId: "r2", ingredientId: "eggs" },
      { recipeId: "r2", ingredientId: "rice" },
    ],
    pantry: [
      {
        ingredientId: "rice",
        customName: null,
        useCount: 2,
        expiresOn: "2027-01-10",
      },
      {
        ingredientId: "spinach",
        customName: null,
        useCount: 0,
        expiresOn: "2026-12-20",
      },
      {
        ingredientId: null,
        customName: "chili crisp",
        useCount: 0,
        expiresOn: null,
      },
    ],
  });

  assert.equal(recap.monthLabel, "December 2026");
  assert.deepEqual(
    recap.mostUsed.map((item) => [item.name, item.count]),
    [
      ["Eggs", 3],
      ["Rice", 1],
      ["Spinach", 2],
    ].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]))),
  );
  assert.deepEqual(
    recap.unused.map((item) => item.name).sort((a, b) => a.localeCompare(b)),
    ["chili crisp", "Spinach"].sort((a, b) => a.localeCompare(b)),
  );
});


test("streaks weight meals and group them by the cook's local day", () => {
  const zone = "America/Los_Angeles";
  const now = new Date("2027-03-15T06:45:00Z");
  assert.equal(kitchenCalendarDay(now, zone), "2027-03-14");
  const meals = [
    { cookedAt: "2027-03-14T04:00:00Z", recipeId: "dinner", mealKind: "homemade" },
    { cookedAt: "2027-03-14T20:00:00Z", recipeId: null, mealKind: "ready_meal" },
    { cookedAt: "2027-03-15T01:00:00Z", recipeId: null, mealKind: "ready_meal" },
    { cookedAt: "2027-03-15T03:00:00Z", recipeId: null, mealKind: "leftover" },
  ];
  assert.equal(weightedKitchenStreak(meals, "2027-03-14", zone), 1);
  meals.push({ cookedAt: "2027-03-15T06:00:00Z", recipeId: null, mealKind: "leftover" });
  assert.equal(weightedKitchenStreak(meals, "2027-03-14", zone), 2);
});
