// Home: quests, shortcut badges, food to use soon and recipes the pantry covers.
// A cook's first visit must save the browser's time zone, never a guess.
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { STARTER, clearPantry, stockPantry } from "../fixtures/data.mjs";
import { lit, sql, sqlMany } from "../lib/stack.mjs";
import { WIDTHS, newContext, noOverflow, open, reachable } from "../lib/ui.mjs";

export const name = "12. Home: quests, shortcuts, food to use soon and recipes that are ready";

const zone = "Pacific/Auckland";
const day = (offset) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(new Date(Date.now() + offset * 86_400_000));

export async function run(ctx) {
  const cook = ctx.cooks.b;
  // The sticky tab bar would cover the middle of a full-page picture.
  const shot = (page, file) =>
    page.screenshot({ path: join(ctx.evidenceDir, file), fullPage: true, style: ".kitchen-nav { position: static }" });
  const section = (page, title) => page.getByRole("region", { name: title });

  // Signed out: the quests are there to read, with a way in.
  const visitor = await (await newContext(ctx.browser, ctx.base, ctx.violations)).newPage();
  await open(visitor, ctx.base, "/");
  await section(visitor, "Quests").getByRole("link", { name: "Sign in to start" }).waitFor();
  assert.equal(await section(visitor, "Quests").getByRole("listitem").count(), 5);
  await section(visitor, "Quests").getByText("Random background").waitFor();
  assert.equal(await section(visitor, "Ready to cook").count(), 0);
  await shot(visitor, "12-signed-out.png");
  await visitor.context().close();

  // A first visit from another time zone, with an empty kitchen.
  clearPantry(cook.id);
  sqlMany(`
    delete from public.quest_progress where user_id = ${lit(cook.id)};
    delete from private.reward_calendars where user_id = ${lit(cook.id)};
    delete from public.recipes where user_id = ${lit(cook.id)};
    delete from public.grocery_lists where user_id = ${lit(cook.id)};
    delete from private.cosmetic_gifts;`);
  const context = await newContext(ctx.browser, ctx.base, ctx.violations, { width: 390, height: 844 }, {
    timezoneId: zone,
    deviceScaleFactor: 2,
    storageState: await cook.context.storageState(),
  });
  const page = await context.newPage();
  await open(page, ctx.base, "/");
  const quests = section(page, "Quests");
  await quests.getByRole("button", { name: /crumbs, view recent activity$/ }).waitFor();
  assert.equal(sql(`select time_zone from private.reward_calendars where user_id = ${lit(cook.id)}`)[0].time_zone, zone);
  await quests.getByText("0 of 3").waitFor();
  await section(page, "Ready to cook").getByRole("link", { name: "Add food" }).waitFor();
  assert.equal(await section(page, "Use soon").count(), 0);
  await shot(page, "12-empty.png");

  // A stocked kitchen: one item due today, more soon, one later and one expired.
  stockPantry(cook.id, [
    { ingredient: "milk", quantity: 900, unit: "ml", expires: day(0) },
    { ingredient: "banana", quantity: 6, unit: "count", expires: day(1) },
    { ingredient: "spinach", quantity: 200, unit: "g", expires: day(3) },
    { ingredient: "oats", quantity: 900, unit: "g", expires: day(4) },
    { ingredient: "tofu", quantity: 300, unit: "g", expires: day(-1) },
  ]);
  const extra = ["Banana Pancakes", "Spinach Omelette", "Milk Rice Pudding With A Rather Long Name"];
  const lines = [["banana", 2, "count"], ["spinach", 50, "g"], ["oats", 90, "g"]];
  sqlMany(`
    insert into public.pantry_items (user_id, custom_name, quantity, unit, expires_on, pantry_kind, recipe_usage)
      values (${lit(cook.id)}, 'Vegetable curry', 1, 'count', ${lit(day(2))}, 'leftover', 'excluded');
    ${extra.map((title, i) => `
      with made as (insert into public.recipes (user_id, title, source) values (${lit(cook.id)}, ${lit(title)}, 'personal') returning id),
      step as (insert into public.recipe_steps (recipe_id, position, instruction) select id, 1, 'Cook it.' from made)
      insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit)
        select id, 1, ${lit(lines[i][0])}, ${lines[i][1]}, ${lit(lines[i][2])} from made;`).join("")}
    insert into public.quest_progress (user_id, quest_id, period_key, progress, target, reward, completed_at) values
      (${lit(cook.id)}, 'cook-meal', ${lit(day(0))}, 1, 1, 8, now()),
      (${lit(cook.id)}, 'cook-three', private.week_key(${lit(day(0))}::date), 1, 3, 16, null);
    with list as (insert into public.grocery_lists (user_id) values (${lit(cook.id)}) returning id)
      insert into public.grocery_items (list_id, user_id, ingredient_id, quantity, unit)
      select id, ${lit(cook.id)}, food, 1, 'count' from list, unnest(array['banana', 'tofu']) as food;`);
  await open(page, ctx.base, "/");
  const shortcuts = page.getByRole("navigation", { name: "Kitchen shortcuts" });
  await shortcuts.getByRole("link", { name: "Grocery list 2 to buy" }).waitFor();

  await quests.getByRole("listitem").filter({ hasText: "Cook a meal today" }).getByText("Done").waitFor();
  await quests.getByText("1 of 3").waitFor();

  const food = section(page, "Use soon").getByRole("listitem");
  await page.setViewportSize({ width: 820, height: 844 });
  assert.deepEqual((await food.allInnerTexts()).map((text) => text.split("\n").filter(Boolean).at(-1)), ["Today", "Tomorrow", "2 days", "3 days"]);
  assert.match(await food.first().innerText(), /milk/i);

  const readyList = section(page, "Ready to cook");
  assert.equal(await readyList.getByRole("listitem").count(), 3);
  assert.match(await readyList.getByRole("listitem").first().innerText(), new RegExp(STARTER.title), "milk due today comes first");
  await readyList.getByRole("link", { name: "See all 4" }).waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await food.count(), 3, "one row of food on a phone");

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 844 });
    await open(page, ctx.base, "/");
    await readyList.getByRole("link", { name: "See all 4" }).waitFor();
    const { scroll, inner, body } = await noOverflow(page);
    assert.ok(scroll <= inner && body <= inner, `home overflows at ${width}px`);
    const buttons = shortcuts.locator("> a, > button");
    assert.equal(await buttons.count(), 4);
    const boxes = await buttons.evaluateAll((all) => all.map((one) => {
      const { top, height, left, right } = one.getBoundingClientRect();
      // The label only: a badge hangs over the corner on purpose.
      const label = document.createRange();
      label.selectNodeContents([...one.childNodes].findLast((node) => node.nodeType === Node.TEXT_NODE));
      const text = label.getBoundingClientRect();
      return { top, height, fits: text.left >= left && text.right <= right };
    }));
    assert.equal(new Set(boxes.map(({ top }) => top)).size, 1, `shortcuts share one row at ${width}px`);
    assert.ok(boxes.every(({ height, fits }) => height >= 44 && fits), `shortcut labels fit at ${width}px`);
    for (const button of await buttons.all()) assert.equal(await reachable(button), null);
    await shot(page, `12-home-${width}.png`);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await shortcuts.getByRole("button", { name: "Add friend" }).click();
  await page.getByRole("dialog").getByLabel("Enter a friend code").waitFor();
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await readyList.getByRole("link", { name: "See all 4" }).click();
  await page.getByRole("button", { name: "Ready now", pressed: true }).waitFor();
  await context.close();

  sqlMany(`
    delete from public.quest_progress where user_id = ${lit(cook.id)};
    delete from public.recipes where user_id = ${lit(cook.id)};
    delete from public.grocery_lists where user_id = ${lit(cook.id)};`);
  clearPantry(cook.id);
}
