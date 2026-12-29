import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { dishArt } from "./dish-art.ts";

test("a meal title picks its dish art, and the first match wins", () => {
  for (const [title, art] of [
    ["Tomato Soup", "soup"],
    ["Spaghetti Bolognese", "pasta"],
    ["Mediterranean Pasta Salad", "pasta"],
    ["Grilled Mac and Cheese Sandwich", "sandwich"],
    ["Potato Salad (Olivier Salad)", "salad"],
    ["Golden Skillet Eggs", "breakfast"],
    ["CRISPY RICE and Egg Bowl", "rice-bowl"],
  ]) {
    assert.equal(dishArt(title), art, title);
    assert.ok(existsSync(new URL(`../../../public/art/dishes/${art}.png`, import.meta.url)), art);
  }
});

test("a title with no match, or only part of a word, keeps the plain bowl", () => {
  for (const title of ["", "Beef Mandi", "Licorice", "Cinnamon Rice Pudding", "Eggplant Adobo"]) {
    assert.equal(dishArt(title), null, title);
  }
});
