// A recipe with the cook's own ingredients: picked from the pantry or typed new,
// matched by name, ticked into the pantry, shopped for, cooked and counted.
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { clearPantry, mealsOf, personalRecipes, stockPantry } from "../fixtures/data.mjs";
import { lit, sql } from "../lib/stack.mjs";
import { fillIngredient, ingredientRow, noOverflow, open, ready, stepRow } from "../lib/ui.mjs";

export const name = "9. The cook's own ingredients: added, matched, ticked, shopped for and cooked";

const title = "QA Jam Oats";
const custom = (uid) =>
  sql(`select custom_name, quantity::float8 as quantity, unit::text as unit
       from public.pantry_items where user_id = ${lit(uid)} and ingredient_id is null
       order by custom_name, quantity`);

export async function run({ cooks, base, evidenceDir }) {
  // Cook C, so the meal logged here stays out of the other scenarios.
  const { id: uid, context } = cooks.c;
  sql(`delete from public.recipes where user_id = ${lit(uid)}`);
  clearPantry(uid);
  stockPantry(uid, [{ ingredient: "oats", quantity: 40, unit: "g" }]);
  sql(`insert into public.pantry_items (user_id, custom_name, quantity, unit, expires_on)
       values (${lit(uid)}, 'Dragonfruit  Jam', 20, 'g', current_date + 2)`);
  const mealsBefore = mealsOf(uid).length;

  const page = await context.newPage();
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page, base, "/recipes/new");
  await page.getByLabel("Recipe name").fill(title);
  await fillIngredient(page, 1, { query: "oats", label: "Rolled oats", amount: "40", unit: "g" });

  // A name already in the pantry is offered, with the pantry's unit.
  const box = (n) => page.getByRole("combobox", { name: `Ingredient ${n}`, exact: true });
  await page.getByRole("button", { name: "+ Add ingredient" }).click();
  await box(2).fill("dragonf");
  await page.getByRole("option", { name: "Dragonfruit Jam (in your pantry)" }).waitFor();
  await page.screenshot({ path: join(evidenceDir, "custom-picker-320.png") });
  await page.getByRole("option", { name: "Dragonfruit Jam (in your pantry)" }).click();
  assert.equal(await box(2).inputValue(), "Dragonfruit Jam");
  assert.equal(await ingredientRow(page, 2).getByLabel("Unit").inputValue(), "g");
  await ingredientRow(page, 2).getByLabel("Unit").selectOption("tbsp");
  await ingredientRow(page, 2).getByLabel("Amount").fill("2");
  await page.getByText("Your pantry has Dragonfruit Jam in grams.").waitFor();
  await ingredientRow(page, 2).getByLabel("Unit").selectOption("g");
  await ingredientRow(page, 2).getByLabel("Amount").fill("30");

  // A new name has to be added on purpose, from the keyboard here.
  await page.getByRole("button", { name: "+ Add ingredient" }).click();
  await box(3).fill("  Nonna’s   spice mix ");
  await box(3).press("Tab");
  assert.equal(await box(3).evaluate((el) => el.validity.valid), false, "typing alone chooses nothing");
  await box(3).fill("Nonna’s   spice mix");
  await box(3).press("Enter");
  assert.equal(await box(3).inputValue(), "Nonna’s spice mix");
  await ingredientRow(page, 3).getByLabel("Amount").fill("1");
  await page.getByText("Your own ingredient.").waitFor();
  await stepRow(page, 1).getByLabel("Step 1", { exact: true }).fill("Stir it all together.");
  const size = await noOverflow(page);
  assert.ok(size.scroll <= size.inner, "the editor fits 320 px");
  await page.screenshot({ path: join(evidenceDir, "custom-editor-320.png"), fullPage: true });
  await page.getByRole("button", { name: "Save recipe" }).click();
  await page.getByRole("status").filter({ hasText: "Recipe saved" }).waitFor();

  const [recipe] = personalRecipes(uid);
  assert.deepEqual(
    sql(`select ingredient_id, custom_name, quantity::float8 as quantity, unit::text as unit
         from public.recipe_ingredients where recipe_id = ${lit(recipe.id)} order by position`),
    [
      { ingredient_id: "oats", custom_name: null, quantity: 40, unit: "g" },
      { ingredient_id: null, custom_name: "Dragonfruit Jam", quantity: 30, unit: "g" },
      { ingredient_id: null, custom_name: "Nonna’s spice mix", quantity: 1, unit: "count" },
    ],
  );

  // Editing brings the names back.
  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByRole("heading", { level: 1, name: "Edit recipe" }).waitFor();
  await ready(page);
  assert.equal(await box(2).inputValue(), "Dragonfruit Jam");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.waitForURL(`${base}/recipes/${recipe.id}`);

  // The list and the recipe page count the pantry's own items.
  await open(page, base, "/recipes?meal=all");
  await page.getByRole("link", { name: /^QA Jam Oats Missing 2/ }).waitFor();
  await open(page, base, `/recipes/${recipe.id}`);
  assert.equal(await page.getByRole("checkbox").count(), 2);
  await page.getByText("I have it · 10 g short").waitFor();
  await page.screenshot({ path: join(evidenceDir, "custom-recipe-320.png"), fullPage: true });

  // Shopping lists the shortage by name.
  await page.getByRole("button", { name: "Add missing to list" }).click();
  await page.getByRole("link", { name: "Open grocery list" }).waitFor();
  assert.deepEqual(
    sql(`select custom_name, quantity::float8 as quantity from public.grocery_items
         where user_id = ${lit(uid)} and ingredient_id is null order by custom_name`),
    [
      { custom_name: "Dragonfruit Jam", quantity: 10 },
      { custom_name: "Nonna’s spice mix", quantity: 1 },
    ],
  );
  await open(page, base, "/grocery");
  await page.getByText("Nonna’s spice mix").first().waitFor();

  // Ticking puts the missing amount in the pantry under the same name.
  await open(page, base, `/recipes/${recipe.id}`);
  for (const line of [/Dragonfruit Jam/, /Nonna’s spice mix/]) {
    await page.getByRole("checkbox", { name: line }).click();
    await page.getByRole("status").filter({ hasText: line }).waitFor();
  }
  assert.deepEqual(custom(uid), [
    { custom_name: "Dragonfruit  Jam", quantity: 20, unit: "g" },
    { custom_name: "Dragonfruit Jam", quantity: 10, unit: "g" },
    { custom_name: "Nonna’s spice mix", quantity: 1, unit: "count" },
  ]);

  await page.getByRole("link", { name: "Start cooking" }).click();
  await page.waitForURL(/\/cooking/);
  await ready(page);
  await page.getByRole("button", { name: "Mark step 1 done" }).click();
  assert.deepEqual(
    await page.locator("section", { hasText: "Complete will log this meal" }).locator("li").allInnerTexts(),
    ["Rolled oats: 40 g", "Dragonfruit Jam: 30 g", "Nonna’s spice mix: 1 count"],
  );
  await page.getByRole("button", { name: "Complete", exact: true }).click();
  await page.getByRole("dialog").waitFor();
  assert.equal(mealsOf(uid).length, mealsBefore + 1);
  assert.deepEqual(custom(uid), [], "cooking used up the cook's own items");
  assert.ok(
    sql(`select 1 as paid from public.crumb_activity where user_id = ${lit(uid)} and source = 'meal'`).length,
    "cooking paid Crumbs",
  );

  await open(page, base, "/profile/graveyard");
  await page.getByText("Dragonfruit Jam").first().waitFor();
  await page.close();
  clearPantry(uid);
  sql(`delete from public.recipes where user_id = ${lit(uid)}`);
}
