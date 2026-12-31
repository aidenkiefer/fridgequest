import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { rateGoal, weeklyCrumbs, questState } from "../admin/quests.ts";
import { matchingRecipes, questTitle, shapeIds, shapes, suggestCrumbs } from "./shapes.ts";

const migration = readFileSync(new URL("../../../supabase/migrations/20261231010000_admin_quests.sql", import.meta.url), "utf8");

test("the database checks the same shapes, and each has art", () => {
  const listed = migration.match(/shape in \(([^)]+)\)/)[1].match(/[a-z-]+/g);
  assert.deepEqual([...listed].sort(), [...shapeIds].sort());
  for (const shape of shapeIds) assert.ok(existsSync(new URL(`../../../public${shapes[shape].icon}`, import.meta.url)), shape);
});

test("the first quests keep their titles, and the suggestion lands on the rewards they already had", () => {
  const seeds = [...migration.matchAll(/^ {2}\('([\w-]+)', '([\w-]+)', (\d+), (?:null|'(\d+)'), '([^']+)', '(\w+)', '(\w+)', (\d+)\)/gm)];
  assert.equal(seeds.length, 5);
  for (const [, id, shape, target, detail = null, title, cadence, kind, reward] of seeds) {
    const goal = { shape, target: Number(target), detail, cadence };
    assert.equal(questTitle(goal, detail ?? ""), title, id);
    // 60 of the 124 starter recipes take 20 minutes or less.
    if (kind === "crumbs") assert.equal(suggestCrumbs(goal, detail && 60 / 124), Number(reward), id);
  }
});

test("harder goals are worth more", () => {
  const goal = { shape: "flavor-meals", target: 1, detail: "spicy", cadence: "weekly" };
  assert.ok(suggestCrumbs(goal, 0.1) > suggestCrumbs(goal, 0.5));
  assert.ok(suggestCrumbs({ ...goal, target: 3 }, 0.1) > suggestCrumbs(goal, 0.1));
  assert.ok(suggestCrumbs({ ...goal, target: 3, cadence: "daily" }, 0.1) > suggestCrumbs({ ...goal, target: 3 }, 0.1), "three in a day beats three in a week");
  assert.equal(suggestCrumbs({ shape: "recipe-meals", target: 50, detail: "x", cadence: "daily" }, 1 / 124), 1000, "never above the most a quest can pay");
  assert.ok(Number.isInteger(suggestCrumbs(goal, 0)), "a goal nothing can meet still gets a number");
});

test("titles read well for one and for many", () => {
  const title = (shape, target, detail = null, cadence = "special") => questTitle({ shape, target, detail, cadence }, detail ?? "");
  assert.equal(title("flavor-meals", 1, "umami"), "Cook an umami meal");
  assert.equal(title("flavor-meals", 2, "spicy", "weekly"), "Cook 2 spicy meals this week");
  assert.equal(title("ingredient-meals", 1, "Bell pepper", "daily"), "Cook a meal with bell pepper today");
  assert.equal(title("recipe-meals", 1, "Banana Oat Bowl"), "Cook Banana Oat Bowl");
  assert.equal(title("trade-friends", 1), "Trade with a friend");
  assert.equal(title("add-friends", 3), "Add 3 new friends");
});

test("a goal counts the starter recipes that can meet it", () => {
  const recipes = [
    { id: "a", title: "A", seconds: 600, ingredients: ["egg"], flavors: ["spicy"] },
    { id: "b", title: "B", seconds: 0, ingredients: ["egg", "rice"], flavors: [] },
  ];
  const count = (shape, detail) => matchingRecipes({ shape, detail }, recipes);
  assert.equal(count("quick-meals", "10"), 1, "a recipe without timers never counts as quick");
  assert.equal(count("big-meals", "2"), 1);
  assert.equal(count("flavor-meals", "spicy"), 1);
  assert.equal(count("ingredient-meals", "egg"), 2);
  assert.equal(count("recipe-meals", "b"), 1);
  assert.equal(count("add-friends", null), null);
  assert.deepEqual(rateGoal({ shape: "big-meals", target: 1, detail: "9", cadence: "daily" }, recipes).matches, 0);
});

test("the weekly total counts live Crumb quests for everyone", () => {
  const quest = { cadence: "daily", prize: { kind: "crumbs", crumbs: 8 }, everyone: true, enabled: true, startsOn: null, endsOn: null };
  assert.equal(weeklyCrumbs([
    quest,
    { ...quest, cadence: "weekly" },
    { ...quest, cadence: "special" },
    { ...quest, everyone: false },
    { ...quest, enabled: false },
    { ...quest, prize: { kind: "background" } },
    { ...quest, startsOn: "2027-01-02" },
  ], "2027-01-01"), 64);
  assert.equal(questState({ ...quest, endsOn: "2027-01-01" }, "2027-01-01"), "live", "the last day still counts");
  assert.equal(questState({ ...quest, endsOn: "2027-01-01" }, "2027-01-02"), "ended");
});
