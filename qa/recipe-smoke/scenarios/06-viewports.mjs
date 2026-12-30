// Key steps at 320, 390, 820 and 1180 px: no horizontal overflow, controls
// reachable (on screen and not covered), and the ingredient search works from
// the keyboard alone.
import { strict as assert } from "node:assert";
import { STARTER, clearPantry, personalRecipes, recipeBody, stockPantry } from "../fixtures/data.mjs";
import { lit, sql } from "../lib/stack.mjs";
import { WIDTHS, noOverflow, open, reachable, recipeOptions } from "../lib/ui.mjs";

export const name = "6. 320/390/820/1180 px: no overflow, controls reachable, keyboard ingredient entry";

async function check(page, width, where, controls) {
  const { scroll, inner, body } = await noOverflow(page);
  assert.ok(scroll <= inner && body <= inner, `${where} at ${width}px overflows: document ${scroll}, body ${body}, window ${inner}`);
  for (const [label, locator] of controls) {
    assert.equal(await locator.count() > 0, true, `${where} at ${width}px: ${label} is missing`);
    const problem = await reachable(locator.first());
    assert.equal(problem, null, `${where} at ${width}px: ${label} ${problem}`);
  }
}

export async function run({ cooks, base, evidenceDir }) {
  const { id: uid, context } = cooks.a;
  sql(`delete from public.recipes where user_id = ${lit(uid)}`);
  clearPantry(uid);
  stockPantry(uid, [
    { ingredient: "oats", quantity: 80, unit: "g" },
    { ingredient: "milk", quantity: 100, unit: "ml" },
    { ingredient: "banana", quantity: 2, unit: "count" },
  ]);
  const page = await context.newPage();

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });

    await open(page, base, "/recipes?meal=all");
    await page.getByRole("searchbox").waitFor();
    await check(page, width, "recipe list", [
      ["search box", page.getByRole("searchbox")],
      ["sort", page.getByLabel("Sort")],
      ["a starter recipe link", page.getByRole("link", { name: new RegExp(STARTER.title) })],
    ]);

    await open(page, base, `/recipes/${STARTER.id}`);
    await page.getByRole("heading", { level: 1, name: STARTER.title }).waitFor();
    await check(page, width, "starter page", [
      ["milk tick", page.getByRole("checkbox", { name: /Milk/ })],
      ["Back to recipes", page.getByRole("link", { name: "Back to recipes" })],
    ]);
    await recipeOptions(page);
    await check(page, width, "starter options", [
      ["Make my own version", page.getByRole("link", { name: "Make my own version" })],
      ["Save to My Recipes", page.getByRole("button", { name: "Save to My Recipes" })],
    ]);

    await open(page, base, `/recipes/new?from=${STARTER.id}`);
    await page.getByRole("heading", { level: 1, name: "My version" }).waitFor();
    await check(page, width, "editor", [
      ["recipe name", page.getByLabel("Recipe name")],
      ["ingredient 1", page.getByRole("combobox", { name: "Ingredient 1", exact: true })],
      ["amount", page.getByLabel("Amount").first()],
      ["unit", page.getByLabel("Unit").first()],
      ["add ingredient", page.getByRole("button", { name: "+ Add ingredient" })],
      ["timer", page.getByLabel("Timer in minutes (optional)").first()],
      ["save", page.getByRole("button", { name: "Save my version" })],
    ]);

    await page.screenshot({ path: `${evidenceDir}/editor-${width}.png`, fullPage: true });

    await open(page, base, `/cooking?recipe=${STARTER.id}`);
    await page.getByRole("heading", { name: "Step 1 of 3" }).waitFor();
    await check(page, width, "cooking, step 1", [
      ["mark done", page.getByRole("button", { name: "Mark step 1 done" })],
      ["next", page.getByRole("button", { name: "Next step" })],
    ]);
    await page.getByRole("button", { name: "Next step" }).click();
    await page.getByRole("heading", { name: "Step 2 of 3" }).waitFor();
    await check(page, width, "cooking, timer step", [
      ["timer", page.getByRole("timer")],
      ["start timer", page.getByRole("button", { name: "Start", exact: true })],
      ["mark done", page.getByRole("button", { name: "Mark step 2 done" })],
    ]);

    // Keyboard only: type to search, arrow to an option, Enter to choose, Tab through.
    sql(`delete from public.recipes where user_id = ${lit(uid)}`);
    await open(page, base, "/recipes/new");
    await page.getByRole("heading", { level: 1, name: "New recipe" }).waitFor();
    const title = `QA Keyboard Soup ${width}`;
    await page.getByLabel("Recipe name").focus();
    await page.keyboard.type(title);
    await page.keyboard.press("Tab");
    const first = page.getByRole("combobox", { name: "Ingredient 1", exact: true });
    assert.equal(await first.evaluate((el) => el === document.activeElement), true, "Tab from the name lands on ingredient 1");
    await page.keyboard.type("rolled");
    await page.getByRole("option", { name: "Rolled oats", exact: true }).waitFor();
    await page.keyboard.press("Enter");
    assert.equal(await first.inputValue(), "Rolled oats");
    await page.keyboard.press("Tab");
    await page.keyboard.type("1/2");
    await page.keyboard.press("Tab");
    await page.keyboard.type("Cups");
    assert.equal(await page.getByLabel("Unit").first().inputValue(), "cup");
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(() => document.activeElement.textContent), "+ Add ingredient");
    await page.keyboard.press("Enter");
    const second = page.getByRole("combobox", { name: "Ingredient 2", exact: true });
    assert.equal(await second.evaluate((el) => el === document.activeElement), true, "a new row takes focus");
    await page.keyboard.type("oil");
    const list = page.locator('[role="listbox"]:not([hidden])');
    await list.getByRole("option").first().waitFor();
    const choices = await list.getByRole("option").allInnerTexts();
    assert.ok(choices.length >= 1);
    if (choices.length > 1) await page.keyboard.press("ArrowDown");
    const wanted = choices[choices.length > 1 ? 1 : 0];
    assert.equal(await list.locator('[role="option"][aria-selected="true"]').innerText(), wanted);
    await page.keyboard.press("Enter");
    assert.equal(await second.inputValue(), wanted);
    await check(page, width, "editor with two rows", [["ingredient 2", second]]);
    await page.keyboard.press("Tab");
    await page.keyboard.type("2");
    await page.keyboard.press("Tab"); // unit stays at its default
    // Step text and timer, then submit from the keyboard.
    await page.getByLabel("Step 1", { exact: true }).focus();
    await page.keyboard.type("Simmer.");
    await page.keyboard.press("Tab");
    await page.keyboard.type("3");
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      if ((await page.evaluate(() => document.activeElement.textContent)) === "Save recipe") break;
    }
    assert.equal(await page.evaluate(() => document.activeElement.textContent), "Save recipe");
    await page.keyboard.press("Enter");
    await page.getByRole("status").filter({ hasText: "Recipe saved" }).waitFor();
    const [saved] = personalRecipes(uid);
    assert.equal(personalRecipes(uid).length, 1);
    assert.equal(saved.title, title);
    const body = recipeBody(saved.id);
    assert.deepEqual(body.ingredients[0], { ingredient_id: "oats", quantity: 45, unit: "g" }, "1/2 cup of oats is 45 g");
    assert.equal(body.ingredients[1].quantity, 2);
    assert.deepEqual(body.steps, [{ instruction: "Simmer.", timer_seconds: 180 }]);
    await check(page, width, "recipe library", [["new recipe link", page.getByRole("link", { name: "+ New recipe" })]]);
  }
  await page.close();
  sql(`delete from public.recipes where user_id = ${lit(uid)}`);
  clearPantry(uid);
}
