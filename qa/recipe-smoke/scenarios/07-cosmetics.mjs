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
  assert.equal(await page.locator("li article").count(), 5, "five weekly pieces");
  await section("Legendary");
  assert.equal(await page.locator("li article").count(), 2, "the monthly set");

  // This week's rare offer comes from the shuffled rotation. Older pieces can
  // land there too, so stop the week from deciding what the test covers.
  const [offer] = sql(`
    select id, name, slot, price from public.cosmetics
    where rarity = 'rare' and id = any(private.shop_stock(private.shop_week_at(now())))`);
  sqlMany(`
    update public.wallets set crumbs = 200 where user_id = ${lit(cook.id)};
    insert into public.owned_cosmetics (user_id, cosmetic_id) values
      (${lit(cook.id)}, 'apple-hat-berry-gingham'), (${lit(cook.id)}, 'market-pocket-apron-plum-diagonal-berry-trim')
      on conflict do nothing;`);

  await open(page, ctx.base, "/shop");
  await page.getByRole("button", { name: /^Try on rare/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name: new RegExp(`^Buy rare .* for ${offer.price} Crumbs$`) }).click();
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

  const worn = (label) => page.getByRole("img", { name: label }).first().waitFor();
  const closet = (slot) => page.getByRole("combobox", { name: new RegExp(`^${slot}`, "i") });
  await section("Closet");
  await closet("hat").selectOption("apple-hat-berry-gingham");
  await worn(/Berry Gingham Apple Hat/);
  await closet("apron").selectOption("market-pocket-apron-plum-diagonal-berry-trim");
  await worn(/Plum Diagonal Market Pocket Apron, Berry Gingham Apple Hat/);

  await open(page, ctx.base, "/shop");
  await section("Closet");
  await worn(/Plum Diagonal Market Pocket Apron, Berry Gingham Apple Hat/);
  await page.screenshot({ path: join(ctx.evidenceDir, "07-shop.png"), fullPage: true });
  await page.close();
}
