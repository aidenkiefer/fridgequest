// Quests from the admin page: made, edited and turned off, then played by a cook.
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { STARTER, clearPantry, stockPantry } from "../fixtures/data.mjs";
import { callAs } from "../lib/rest.mjs";
import { lit, sql, sqlMany } from "../lib/stack.mjs";
import { WIDTHS, newContext, noOverflow, open } from "../lib/ui.mjs";

export const name = "17. Quests: an admin makes, edits and turns off quests, and a player finishes them";

const first = "'cook-meal', 'quick-meal', 'rescue-expiring', 'cook-three', 'new-recipes'";

export async function run(ctx) {
  const [admin, player, other] = [ctx.cooks.a, ctx.cooks.b, ctx.cooks.c];
  const reset = () => sqlMany(`
    delete from public.quest_progress;
    delete from private.quests where id not in (${first});
    update private.quests set enabled = true;
    update private.quests set target = 3, reward_crumbs = 16, title = 'Cook 3 meals this week' where id = 'cook-three';
    delete from private.cosmetic_crate_purchases where user_id = ${lit(player.id)};
    delete from private.admins;`);
  reset();
  clearPantry(player.id);
  stockPantry(player.id, STARTER.ingredients.map(({ id, quantity, unit }) => ({ ingredient: id, quantity, unit })));
  sqlMany(`insert into private.admins (user_id) values (${lit(admin.id)});`);
  const page = await admin.context.newPage();
  const cook = await player.context.newPage();
  const shot = (target, file) =>
    target.screenshot({ path: join(ctx.evidenceDir, file), fullPage: true, style: ".kitchen-nav { position: static }" });
  const dialog = page.getByRole("dialog").first();
  const board = async (who = player) => JSON.parse((await callAs(ctx, who.email, "quest_board", {})).body);
  const titles = async (who) => (await board(who)).quests.map(({ title }) => title);

  await open(page, ctx.base, "/admin/quests");
  await page.getByText("162 Crumbs a week").waitFor();

  // A special with a loot box, for one player.
  await page.getByRole("button", { name: "New quest" }).click();
  await shot(page, "17-shapes.png");
  await dialog.getByRole("button", { name: "Cook __ meals with __", exact: true }).click();
  await dialog.getByRole("button", { name: "Add quest" }).waitFor();
  await dialog.getByLabel("Ingredient").selectOption("milk");
  await dialog.getByText(/of \d+ starter recipes count\./).waitFor();
  await dialog.getByLabel("Special (once)").check();
  await dialog.getByLabel("Kind").selectOption("crate");
  await dialog.getByRole("combobox", { name: "Loot box" }).selectOption("castle-1");
  await dialog.getByLabel("Chosen players").check();
  await dialog.getByRole("button", { name: "Add quest" }).click();
  await dialog.getByText("Choose at least one player.").waitFor();
  await dialog.getByLabel(player.email).check();
  assert.match(await dialog.getByLabel("Title").inputValue(), /^Cook a meal with .*milk$/i);
  await dialog.getByLabel("Title").fill("Milk run");
  await page.screenshot({ path: join(ctx.evidenceDir, "17-form.png") });
  await dialog.getByRole("button", { name: "Add quest" }).click();
  await page.getByText("“Milk run” is added.").waitFor();
  assert.ok((await titles()).includes("Milk run"));
  assert.ok(!(await titles(other)).includes("Milk run"), "nobody else gets it");

  // A weekly one for everyone. The Crumbs follow the goal until they are typed in.
  await page.getByRole("button", { name: "New quest" }).click();
  await dialog.getByRole("button", { name: "Add __ new friends" }).click();
  await dialog.getByLabel("Weekly").check();
  const crumbs = dialog.getByLabel("Crumbs", { exact: true });
  assert.equal(await crumbs.inputValue(), "20");
  await dialog.getByLabel("How many").fill("3");
  assert.equal(await crumbs.inputValue(), "40");
  await crumbs.fill("25");
  await dialog.getByRole("button", { name: "Use the suggested 40" }).waitFor();
  await dialog.getByRole("button", { name: "Add quest" }).click();
  await page.getByText("“Add 3 new friends this week” is added.").waitFor();
  await page.getByText("187 Crumbs a week").waitFor();

  // The player sees both, in their colors.
  await open(cook, ctx.base, "/");
  const quests = cook.getByRole("region", { name: "Quests" });
  await quests.getByRole("heading", { name: "Special" }).waitFor();
  await quests.getByRole("listitem").filter({ hasText: "Milk run" }).getByText(/Box$/).waitFor();
  await shot(cook, "17-home.png");
  await cook.setViewportSize({ width: 1180, height: 844 });
  await shot(cook, "17-home-wide.png");
  await cook.setViewportSize({ width: 390, height: 844 });

  // Lowering a goal to what someone has done finishes it at once.
  sqlMany(`insert into public.quest_progress (user_id, quest_id, period_key, progress, target, reward)
    select ${lit(player.id)}, 'cook-three', card ->> 'period', 2, 3, 16 from jsonb_array_elements(private.quest_cards(${lit(player.id)}, private.cook_today(${lit(player.id)}))) as card
    where card ->> 'id' = 'cook-three';`);
  const before = (await board()).crumbs;
  await page.getByRole("button", { name: "Edit Cook 3 meals this week" }).click();
  await dialog.getByLabel("How many").fill("2");
  assert.equal(await dialog.getByLabel("Title").inputValue(), "Cook 2 meals this week");
  assert.equal(await dialog.getByLabel("Crumbs", { exact: true }).inputValue(), "16", "a reward that was set stays set");
  await dialog.getByRole("button", { name: "Save changes" }).click();
  await page.getByText("“Cook 2 meals this week” is updated.").waitFor();
  assert.equal((await board()).crumbs, before + 16);
  await open(cook, ctx.base, "/quests");
  await cook.getByRole("listitem").filter({ hasText: "Cook 2 meals this week" }).getByText("Done").waitFor();
  await shot(cook, "17-quests.png");
  await cook.getByRole("button", { name: /view recent activity$/ }).click();
  await cook.getByRole("dialog").getByText("Cook 2 meals this week").waitFor();

  // Cooking finishes the special. The meal page names only what this meal finished.
  await open(cook, ctx.base, `/cooking?recipe=${STARTER.id}`);
  for (let step = 1; step <= STARTER.steps.length; step++) {
    await cook.getByRole("button", { name: `Mark step ${step} done` }).click();
    if (step < STARTER.steps.length) await cook.getByRole("button", { name: "Next step" }).click();
  }
  await cook.getByRole("button", { name: "Complete", exact: true }).click();
  await cook.getByRole("dialog").getByRole("button").last().click();
  const saved = cook.getByRole("group", { name: "Your saved meal" });
  await saved.getByRole("listitem").filter({ hasText: "Milk run" }).getByText(/Box$/).waitFor();
  assert.equal(await saved.getByText("Cook 2 meals this week").count(), 0);
  await shot(cook, "17-saved.png");
  assert.equal(sql(`select crate_id from private.cosmetic_crate_purchases where user_id = ${lit(player.id)}`)[0].crate_id, "castle-1");

  // Off, on, and deleted.
  await page.getByRole("button", { name: "Turn off Cook a meal today" }).click();
  await page.getByText("“Cook a meal today” is off.").waitFor();
  assert.ok(!(await titles()).includes("Cook a meal today"));
  await shot(page, "17-admin.png");
  await page.getByRole("button", { name: "Edit Add 3 new friends this week" }).click();
  await dialog.getByRole("button", { name: "Delete quest" }).click();
  await page.getByText("“Add 3 new friends this week” is deleted.").waitFor();

  // With every quest off, Home and the shop still open.
  sqlMany("update private.quests set enabled = false;");
  await open(cook, ctx.base, "/");
  await cook.getByText("No quests right now.").waitFor();
  await open(cook, ctx.base, "/shop");
  await cook.getByRole("heading", { name: "Shop" }).waitFor();
  const visitor = await (await newContext(ctx.browser, ctx.base, ctx.violations)).newPage();
  await open(visitor, ctx.base, "/");
  await visitor.getByText("No quests right now.").waitFor();
  await visitor.context().close();
  sqlMany("update private.quests set enabled = true;");

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 844 });
    await open(page, ctx.base, "/admin/quests");
    await page.getByRole("button", { name: "Edit Milk run" }).click();
    await dialog.getByRole("button", { name: "Save changes" }).waitFor();
    const { scroll, inner, body } = await noOverflow(page);
    assert.ok(scroll <= inner && body <= inner, `the quest page overflows at ${width}px`);
    assert.ok(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth), `the quest form overflows at ${width}px`);
    if (width === 320 || width === 1180) await page.screenshot({ path: join(ctx.evidenceDir, `17-form-${width}.png`) });
  }
  reset();
  clearPantry(player.id);
  assert.equal(sql("select count(*)::int as n from private.quests")[0].n, 5);
  await page.close();
  await cook.close();
}
