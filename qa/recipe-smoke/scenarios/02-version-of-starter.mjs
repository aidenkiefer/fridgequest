// "Make my own version" of a starter: leaving the editor saves nothing; saving
// makes one personal recipe that keeps the starter's credit and leaves it alone.
import { strict as assert } from "node:assert";
import { STARTER, personalRecipes, recipeBody } from "../fixtures/data.mjs";
import { lit, sql } from "../lib/stack.mjs";
import { open, ready, recipeOptions } from "../lib/ui.mjs";

export const name = "2. Make my own version of a starter: nothing saved on leave, one credited copy on save";

const starterRow = () =>
  sql(`select id, user_id, title, source::text as source, source_id, source_url, attribution, image_url, cloned_from
       from public.recipes where id = ${lit(STARTER.id)}`);

export async function run({ cooks, base }) {
  const { id: uid, context } = cooks.a;
  sql(`delete from public.recipes where user_id = ${lit(uid)}`);
  const starterBefore = starterRow();
  const bodyBefore = recipeBody(STARTER.id);
  assert.equal(starterBefore.length, 1);
  assert.equal(bodyBefore.ingredients.length, 3);

  const page = await context.newPage();
  await open(page, base, `/recipes/${STARTER.id}`);
  assert.match(await page.locator("article").innerText(), new RegExp(STARTER.attribution));
  await recipeOptions(page);
  await page.getByRole("link", { name: "Make my own version" }).click();
  await page.getByRole("heading", { level: 1, name: "My version" }).waitFor();
  await ready(page);

  // The editor starts filled in from the starter.
  assert.equal(await page.getByLabel("Recipe name").inputValue(), `${STARTER.title} (my version)`);
  const amounts = await page.getByLabel("Amount").evaluateAll((els) => els.map((el) => el.value));
  const units = await page.getByLabel("Unit").evaluateAll((els) => els.map((el) => el.value));
  assert.deepEqual(amounts, ["80", "250", "2"]);
  assert.deepEqual(units, ["g", "ml", "count"]);
  assert.deepEqual(
    await page.getByLabel("Timer in minutes (optional)").evaluateAll((els) => els.map((el) => el.value)),
    ["", "2", ""],
  );
  assert.equal(await page.getByRole("button", { name: "Save my version" }).count(), 1);

  // Edit, then leave without saving: no recipe row appears, not even after a reload.
  await page.getByLabel("Recipe name").fill("Never saved");
  assert.deepEqual(personalRecipes(uid), [], "nothing is written while the editor is open");
  await page.getByRole("link", { name: "Back to recipes" }).click();
  await page.waitForURL("**/recipes");
  await ready(page);
  assert.deepEqual(personalRecipes(uid), [], "leaving the editor saves nothing");
  await open(page, base, `/recipes/new?from=${STARTER.id}`);
  await page.getByRole("heading", { level: 1, name: "My version" }).waitFor();
  assert.equal(await page.getByLabel("Recipe name").inputValue(), `${STARTER.title} (my version)`, "a fresh editor, not the abandoned draft");
  assert.deepEqual(personalRecipes(uid), []);

  // Save it under a new name.
  await page.getByLabel("Recipe name").fill("QA Porridge Mine");
  await page.getByRole("button", { name: "Save my version" }).click();
  await page.waitForURL(/\/recipes\/[0-9a-f-]{36}$/);
  await page.getByRole("heading", { level: 1, name: "QA Porridge Mine" }).waitFor();

  const mine = personalRecipes(uid);
  assert.equal(mine.length, 1, "exactly one personal recipe");
  const [copy] = mine;
  assert.equal(copy.title, "QA Porridge Mine");
  assert.equal(copy.source, "personal");
  assert.equal(copy.attribution, STARTER.attribution, "the starter's credit is kept");
  assert.equal(copy.source_url, STARTER.sourceUrl);
  assert.notEqual(copy.id, STARTER.id);
  assert.deepEqual(recipeBody(copy.id), bodyBefore, "ingredients and steps carry over exactly");
  assert.equal(page.url().endsWith(copy.id), true);

  // The starter itself is unchanged.
  assert.deepEqual(starterRow(), starterBefore);
  assert.deepEqual(recipeBody(STARTER.id), bodyBefore);

  // After a reload the page still says whose recipe it is and who gets credit.
  await page.reload();
  await page.getByRole("heading", { level: 1, name: "QA Porridge Mine" }).waitFor();
  const text = await page.locator("article").innerText();
  assert.match(text, /Your recipe/);
  assert.match(text, new RegExp(STARTER.attribution));
  await recipeOptions(page);
  assert.equal(await page.getByRole("link", { name: "Edit recipe" }).count(), 1);
  assert.equal(personalRecipes(uid).length, 1);
  await page.close();
}
