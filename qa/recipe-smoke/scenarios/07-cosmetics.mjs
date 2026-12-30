// A cook buys this week's rare piece from the shop, wears it, and still has it
// on after a reload.
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { lit, sql, sqlMany } from "../lib/stack.mjs";
import { open } from "../lib/ui.mjs";

export const name = "7. Cosmetics: buy a new piece in the shop, wear it, and keep it on";

export async function run(ctx) {
  const cook = ctx.cooks.a;
  const page = await cook.context.newPage();
  await open(page, ctx.base, "/shop");
  const section = (name) => page.getByRole("navigation", { name: "Shop sections" }).getByRole("button", { name }).click();
  await page.getByRole("heading", { name: "Weekly offers" }).waitFor();
  assert.equal(await page.locator("li article").count(), 6, "six weekly pieces");
  const offers = await page.locator("li article").getByRole("button", { name: /^Try on/ }).evaluateAll((all) => all.map((one) => one.getAttribute("aria-label").split(",")[0]));
  assert.deepEqual(offers, ["common", "uncommon", "rare"].flatMap((rarity) => [`Try on ${rarity} hat`, `Try on ${rarity} apron`]));
  await page.screenshot({ path: join(ctx.evidenceDir, "07-weekly.png"), fullPage: true });
  await section("Legendary");
  assert.equal(await page.locator("li article").count(), 2, "the monthly set");

  // This week's rare offer comes from the shuffled rotation. Older pieces can
  // land there too, so stop the week from deciding what the test covers.
  const [offer] = sql(`
    select id, name, slot, price from public.cosmetics
    where rarity = 'rare' and slot = 'hat' and id = any(private.shop_stock(private.shop_week_at(now())))`);
  sqlMany(`
    update public.wallets set crumbs = 200 where user_id = ${lit(cook.id)};`);

  await open(page, ctx.base, "/shop");
  await page.getByRole("button", { name: /^Try on rare hat/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name: new RegExp(`^Buy rare hat, .* for ${offer.price} Crumbs$`) }).click();
  await page.getByText(`${offer.name} unlocked!`).waitFor();
  await page.getByRole("button", { name: `Wear ${offer.name}` }).click();
  await page.getByText("Look saved!").waitFor();
  assert.equal(sql(`select crumbs from public.wallets where user_id = ${lit(cook.id)}`)[0].crumbs, 200 - offer.price);

  // The monthly set sells a legendary at full price.
  const [legendary] = sql(`
    select id, name, price from public.cosmetics
    where slot = 'hat' and id = any(private.legendary_stock(private.shop_month_at(now())))`);
  sqlMany(`update public.wallets set crumbs = ${legendary.price} where user_id = ${lit(cook.id)};`);
  await open(page, ctx.base, "/shop");
  await section("Legendary");
  await page.getByRole("button", { name: new RegExp(`^Buy legendary hat, .* for ${legendary.price} Crumbs$`) }).click();
  await page.getByText(`${legendary.name} unlocked!`).waitFor();
  await page.getByRole("button", { name: `Wear ${legendary.name}` }).waitFor();
  assert.equal(sql(`select crumbs from public.wallets where user_id = ${lit(cook.id)}`)[0].crumbs, 0);

  // The look survives a reload, and the shop no longer has a closet.
  await open(page, ctx.base, "/shop");
  assert.deepEqual(await page.getByRole("navigation", { name: "Shop sections" }).getByRole("button").allInnerTexts(), ["Weekly", "Legendary", "Loot boxes"]);
  await page.screenshot({ path: join(ctx.evidenceDir, "07-shop.png"), fullPage: true });
  const [{ hat }] = sql(`select hat from public.profiles where id = ${lit(cook.id)}`);
  assert.equal(hat, offer.id);
  await page.close();
}
