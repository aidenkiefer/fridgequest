// A recipe typed with fractions, cups, spoons, ounces, pounds and minutes: the
// stored canonical amounts, the reopened editor, pantry matching and the
// cooking timer all say the same thing.
import { strict as assert } from "node:assert";
import { clearPantry, personalRecipes, recipeBody, stockPantry } from "../fixtures/data.mjs";
import { lit, sql } from "../lib/stack.mjs";
import { fillIngredient, ingredientRow, open, ready, stepRow } from "../lib/ui.mjs";

export const name = "3. Fractions, cups, spoons, oz, lb and minutes: stored, reopened, matched and timed alike";

// What is typed, and what must be stored. Cups of rice, flour and salt use the
// catalog's grams-per-cup table; oil has none, so it stays in milliliters.
export const STEW = {
  title: "QA Fraction Stew",
  rows: [
    { query: "white rice", label: "White rice (dry)", amount: "1 1/2", unit: "cup", stored: { ingredient_id: "rice", quantity: 277.5, unit: "g" } },
    { query: "cooking oil", label: "Cooking oil", amount: "2", unit: "tbsp", stored: { ingredient_id: "oil", quantity: 30, unit: "ml" } },
    { query: "butter", label: "Butter", amount: "4", unit: "oz", stored: { ingredient_id: "butter", quantity: 113.4, unit: "g" } },
    { query: "chicken", label: "Boneless chicken breast", amount: "1", unit: "lb", stored: { ingredient_id: "chicken", quantity: 453.59, unit: "g" } },
    { query: "salt", label: "Salt", amount: "1/2", unit: "tsp", stored: { ingredient_id: "salt", quantity: 3, unit: "g" } },
    { query: "onion", label: "Onion", amount: "2", unit: "count", stored: { ingredient_id: "onion", quantity: 2, unit: "count" } },
    { query: "flour", label: "All-purpose flour", amount: "¾", unit: "cup", stored: { ingredient_id: "flour", quantity: 90, unit: "g" } },
  ],
  steps: [
    { text: "Boil the rice.", minutes: "1.5", seconds: 90, clock: "01:30" },
    { text: "Rest it, covered.", minutes: "10", seconds: 600, clock: "10:00" },
    { text: "Serve warm.", minutes: "", seconds: null, clock: null },
  ],
};

