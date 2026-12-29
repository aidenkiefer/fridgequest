import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesCatalogName } from "./catalog-names.ts";
import { matchRecipe } from "../recipes/matching.ts";

test("scallion and green onion searches select the same matching catalog ID", () => {
  const catalog = [
    { id: "scallions", name: "Scallions" },
    { id: "spring-onions", name: "Spring Onions" },
  ];
  for (const term of ["scallion", " SCALLIONS ", "green onion", "green onions"]) {
    const matches = catalog.filter((entry) => matchesCatalogName(entry, term));
    assert.deepEqual(matches.map(({ id }) => id), ["scallions"]);
    const rule = { ingredientId: "scallions", quantity: 1, unit: "count" };
    const lot = { ...rule, ingredientId: matches[0].id };
    assert.deepEqual(matchRecipe([rule], [lot], "2026-12-29").missing, []);
  }
});
