// A cook reads the odds, opens this week's box, wears the prize, and pays once.
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { lit, sql, sqlMany } from "../lib/stack.mjs";
import { open } from "../lib/ui.mjs";

export const name = "8. Loot box: odds shown, one box opened and paid for once, prize worn";

export async function run(ctx) {
  const cook = ctx.cooks.b;
  const page = await cook.context.newPage();
  const shot = (file) => page.screenshot({ path: join(ctx.evidenceDir, file) });
  const wallet = () => sql(`select crumbs from public.wallets where user_id = ${lit(cook.id)}`)[0].crumbs;

  const openShop = async () => {
    await open(page, ctx.base, "/shop");
    await page.getByRole("button", { name: "Loot box", exact: true }).click();
  };
  await openShop();
  const openCard = page.getByRole("button", { name: "Open for 100 crumbs", exact: true });
  await openCard.waitFor();
  assert.equal(await openCard.isDisabled(), true, "an empty wallet cannot open the box");
  await page.getByText("Chances and what’s inside").click();
  for (const chance of ["common · 25%", "uncommon · 55%", "rare · 12.5%", "legendary · 7.5%"]) {
    await page.getByText(chance, { exact: true }).waitFor();
  }

  sqlMany(`update public.wallets set crumbs = 250 where user_id = ${lit(cook.id)};`);
  await openShop();
  await openCard.click();
  const modal = page.getByRole("dialog");
  await modal.getByRole("button", { name: "Not now" }).waitFor();
  await shot("08-box.png");
  await modal.getByRole("button", { name: "Open for 100 crumbs", exact: true }).click();
  await modal.getByText("Opening…").waitFor();
  await modal.getByRole("button", { name: "Open another for 100 crumbs" }).waitFor();
  await page.waitForTimeout(500);
  await shot("08-burst.png");

  const [opening] = sql(`
    select item.name, item.slot, opened.cosmetic_id from private.cosmetic_crate_openings as opened
    join public.cosmetics as item on item.id = opened.cosmetic_id where opened.user_id = ${lit(cook.id)}`);
  await modal.getByRole("heading", { name: opening.name }).waitFor();
  assert.equal(wallet(), 150);

  await modal.getByRole("button", { name: /^(Wear|Use) it$/ }).click();
  await page.getByText("Look saved!").waitFor();
  const [profile] = sql(`select apron, hat, kitchen_background as background from public.profiles where id = ${lit(cook.id)}`);
  assert.equal(profile[opening.slot], opening.cosmetic_id);

  // Second box: 50 crumbs left, so there is no third.
  await openCard.click();
  await modal.getByRole("button", { name: "Open for 100 crumbs", exact: true }).click();
  await modal.getByText("You have 50 crumbs.").waitFor();
  assert.equal(await modal.getByRole("button", { name: "Open another for 100 crumbs" }).isDisabled(), true);
  await modal.getByRole("button", { name: "Done" }).click();
  await openCard.waitFor();
  assert.equal(wallet(), 50);
  await page.close();
}
