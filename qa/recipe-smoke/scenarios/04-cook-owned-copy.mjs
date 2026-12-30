// Save a starter to the cook's own recipes, cook it to the end, and see the
// pantry drawn down by exactly the recipe's amounts and one meal logged.
import { strict as assert } from "node:assert";
import { STARTER, clearPantry, mealsOf, pantryLots, pantryTotals, personalRecipes, recipeBody, stockPantry } from "../fixtures/data.mjs";
import { lit, sql } from "../lib/stack.mjs";
import { open, ready, recipeOptions } from "../lib/ui.mjs";

export const name = "4. Cook an owned copy to the end: pantry drawn down, one meal logged";

export async function run({ cooks, base }) {
  const { id: uid, context } = cooks.a;
  sql(`delete from public.recipes where user_id = ${lit(uid)}`);
  sql(`delete from public.meals where user_id = ${lit(uid)}`);
  clearPantry(uid);
  // Soonest-expiring lots go first, then lots with no date.
  stockPantry(uid, [
    { ingredient: "oats", quantity: 50, unit: "g", expires: "2099-01-01" },
    { ingredient: "oats", quantity: 60, unit: "g" },
    { ingredient: "milk", quantity: 250, unit: "ml", expires: "2099-02-02" },
    { ingredient: "milk", quantity: 50, unit: "ml" },
    { ingredient: "banana", quantity: 3, unit: "count" },
    { ingredient: "rice", quantity: 500, unit: "g" },
  ]);
  const before = pantryLots(uid);
  const sixtyOats = before.find((lot) => lot.ingredient_id === "oats" && lot.quantity === 60);
  const fiftyMilk = before.find((lot) => lot.ingredient_id === "milk" && lot.quantity === 50);

  const page = await context.newPage();
  await open(page, base, `/recipes/${STARTER.id}`);
  await recipeOptions(page);
  await page.getByRole("button", { name: "Save to My Recipes" }).click();
  await page.waitForURL((url) => /\/recipes\/[0-9a-f-]{36}$/.test(url.pathname) && !url.pathname.endsWith(STARTER.id));
  const [copy] = personalRecipes(uid);
  assert.equal(personalRecipes(uid).length, 1);
  assert.equal(copy.title, STARTER.title);
  assert.equal(copy.source, "personal");
  assert.equal(copy.attribution, STARTER.attribution);
  assert.deepEqual(recipeBody(copy.id), recipeBody(STARTER.id));
  await page.getByText("Your recipe", { exact: true }).waitFor();

  await page.getByRole("link", { name: "Start cooking" }).click();
  await page.waitForURL(`**/cooking?recipe=${copy.id}`);
  await ready(page);
  await page.getByRole("heading", { level: 1, name: STARTER.title }).waitFor();
  assert.equal(await page.getByRole("button", { name: "Complete" }).count(), 0, "complete is offered only after every step is checked");
  assert.deepEqual(mealsOf(uid), []);

  for (let step = 1; step <= 3; step++) {
    await page.getByRole("heading", { name: `Step ${step} of 3` }).waitFor();
    await page.getByRole("button", { name: `Mark step ${step} done` }).click();
    assert.equal(await page.getByRole("button", { name: `Mark step ${step} done` }).getAttribute("aria-pressed"), "true");
    if (step < 3) await page.getByRole("button", { name: "Next step" }).click();
  }
  await page.getByText("All steps checked!").waitFor();
  const confirmation = page.locator("section", { hasText: "Complete will log this meal" });
  const listed = (await confirmation.locator("li").allInnerTexts()).map((s) => s.trim());
  assert.deepEqual(listed, ["Rolled oats: 80 g", "Milk: 250 ml", "Banana: 2 count"]);
  assert.deepEqual(pantryLots(uid), before, "nothing is drawn down before Complete");

  await page.getByRole("button", { name: "Complete", exact: true }).click();
  await page.getByRole("dialog").waitFor();

  // Drawn down by exactly the recipe: oats 110 - 80, milk 300 - 250, banana 3 - 2.
  assert.deepEqual(pantryTotals(uid), { "oats:g": 30, "milk:ml": 50, "banana:count": 1, "rice:g": 500 });
  const after = pantryLots(uid);
  assert.deepEqual(
    after.find((lot) => lot.ingredient_id === "oats"),
    { ...sixtyOats, quantity: 30 },
    "the dated 50 g lot is used up, then 30 g come from the undated lot",
  );
  assert.deepEqual(after.find((lot) => lot.ingredient_id === "milk"), fiftyMilk, "the dated 250 ml lot is used up; the 50 ml lot is untouched");
  assert.deepEqual(after.filter((lot) => lot.ingredient_id === "rice"), before.filter((lot) => lot.ingredient_id === "rice"));

  const meals = mealsOf(uid);
  assert.equal(meals.length, 1, "one meal is logged");
  assert.equal(meals[0].title, STARTER.title);
  assert.equal(meals[0].recipe_id, copy.id);
  assert.equal(meals[0].posted, false, "the meal stays on the private log");

  // The dialog closes, reloading changes nothing, and Complete cannot be repeated.
  await page.getByRole("dialog").getByRole("button").first().click();
  await page.reload();
  await ready(page);
  assert.equal(mealsOf(uid).length, 1);
  assert.deepEqual(pantryTotals(uid), { "oats:g": 30, "milk:ml": 50, "banana:count": 1, "rice:g": 500 });
  await open(page, base, "/profile/log");
  assert.equal(await page.getByText(STARTER.title).count() > 0, true, "the cooking log lists the meal");
  await page.close();
  clearPantry(uid);
}