export async function run({ cooks, base, known }) {
  const { id: uid, context } = cooks.a;
  sql(`delete from public.recipes where user_id = ${lit(uid)}`);
  clearPantry(uid);

  const page = await context.newPage();
  await open(page, base, "/recipes/new");
  await page.getByRole("heading", { level: 1, name: "New recipe" }).waitFor();
  await page.getByLabel("Recipe name").fill(STEW.title);

  for (const [index, row] of STEW.rows.entries()) {
    if (index > 0) await page.getByRole("button", { name: "+ Add ingredient" }).click();
    await fillIngredient(page, index + 1, row);
  }
  // The editor tells the cook what it will save, before saving.
  await page.getByText("Saves as 277.5 g.").waitFor();
  await page.getByText("Saves as 113.4 g.").waitFor();
  await page.getByText("Saves as 453.59 g.").waitFor();
  await page.getByText("Saves as 30 ml.").waitFor();
  assert.equal(await page.getByText("Saves as 3 g.").count(), 1);
  assert.equal(await page.getByText("Saves as 90 g.").count(), 1);

  for (const [index, step] of STEW.steps.entries()) {
    if (index > 0) await page.getByRole("button", { name: "+ Add step" }).click();
    const row = stepRow(page, index + 1);
    await row.getByLabel(`Step ${index + 1}`, { exact: true }).fill(step.text);
    if (step.minutes) await row.getByLabel("Timer in minutes (optional)").fill(step.minutes);
  }
  await page.getByRole("button", { name: "Save recipe" }).click();
  await page.getByRole("status").filter({ hasText: "Recipe saved" }).waitFor();

  // Stored canonical amounts and timers.
  const [recipe] = personalRecipes(uid);
  assert.equal(personalRecipes(uid).length, 1);
  assert.equal(recipe.title, STEW.title);
  const body = recipeBody(recipe.id);
  assert.deepEqual(body.ingredients, STEW.rows.map((row) => row.stored));
  assert.deepEqual(
    body.steps,
    STEW.steps.map((step) => ({ instruction: step.text, timer_seconds: step.seconds })),
  );

  // Reopen the editor from the library: it shows the stored values.
  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByRole("heading", { level: 1, name: "Edit recipe" }).waitFor();
  await ready(page);
  assert.equal(await page.getByLabel("Recipe name").inputValue(), STEW.title);
  for (const [index, row] of STEW.rows.entries()) {
    const fields = ingredientRow(page, index + 1);
    assert.equal(await page.getByRole("combobox", { name: `Ingredient ${index + 1}`, exact: true }).inputValue(), row.label);
    assert.equal(await fields.getByLabel("Amount").inputValue(), String(row.stored.quantity), `amount in row ${index + 1}`);
    assert.equal(await fields.getByLabel("Unit").inputValue(), row.stored.unit, `unit in row ${index + 1}`);
  }
  for (const [index, step] of STEW.steps.entries()) {
    assert.equal(await stepRow(page, index + 1).getByLabel("Timer in minutes (optional)").inputValue(), step.seconds ? String(step.seconds / 60) : "");
  }

  // Pantry matching uses exactly the stored amounts.
  stockPantry(uid, STEW.rows.map(({ stored }) => ({ ingredient: stored.ingredient_id, quantity: stored.quantity, unit: stored.unit })));
  await open(page, base, `/recipes/${recipe.id}`);
  await page.getByRole("heading", { level: 1, name: STEW.title }).waitFor();
  assert.equal(await page.getByRole("checkbox").count(), 0, "stocked exactly: nothing is missing");
  await page.getByRole("link", { name: "Start cooking" }).waitFor();

  // One hundredth of a gram short of chicken is noticed.
  sql(`update public.pantry_items set quantity = 453.58 where user_id = ${lit(uid)} and ingredient_id = 'chicken'`);
  await page.reload();
  await page.getByRole("heading", { level: 1, name: STEW.title }).waitFor();
  assert.equal(await page.getByRole("link", { name: "Start cooking" }).count(), 0);
  const short = page.getByRole("checkbox", { name: /Boneless chicken breast/ });
  assert.equal(await page.getByRole("checkbox").count(), 1);
  const shortRow = await page.locator("li", { has: short }).innerText();
  assert.match(shortRow, /453\.59 g/);
  const shortBy = Number(/I have it · ([\d.]+) g short/.exec(shortRow)?.[1]);
  assert.ok(Math.abs(shortBy - 0.01) < 1e-9, `short by about 0.01 g, saw ${shortBy}`);
  // Reported product bug: the label shows floating-point noise instead of 0.01.
  await known.check(
    "short-label-float-noise",
    "A 0.01 g shortfall is labelled with float noise (src/lib/recipes/matching.ts, Recipe lane)",
    () => assert.match(shortRow, /I have it · 0\.01 g short$/m),
  );
  sql(`update public.pantry_items set quantity = 453.59 where user_id = ${lit(uid)} and ingredient_id = 'chicken'`);

  // The cooking timer shows the same minutes the cook typed.
  await open(page, base, `/cooking?recipe=${recipe.id}`);
  await page.getByRole("heading", { level: 1, name: STEW.title }).waitFor();
  for (const [index, step] of STEW.steps.entries()) {
    await page.getByRole("heading", { name: `Step ${index + 1} of 3` }).waitFor();
    assert.equal(await page.getByText(step.text).count(), 1);
    if (step.clock) assert.equal((await page.getByRole("timer").innerText()).trim(), step.clock, `timer on step ${index + 1}`);
    else assert.equal(await page.getByRole("timer").count(), 0, "no timer on a step without minutes");
    if (index === 0) {
      await page.getByRole("button", { name: "Start" }).click();
      await page.waitForFunction(() => /^01:(2\d|30)$/.test(document.querySelector('[role="timer"]').textContent.trim()) && document.querySelector('[role="timer"]').textContent.trim() !== "01:30");
    }
    if (index < STEW.steps.length - 1) await page.getByRole("button", { name: "Next step" }).click();
  }
  await page.close();
  clearPantry(uid);
}
