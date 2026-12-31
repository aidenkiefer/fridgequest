// A cook buys loot boxes for later, opens one from the profile inventory, and
// wears pieces from the grid. Shop has the tab that Cooking used to have.
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { lit, sql, sqlMany } from "../lib/stack.mjs";
import { WIDTHS, noOverflow, open } from "../lib/ui.mjs";

export const name = "10. Profile: save loot boxes, open one from the inventory, wear pieces from the grid";

export async function run(ctx) {
  const cook = ctx.cooks.c;
  const page = await cook.context.newPage();
  const shot = (file, options) => page.screenshot({ path: join(ctx.evidenceDir, file), ...options });
  const wallet = () => sql(`select crumbs from public.wallets where user_id = ${lit(cook.id)}`)[0].crumbs;

  // A new cook: starter clothes only.
  await open(page, ctx.base, "/profile");
  const inventory = page.getByRole("region", { name: "Inventory" });
  await inventory.waitFor();
  assert.equal(await inventory.getByRole("button").count(), 4, "starter apron, hat and background, and the recycler");
  await shot("10-profile-new.png", { fullPage: true });

  const tabs = page.getByRole("navigation", { name: "Main" }).getByRole("link");
  assert.deepEqual((await tabs.allInnerTexts()).map((text) => text.trim()), ["Home", "Pantry", "Recipes", "Shop", "Feed", "Profile"]);
  await open(page, ctx.base, "/shop");
  assert.equal(await page.getByRole("link", { name: "Shop", exact: true }).getAttribute("aria-current"), "page");

  // Two boxes for later. Nothing is granted yet.
  sqlMany(`
    insert into public.wallets (user_id, crumbs) values (${lit(cook.id)}, 250)
    on conflict (user_id) do update set crumbs = 250;`);
  await open(page, ctx.base, "/shop");
  await page.getByRole("button", { name: "Loot boxes", exact: true }).click();
  const buy = page.getByRole("button", { name: /^Buy .* Box for 100 Crumbs$/ }).first();
  for (const left of [150, 50]) {
    await buy.click();
    await page.getByRole("button", { name: `${left} crumbs, view recent activity` }).waitFor();
    assert.equal(wallet(), left);
  }
  assert.equal(await buy.isDisabled(), true, "50 crumbs cannot buy another");
  await page.getByRole("link", { name: "inventory" }).click();
  await page.waitForURL("**/profile#inventory");
  const box = inventory.getByRole("button", { name: /^Open .* Box/ });
  await inventory.getByRole("button", { name: /^Open .* Box, you have 2$/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Not now" }).click();
  assert.equal(await box.count(), 1, "looking at a box does not open it");
  await box.click();
  await shot("10-box.png");
  await dialog.getByRole("button", { name: "Open it" }).click();
  await dialog.getByRole("button", { name: "Tap to Open" }).click();
  await dialog.getByRole("button", { name: "Done" }).waitFor();
  const [opening] = sql(`
    select item.name, item.slot, item.id from private.cosmetic_crate_openings as opened
    join public.cosmetics as item on item.id = opened.cosmetic_id where opened.user_id = ${lit(cook.id)}`);
  await dialog.getByRole("heading", { name: opening.name }).waitFor();
  assert.equal(wallet(), 50, "opening a saved box is free");
  await page.waitForTimeout(1600);
  await shot("10-prize.png");
  await dialog.getByRole("button", { name: "Done" }).click();
  await inventory.getByRole("button", { name: /^Open .* Box$/ }).waitFor();
  await page.waitForFunction(() => document.activeElement !== document.body, null, { timeout: 2000 });
  await inventory.getByRole("button", { name: new RegExp(`^${opening.name},`) }).waitFor();

  // Wear a piece from the grid, and keep it on.
  await inventory.getByRole("button", { name: new RegExp(`^${opening.name},`) }).click();
  await dialog.getByRole("button", { name: /^(Wear|Use) it$/ }).click();
  await dialog.getByRole("button", { name: /^(Wearing it|In use)$/ }).waitFor();
  await shot("10-piece.png");
  await dialog.getByRole("button", { name: "Close" }).click();
  const [profile] = sql(`select apron, hat, kitchen_background as background from public.profiles where id = ${lit(cook.id)}`);
  assert.equal(profile[opening.slot], opening.id);

  // The last box leaves no slot behind, so focus lands on the heading.
  await box.click();
  await dialog.getByRole("button", { name: "Open it" }).click();
  await dialog.getByRole("button", { name: "Tap to Open" }).click();
  await dialog.getByRole("button", { name: "Done" }).click();
  await page.waitForFunction(() => document.activeElement?.id === "inventory-title", null, { timeout: 2000 });
  assert.equal(await box.count(), 0);

  // A full closet folds to three rows, and every width fits.
  sqlMany(`
    insert into public.owned_cosmetics (user_id, cosmetic_id, quantity)
    select ${lit(cook.id)}, id, 1 + (length(id) % 2) from (
      select id, row_number() over (partition by rarity order by id) as place from public.cosmetics where not starter
    ) as pieces where place <= 6 on conflict do nothing;`);
  sqlMany(`update public.profiles set display_name = 'Butterscotch' where id = ${lit(cook.id)};`);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 844 });
    await open(page, ctx.base, "/profile");
    await inventory.waitFor();
    const { scroll, inner, body } = await noOverflow(page);
    assert.ok(scroll <= inner && body <= inner, `profile overflows at ${width}px`);
    const tops = await page.locator("header.kitchen-card button[aria-haspopup]").evaluateAll((all) => all.map((one) => one.getBoundingClientRect().top));
    assert.equal(new Set(tops).size, 1, `chef buttons share one row at ${width}px`);
    const title = await page.getByRole("heading", { level: 1 }).evaluate((one) => one.getBoundingClientRect().height / parseFloat(getComputedStyle(one).lineHeight));
    assert.ok(title < 1.5, `a 12-letter name fits one line at ${width}px`);
    await shot(`10-profile-${width}.png`, { fullPage: true });
  }
  await inventory.getByRole("button", { name: /^Show all \d+$/ }).click();
  await inventory.getByRole("button", { name: "Show less" }).waitFor();
  sqlMany(`update public.profiles set display_name = ${lit(cook.name)} where id = ${lit(cook.id)};`);
  await page.close();
}
