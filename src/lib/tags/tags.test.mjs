import assert from "node:assert/strict";
import test from "node:test";
import { catalogIngredientTags, knownCatalogIds } from "./catalog.ts";
import { deriveDishTags } from "./derive.ts";
import { starterDishTags } from "./dishes.ts";
import { resolveDishTags, resolveIngredientTags } from "./resolve.ts";
import { topFlavors } from "./types.ts";

test("catalog staples carry cost, flavor, and diet tags", () => {
  const eggs = catalogIngredientTags("eggs", "Eggs", "protein");
  assert.equal(eggs.cost, 1);
  assert.ok(eggs.tags.includes("high-protein"));
  assert.ok(topFlavors(eggs.flavor).includes("savory"));
  assert.ok(knownCatalogIds().includes("tomato"));
  assert.deepEqual(catalogIngredientTags("tomato").pairs.slice(0, 3), [
    "garlic",
    "basil",
    "mozzarella",
  ]);
  assert.deepEqual(catalogIngredientTags("yogurt").swaps, ["sour-cream"]);
});

test("unknown catalog names still get heuristic tags", () => {
  const salmon = catalogIngredientTags("salmon", "Salmon", "protein");
  assert.equal(salmon.cost, 3);
  assert.ok(salmon.tags.includes("high-protein"));
  assert.equal(salmon.tags.includes("vegetarian"), false);
});

test("starter skillet eggs expose cost, time, flavor, and diet", () => {
  const dish = starterDishTags["f0000000-0000-4000-8000-000000000001"];
  assert.equal(dish.cost, 1);
  assert.equal(dish.effort, "quick");
  assert.ok(topFlavors(dish.flavor).includes("savory"));
  assert.ok(dish.tags.includes("vegetarian"));
});

test("personal recipes derive tags from ingredients and steps", () => {
  const derived = deriveDishTags(
    [catalogIngredientTags("oats"), catalogIngredientTags("milk")],
    [{ timer_seconds: 300 }],
    "Creamy porridge",
  );
  assert.equal(derived.effort, "quick");
  assert.ok(derived.tags.includes("vegetarian"));
});

test("stored recipe tags win over derivation", () => {
  const resolved = resolveDishTags(
    {
      id: "f0000000-0000-4000-8000-000000000001",
      title: "Golden Skillet Eggs",
      cost_tier: 1,
      effort: "quick",
      minutes: 10,
      flavor_savory: 4,
      kitchen_tags: ["vegetarian", "high-protein"],
    },
    [catalogIngredientTags("eggs")],
    [{ timer_seconds: 180 }],
  );
  assert.equal(resolved.minutes, 10);
  assert.deepEqual(resolved.tags, ["vegetarian", "high-protein"]);
});

test("ingredient rows fall back to catalog tags when columns are empty", () => {
  const tags = resolveIngredientTags({
    id: "lemon",
    name: "Lemon",
    category: "produce",
    kitchen_tags: [],
  });
  assert.ok(tags);
  assert.ok(topFlavors(tags.flavor).includes("sour"));
});
