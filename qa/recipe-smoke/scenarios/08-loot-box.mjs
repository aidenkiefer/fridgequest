// A cook buys this week's box in the shop, then opens it from the profile and wears the prize.
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { lit, sql, sqlMany } from "../lib/stack.mjs";
import { WIDTHS, noOverflow, open } from "../lib/ui.mjs";

export const name = "8. Loot box: buy one in the shop, open it from the inventory, wear the prize";

export async function run(ctx) {
  const cook = ctx.cooks.b;
  const page = await cook.context.newPage();
  const shot = (file) => page.screenshot({ path: join(ctx.evidenceDir, file) });
  const wallet = () => sql(`select crumbs from public.wallets where user_id = ${lit(cook.id)}`)[0].crumbs;

  const openShop = async () => {
    await open(page, ctx.base, "/shop");
    await page.getByRole("button", { name: "Loot boxes", exact: true }).click();
  };
  await openShop();
  await page.getByRole("heading", { name: "This week’s loot boxes" }).waitFor();
  await page.getByText(/^Resets in (less than an hour|(\d days?)? ?(\d+ hours?)?)$/).waitFor();
  // Two boxes are on sale; the first will do.
  const buy = page.getByRole("button", { name: /^Buy .* Box for 100 Crumbs$/ }).first();
  assert.equal(await buy.isDisabled(), true, "an empty wallet cannot buy a box");
  assert.equal(await page.getByText(/chances|open for/i).count(), 0, "the shop only sells boxes");

  sqlMany(`update public.wallets set crumbs = 150 where user_id = ${lit(cook.id)};`);
  await openShop();
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 844 });
    const { scroll, inner, body } = await noOverflow(page);
    assert.ok(scroll <= inner && body <= inner, `the loot box tab overflows at ${width}px`);
    await shot(`08-shop-${width}.png`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await buy.click();
  await page.getByText(/Box is in your inventory/).waitFor();
  assert.equal(wallet(), 50);
  assert.equal(await buy.isDisabled(), true, "50 crumbs cannot buy another");
  await shot("08-bought.png");
  await page.getByRole("link", { name: "inventory" }).click();
  await page.waitForURL("**/profile#inventory");
  await page.getByRole("region", { name: "Inventory" }).getByRole("button", { name: /^Open .* Box$/ }).click();
  const modal = page.getByRole("dialog");
  await modal.getByRole("button", { name: "Open it" }).click();
  await modal.getByRole("button", { name: "Tap to Open" }).click();
  await modal.getByText("Opening…").waitFor();
  await modal.getByRole("button", { name: "Done" }).waitFor();
  await page.waitForTimeout(500);
  await shot("08-burst.png");

  const [opening] = sql(`
    select item.name, item.slot, opened.cosmetic_id from private.cosmetic_crate_openings as opened
    join public.cosmetics as item on item.id = opened.cosmetic_id where opened.user_id = ${lit(cook.id)}`);
  await modal.getByRole("heading", { name: opening.name }).waitFor();
  await modal.getByRole("button", { name: /^(Wear|Use) it$/ }).click();
  await page.getByText("Look saved!").waitFor();
  const [profile] = sql(`select apron, hat, kitchen_background as background from public.profiles where id = ${lit(cook.id)}`);
  assert.equal(profile[opening.slot], opening.cosmetic_id);
  assert.equal(wallet(), 50, "opening is free");
  await page.close();
}
