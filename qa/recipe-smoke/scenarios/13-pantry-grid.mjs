// Pantry: a full kitchen as a grid, borders by time left, search, filters, and
// an item's details with its edit, eat and remove steps.
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { clearPantry, pantryLots, stockPantry } from "../fixtures/data.mjs";
import { lit, sql } from "../lib/stack.mjs";
import { WIDTHS, newContext, noOverflow, open, reachable } from "../lib/ui.mjs";

export const name = "13. Pantry: item grid, borders by time left, search, filters and details";

const zone = "America/New_York";
const day = (offset) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(new Date(Date.now() + offset * 86_400_000));

export async function run(ctx) {
  const cook = ctx.cooks.b;
  clearPantry(cook.id);
  const known = sql("select id from public.ingredients order by id").map(({ id }) => id);
  const dated = { tofu: -2, milk: 0, banana: 1, spinach: 3, tomato: 5, carrot: 7, oats: 30, egg: 12 };
  const plain = known.filter((id) => !(id in dated)).filter((_, i) => i % 6 === 0).slice(0, 27);
  stockPantry(cook.id, [
    ...Object.entries(dated).filter(([id]) => known.includes(id)).map(([ingredient, days]) =>
      ({ ingredient, quantity: 2, unit: "count", expires: day(days) })),
    ...plain.map((ingredient, i) => ({ ingredient, quantity: 1, unit: "count", expires: i % 3 ? day(4 + i) : null })),
  ]);
  sql(`insert into public.pantry_items (user_id, custom_name, quantity, unit, expires_on, pantry_kind, recipe_usage)
    values (${lit(cook.id)}, 'Grandma''s extraordinarily long vegetable curry', 3, 'count', ${lit(day(2))}, 'leftover', 'excluded')`);
  const total = pantryLots(cook.id).length;

  const context = await newContext(ctx.browser, ctx.base, ctx.violations, { width: 390, height: 844 }, {
    timezoneId: zone,
    deviceScaleFactor: 2,
    storageState: await cook.context.storageState(),
  });
  const page = await context.newPage();
  const tiles = page.locator("button[data-item]");
  const chips = page.getByRole("group", { name: "Filter by time left" });
  const shot = (file, fullPage = true) =>
    page.screenshot({ path: join(ctx.evidenceDir, file), fullPage, style: ".kitchen-nav { position: static }" });

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 844 });
    await open(page, ctx.base, "/pantry");
    await chips.waitFor();
    assert.equal(await tiles.count(), total);
    const { scroll, inner, body } = await noOverflow(page);
    assert.ok(scroll <= inner && body <= inner, `pantry overflows at ${width}px`);
    const boxes = await tiles.evaluateAll((all) => all.map((one) => {
      const { top, width: wide } = one.getBoundingClientRect();
      return { top, wide, fits: one.scrollWidth <= one.clientWidth };
    }));
    const columns = boxes.filter(({ top }) => top === boxes[0].top).length;
    assert.ok(columns >= (width < 390 ? 3 : 4), `${columns} columns at ${width}px`);
    assert.ok(boxes.every(({ wide, fits }) => wide >= 44 && fits), `tiles fit at ${width}px`);
    assert.equal(await reachable(tiles.first()), null);
    await shot(`13-pantry-${width}.png`);
  }
  await page.setViewportSize({ width: 390, height: 844 });

  // Soonest first, and every step has its own border.
  assert.match(await tiles.first().getAttribute("aria-label"), /tofu, expired 2 days ago/i);
  assert.match(await tiles.nth(1).getAttribute("aria-label"), /milk, expires today/i);
  const borders = await page.locator("button[data-item] [data-shelf]").evaluateAll((all) =>
    all.map((one) => [one.dataset.shelf, getComputedStyle(one).borderTopColor]));
  const byShelf = new Map(borders);
  assert.equal(byShelf.size, 6);
  assert.equal(new Set(byShelf.values()).size, 6);

  // Time left, twice over, then search inside it.
  await chips.getByRole("button", { name: /^Today/ }).click();
  assert.equal(await tiles.count(), 1);
  await chips.getByRole("button", { name: /^1–3 days/ }).click();
  assert.equal(await tiles.count(), 4);
  await page.getByRole("searchbox", { name: "Search your pantry" }).fill("ban");
  assert.equal(await tiles.count(), 1);
  await page.getByRole("searchbox", { name: "Search your pantry" }).fill("zzz");
  await page.getByRole("button", { name: "Show all items" }).click();
  assert.equal(await tiles.count(), total);

  await page.getByRole("combobox", { name: "Sort by" }).selectOption("category");
  await page.getByRole("heading", { name: "Produce", exact: true }).waitFor();
  await shot("13-category.png");
  await page.getByRole("combobox", { name: "Sort by" }).selectOption("expiry");

  await page.getByRole("button", { name: "Filters", exact: true }).click();
  const filters = page.getByRole("dialog", { name: "Pantry filters" });
  await filters.getByRole("group", { name: "Type" }).getByRole("button", { name: "Leftover" }).click();
  await filters.getByText(`Showing 1 of ${total}`).waitFor();
  await shot("13-filters.png", false);
  await filters.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Filters · 1" }).waitFor();

  // Leftovers can be eaten from their details.
  await tiles.first().click();
  const details = page.getByRole("dialog", { name: /long vegetable curry/ });
  await details.getByText("2 days left").waitFor();
  await shot("13-leftover.png", false);
  await details.getByRole("button", { name: "Log as eaten" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Back" }).click();
  await details.getByRole("button", { name: "Close" }).click();
  await page.waitForFunction(() => document.activeElement?.hasAttribute("data-item"));
  await page.getByRole("button", { name: "Filters · 1" }).click();
  await filters.getByRole("button", { name: "Clear filters" }).click();
  await page.keyboard.press("Escape");

  // Details, then an edit, then backing out of a removal, then a removal.
  const milk = page.locator('button[aria-label^="Milk"], button[aria-label^="milk"]').first();
  await milk.click();
  const about = page.getByRole("dialog", { name: /milk/i });
  await about.getByText("Expires today").waitFor();
  await about.getByRole("link", { name: "Find recipes" }).waitFor();
  await shot("13-details.png", false);
  await about.getByRole("button", { name: "Edit item" }).click();
  const editor = page.getByRole("dialog");
  await editor.getByLabel("Quantity").fill("5");
  await editor.getByRole("button", { name: /^Save/ }).click();
  await editor.waitFor({ state: "detached" });
  assert.equal(pantryLots(cook.id).filter(({ ingredient_id, quantity }) => ingredient_id === "milk" && Number(quantity) === 5).length, 1);
  await milk.click();
  await about.getByText("5", { exact: true }).waitFor();
  await about.getByRole("button", { name: "Remove item" }).click();
  await page.getByRole("dialog").getByRole("button", { name: /keep|back|cancel/i }).click();
  await about.getByRole("button", { name: "Remove item" }).click();
  await page.getByRole("dialog").getByRole("button", { name: /remove/i }).click();
  await page.getByRole("dialog").waitFor({ state: "detached" });
  await page.waitForFunction((count) => document.querySelectorAll("button[data-item]").length === count, total - 1);
  await page.waitForFunction(() => document.activeElement?.textContent.includes("Add item"));

  await context.close();
  clearPantry(cook.id);
}
