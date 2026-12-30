// Recipes: pick a meal, then filter in the top drawer, including by pantry
// ingredients with And and Or. Back and the Recipes tab return to the meals.
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { clearPantry, stockPantry } from "../fixtures/data.mjs";
import { lit, sql, sqlMany } from "../lib/stack.mjs";
import { WIDTHS, newContext, noOverflow, open, reachable } from "../lib/ui.mjs";

export const name = "14. Recipes: meals first, dish art, the filter drawer and pantry ingredients";

export async function run(ctx) {
  const cook = ctx.cooks.b;
  clearPantry(cook.id);
  const made = {
    "Banana Pancakes": ["banana", "eggs", "milk"],
    "Spinach Omelette": ["eggs", "spinach"],
    "Milk Bread": ["milk", "oats"],
    "Spinach Curry With A Rather Long Name For A Phone": ["spinach", "coconut-milk", "rice"],
    "Spaghetti With Spinach": ["pasta", "spinach"],
    "Tofu Rice Bowl": ["tofu", "rice"],
    "Mystery Hotpot": ["tofu", "spinach", "eggs"],
  };
  sqlMany(`
    delete from public.recipes where user_id = ${lit(cook.id)};
    ${Object.entries(made).map(([title, foods]) => `
      with made as (insert into public.recipes (user_id, title, source) values (${lit(cook.id)}, ${lit(title)}, 'personal') returning id),
      step as (insert into public.recipe_steps (recipe_id, position, instruction) select id, 1, 'Cook it.' from made)
      insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit)
        select made.id, food.position, food.id, 1, 'count' from made,
          unnest(array[${foods.map(lit).join(", ")}]) with ordinality as food(id, position);`).join("")}`);
  const stock = new Set(["eggs", "spinach", "milk", "banana", "rice", "tofu", "oats", "pasta"]);
  const more = sql("select distinct ingredient_id as id from public.recipe_ingredients where ingredient_id is not null order by 1")
    .map(({ id }) => id).filter((id) => !stock.has(id));
  stockPantry(cook.id, [...stock, ...more].map((ingredient) => ({ ingredient, quantity: 2, unit: "count" })));

  const context = await newContext(ctx.browser, ctx.base, ctx.violations, { width: 390, height: 844 }, {
    deviceScaleFactor: 2,
    storageState: await cook.context.storageState(),
  });
  const page = await context.newPage();
  const shot = (file) => page.screenshot({ path: join(ctx.evidenceDir, file) });
  const picker = page.getByRole("list", { name: "Meals" });
  const rows = page.locator(".recipe-results li");
  const drawer = page.getByRole("dialog", { name: "Filters" });
  const openFilters = () => page.getByRole("button", { name: /^Filters/ }).click();
  const chip = (label) => drawer.getByRole("button", { name: label, exact: true });
  const titles = async () => (await rows.locator("a > span > span:first-child").allTextContents()).sort();

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 844 });
    await open(page, ctx.base, "/recipes");
    await picker.waitFor();
    assert.equal(await picker.getByRole("button").count(), 5);
    for (const button of await picker.getByRole("button").all()) assert.equal(await reachable(button), null);
    await page.evaluate(() => scrollTo(0, 0));
    await shot(`14-meals-${width}.png`);
    await picker.getByRole("button", { name: /^All recipes/ }).click();
    await rows.first().waitFor();
    for (const [what, value] of Object.entries(await noOverflow(page))) assert.ok(value <= width, `${what} at ${width}px`);
    await shot(`14-list-${width}.png`);
    await openFilters();
    await page.waitForTimeout(250); // The drawer slides in.
    const box = await drawer.boundingBox();
    assert.ok(Math.abs(box.y) < 1, "the drawer hangs from the top");
    if (width < 640) assert.ok(box.height >= 400 && box.height <= 450, `drawer is ${box.height}px tall`);
    const wraps = await drawer.evaluate((one) => [...one.querySelectorAll(".filter-chips")]
      .every((row) => row.scrollWidth <= row.clientWidth));
    assert.ok(wraps, `chips wrap at ${width}px`);
    await shot(`14-filters-${width}.png`);
    await page.keyboard.press("Escape");
  }
  await page.setViewportSize({ width: 390, height: 844 });

  // A meal, then Back, Forward and the tab bar.
  await open(page, ctx.base, "/recipes");
  await picker.getByRole("button", { name: /^Breakfast/ }).click();
  await page.getByRole("heading", { level: 1, name: "Breakfast" }).waitFor();
  assert.deepEqual((await titles()).filter((title) => title in made), ["Banana Pancakes", "Spinach Omelette"]);
  await page.goBack();
  await picker.waitFor();
  await page.goForward();
  await page.getByRole("heading", { level: 1, name: "Breakfast" }).waitFor();
  await page.getByRole("link", { name: "Recipes", exact: true }).click();
  await picker.waitFor();
  await picker.getByRole("button", { name: /^Dinner/ }).click();
  await page.getByRole("button", { name: "Back to meals" }).click();
  await picker.waitFor();

  // Ingredients: every one, then any one.
  await picker.getByRole("button", { name: /^All recipes/ }).click();
  await openFilters();
  await chip("My recipes").click();
  if (await chip("Spinach").count() === 0) await drawer.getByRole("button", { name: /^Show all/ }).click();
  await chip("Spinach").click();
  await chip("Eggs").click();
  await drawer.getByRole("button", { name: "Show 2 recipes" }).waitFor();
  await chip("Or").click();
  await drawer.getByRole("button", { name: "Show 5 recipes" }).waitFor();
  await chip("Spinach").scrollIntoViewIfNeeded();
  await shot("14-ingredients.png");
  await chip("And").click();
  await drawer.getByRole("button", { name: "Show 2 recipes" }).click();
  await drawer.waitFor({ state: "hidden" });
  assert.deepEqual(await titles(), ["Mystery Hotpot", "Spinach Omelette"]);
  await shot("14-active.png");

  // It all survives a reload, a recipe and the way back.
  await page.waitForFunction(() => {
    const params = new URLSearchParams(location.search);
    return params.getAll("has").length === 2 && !params.has("match");
  });
  await page.reload();
  await rows.nth(1).waitFor();
  assert.equal(await rows.count(), 2);
  await rows.first().getByRole("link").click();
  await page.getByRole("link", { name: "Back to recipes" }).click();
  await rows.nth(1).waitFor();
  await page.getByRole("button", { name: "Remove filter: Eggs" }).click();
  await page.getByText(/^4 of /).waitFor();
  await page.getByRole("button", { name: "Clear all" }).click();

  // Typing on the meals screen searches everything and keeps every letter.
  await page.getByRole("link", { name: "Recipes", exact: true }).click();
  await picker.waitFor();
  await page.getByRole("searchbox").pressSequentially("mystery hot", { delay: 90 });
  await rows.first().waitFor();
  assert.equal(await page.getByRole("searchbox").inputValue(), "mystery hot");
  assert.deepEqual(await titles(), ["Mystery Hotpot"]);

  await context.close();
  sql(`delete from public.recipes where user_id = ${lit(cook.id)}`);
  clearPantry(cook.id);
}
