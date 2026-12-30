// Ticking an ingredient the cook lacks adds exactly the missing amount to the
// pantry, and unticking takes back only that lot, never earlier stock.
import { strict as assert } from "node:assert";
import { STARTER, clearPantry, pantryLots, pantryTotals, stockPantry } from "../fixtures/data.mjs";
import { open } from "../lib/ui.mjs";

export const name = "1. Tick a missing ingredient: pantry row added, untick restores earlier stock";

const box = (page, ingredient) => page.getByRole("checkbox", { name: new RegExp(ingredient) });
const lines = (page) =>
  page.locator("section").filter({ has: page.getByRole("heading", { name: "Ingredients" }) }).locator("ul").first().locator("> li");
const lotsOf = (uid, ingredient) => pantryLots(uid).filter((lot) => lot.ingredient_id === ingredient);

export async function run({ cooks, base }) {
  const { id: uid, context } = cooks.a;
  clearPantry(uid);
  // Oats are fully covered. Milk is partly covered. Bananas are missing.
  stockPantry(uid, [
    { ingredient: "oats", quantity: 80, unit: "g" },
    { ingredient: "milk", quantity: 100, unit: "ml" },
  ]);
  const before = pantryLots(uid);
  const [milkLot] = lotsOf(uid, "milk");
  assert.equal(before.length, 2);

  const page = await context.newPage();
  await open(page, base, `/recipes/${STARTER.id}`);
  await page.getByRole("heading", { level: 1, name: STARTER.title }).waitFor();

  // What the page promises before anything is ticked.
  assert.equal(await page.getByRole("checkbox").count(), 2, "milk and banana are ticks; oats are covered");
  const rowText = (ingredient) => lines(page).filter({ has: box(page, ingredient) }).innerText();
  assert.match(await rowText("Milk"), /I have it · 150 ml short/);
  assert.match(await rowText("Milk"), /250 ml/);
  assert.match(await rowText("Banana"), /I have it/);
  assert.match(await rowText("Banana"), /2 count/);
  assert.match(await lines(page).filter({ hasText: "Rolled oats" }).innerText(), /in your pantry[\s\S]*80 g/);
  assert.equal(await page.getByRole("link", { name: "Start cooking" }).count(), 0);

  // Tick the banana: a new 2-count lot appears in the database.
  await box(page, "Banana").click();
  await page.getByRole("status").filter({ hasText: "Added 2 count Banana to your pantry" }).waitFor();
  await page.getByText("Added to your pantry").waitFor();
  assert.deepEqual(pantryTotals(uid), { "milk:ml": 100, "oats:g": 80, "banana:count": 2 });
  const [banana] = lotsOf(uid, "banana");
  assert.deepEqual([banana.quantity, banana.unit], [2, "count"]);

  // Untick: the banana lot is gone and nothing else moved.
  await box(page, "Banana").click();
  await page.getByRole("status").filter({ hasText: "Took Banana back out of your pantry" }).waitFor();
  assert.deepEqual(pantryLots(uid), before, "untick leaves the pantry exactly as it was");

  // Milk is the partial case: tick adds the 150 ml still missing as a second lot.
  await box(page, "Milk").click();
  await page.getByRole("status").filter({ hasText: "Added 150 ml Milk to your pantry" }).waitFor();
  assert.deepEqual(
    lotsOf(uid, "milk").map((lot) => lot.quantity),
    [100, 150],
  );
  assert.equal(pantryTotals(uid)["milk:ml"], 250);

  // Untick: only the lot the tick added goes. The earlier 100 ml keeps its id.
  await box(page, "Milk").click();
  await page.getByRole("status").filter({ hasText: "Took Milk back out of your pantry" }).waitFor();
  const afterUntick = lotsOf(uid, "milk");
  assert.deepEqual(afterUntick, [milkLot], "the original 100 ml lot is untouched");
  assert.deepEqual(pantryLots(uid), before);
  assert.equal(await box(page, "Milk").isChecked(), false);

  // Tick both, reload: the pantry now covers everything, so cooking opens up.
  await box(page, "Milk").click();
  await page.getByText("Added 150 ml Milk").waitFor();
  await box(page, "Banana").click();
  await page.getByText("Added 2 count Banana").waitFor();
  assert.deepEqual(pantryTotals(uid), { "milk:ml": 250, "oats:g": 80, "banana:count": 2 });
  await page.reload();
  await page.getByRole("heading", { level: 1, name: STARTER.title }).waitFor();
  assert.equal(await page.getByRole("checkbox").count(), 0, "after a reload every line is covered by the pantry");
  assert.equal((await page.getByText(", in your pantry").count()), 3);
  await page.getByRole("link", { name: "Start cooking" }).waitFor();
  assert.deepEqual(pantryTotals(uid), { "milk:ml": 250, "oats:g": 80, "banana:count": 2 });
  await page.close();
  clearPantry(uid);
}
