import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { dishArt } from "./dish-art.ts";
import { dishTemplates } from "./dish-templates-clean.ts";
import { dishTemplates as originals } from "./dish-templates.ts";
import { palette } from "./pixel-grid.ts";

const cases = [
  ["Noodle Soup", "soup"],
  ["Spaghetti Bolognese", "pasta"],
  ["Mediterranean Pasta Salad", "pasta"],
  ["Grilled Mac and Cheese Sandwich", "sandwich"],
  ["Cucumber Chickpea Salad", "salad"],
  ["Golden Skillet Eggs", "breakfast"],
  ["CRISPY RICE and Egg Bowl", "rice-bowl"],
  ["Tomato Soup", "soup:red:plain:cream"],
  ["Veggie chili", "soup:red:flecks:sky"],
  ["Coconut Chickpea Curry", "soup:gold:flecks:sky"],
  ["Cinnamon Rice Pudding", "soup:white:flecks:red"],
  ["Beef Lo Mein", "pasta:brown:plain:red"],
  ["Potato Salad (Olivier Salad)", "salad:yellow:plain:cream"],
  ["Sheet Pan Lemon Chicken", "plate-meat:tan:plain:cream"],
  ["Honey Teriyaki Salmon", "plate-fillet:orange:plain:cream"],
  ["Garides Saganaki", "plate-prawn:orange:plain:cream"],
  ["Cabbage with Ground Beef", "plate-mince:brown:plain:cream"],
  ["Bistek", "plate-steak:brown:plain:cream"],
  ["Eggplant Adobo", "plate-gourd:plum:plain:cream"],
  ["Danish Rye Bread", "plate-loaf:brown:plain:cream"],
];

test("a meal title picks its dish art, and the first match wins", () => {
  for (const [title, key] of cases) {
    const art = dishArt(title);
    assert.equal(art?.key, key, title);
    if ("src" in art) {
      assert.ok(existsSync(new URL(`../../../public${art.src}`, import.meta.url)), key);
      continue;
    }
    assert.equal(art.sprite.length, 32, key);
    for (const row of art.sprite) {
      assert.equal(row.length, 32, key);
      for (const pixel of row) assert.ok(pixel === "." || Object.hasOwn(palette, pixel), key);
    }
  }
});

test("every dish base is a full 32px grid, before and after its outline was redrawn", () => {
  assert.deepEqual(Object.keys(dishTemplates), Object.keys(originals));
  for (const [key, rows] of [...Object.entries(dishTemplates), ...Object.entries(originals)]) {
    assert.equal(rows.length, 32, key);
    for (const row of rows) assert.equal(row.length, 32, key);
  }
});

test("a title with no match, a misleading one, or part of a word keeps the plain bowl", () => {
  for (const title of ["", "Koulenje", "Licorice", "Tuna and Cucumber Wraps", "Chicken Enchilada Casserole", "Fish pie"]) {
    assert.equal(dishArt(title), null, title);
  }
});
