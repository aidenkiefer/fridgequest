// The second new recipe of a week wins a random kitchen background, which the
// cook then puts up from the profile inventory.
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { clearPantry, stockPantry } from "../fixtures/data.mjs";
import { lit, sql, sqlMany } from "../lib/stack.mjs";
import { WIDTHS, newContext, noOverflow, open } from "../lib/ui.mjs";

export const name = "15. Quest: two new recipes win a kitchen background";

export async function run(ctx) {
  const cook = ctx.cooks.c;
  clearPantry(cook.id);
  stockPantry(cook.id, [{ ingredient: "banana", quantity: 6, unit: "count" }]);
  sqlMany(`
    delete from public.quest_progress where user_id = ${lit(cook.id)};
    delete from public.recipes where user_id = ${lit(cook.id)};
    with made as (insert into public.recipes (user_id, title, source) values (${lit(cook.id)}, 'Banana Toast', 'personal') returning id),
    step as (insert into public.recipe_steps (recipe_id, position, instruction) select id, 1, 'Cook it.' from made)
    insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit) select id, 1, 'banana', 1, 'count' from made;
    insert into public.quest_progress (user_id, quest_id, period_key, progress, target, reward)
      select ${lit(cook.id)}, 'new-recipes', private.week_key(private.kitchen_today(coalesce(
        (select time_zone from private.reward_calendars where user_id = ${lit(cook.id)}), 'UTC'))), 1, 2, 0;`);
  const [{ id: recipe }] = sql(`select id from public.recipes where user_id = ${lit(cook.id)}`);

  const context = await newContext(ctx.browser, ctx.base, ctx.violations, { width: 390, height: 844 }, {
    deviceScaleFactor: 2,
    storageState: await cook.context.storageState(),
  });
  const page = await context.newPage();
  const shot = (file) => page.screenshot({ path: join(ctx.evidenceDir, file), fullPage: true, style: ".kitchen-nav { position: static }" });

  await open(page, ctx.base, "/");
  const quest = page.getByRole("region", { name: "Quests" }).getByRole("listitem").filter({ hasText: "Try 2 new recipes" });
  await quest.getByText("1 of 2").waitFor();
  await quest.getByText("Random background").waitFor();
  await shot("15-home-before.png");

  await open(page, ctx.base, `/cooking?recipe=${recipe}`);
  await page.getByRole("button", { name: "Mark step 1 done" }).click();
  await page.getByRole("button", { name: "Complete", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  const [won] = sql(`select item.id, item.name from public.quest_progress as quest
    join public.cosmetics as item on item.id = quest.prize where quest.user_id = ${lit(cook.id)} and quest.quest_id = 'new-recipes'`);
  assert.ok(won, "the quest names its prize");
  await dialog.getByRole("button").last().click();
  const saved = page.getByRole("group", { name: "Your saved meal" });
  await saved.getByRole("link", { name: won.name }).waitFor();
  await shot("15-saved.png");

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 844 });
    await open(page, ctx.base, "/");
    await quest.getByRole("link", { name: won.name }).waitFor();
    for (const [what, value] of Object.entries(await noOverflow(page))) assert.ok(value <= width, `${what} at ${width}px`);
    await shot(`15-home-${width}.png`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await quest.getByRole("link", { name: won.name }).click();
  await page.waitForURL("**/profile#inventory");
  const showAll = page.getByRole("button", { name: /^Show all \d+$/ });
  await page.getByRole("region", { name: "Inventory" }).getByRole("button").first().waitFor();
  if (await showAll.count()) await showAll.click();
  await page.getByRole("region", { name: "Inventory" }).getByRole("button", { name: new RegExp(`^${won.name},`) }).click();
  await dialog.getByRole("button", { name: "Use it" }).click();
  await dialog.getByRole("button", { name: "In use" }).waitFor();
  assert.equal(sql(`select kitchen_background as wall from public.profiles where id = ${lit(cook.id)}`)[0].wall, won.id);

  // Every background fills the chef's card with its own picture.
  for (const { id } of sql("select id from public.cosmetics where slot = 'background' order by id")) {
    sql(`update public.profiles set kitchen_background = ${lit(id)} where id = ${lit(cook.id)}`);
    await open(page, ctx.base, "/profile");
    const card = page.locator("header.kitchen-card").first();
    await card.waitFor();
    const missing = await card.evaluate(async (one) => {
      const urls = [...one.querySelectorAll("div")].flatMap((box) => box.style.backgroundImage.match(/\/art\/walls\/[^")]+/) ?? []);
      const answers = await Promise.all(urls.map((url) => fetch(url)));
      return answers.filter(({ ok }) => !ok).length;
    });
    assert.equal(missing, 0, `${id} has a picture`);
    await card.screenshot({ path: join(ctx.evidenceDir, `15-wall-${id}.png`) });
  }
  sqlMany(`
    update public.profiles set kitchen_background = 'cream' where id = ${lit(cook.id)};
    delete from public.quest_progress where user_id = ${lit(cook.id)};
    delete from public.recipes where user_id = ${lit(cook.id)};`);
  clearPantry(cook.id);
  await context.close();
}
