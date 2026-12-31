// The admin dashboard: hidden from everyone else, then used on a player. The player
// sees the Crumbs, claims the gifts and finds the changed shop.
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { callAs, tokenFor } from "../lib/rest.mjs";
import { lit, sql, sqlMany } from "../lib/stack.mjs";
import { WIDTHS, newContext, noOverflow, open } from "../lib/ui.mjs";

export const name = "16. Admin: hidden from players; Crumbs, gifts, live shop and reports";

const pages = ["/admin", "/admin/loot", "/admin/cosmetics", "/admin/shop", "/admin/quests", "/admin/reports"];
const pixel = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==", "base64");

export async function run(ctx) {
  const [admin, player] = [ctx.cooks.a, ctx.cooks.b];
  const page = await admin.context.newPage();
  const cook = await player.context.newPage();
  const shot = (target, file) =>
    target.screenshot({ path: join(ctx.evidenceDir, file), fullPage: true, style: ".kitchen-nav { position: static }" });
  const dialog = page.getByRole("dialog");
  const crumbs = () => sql(`select crumbs from public.wallets where user_id = ${lit(player.id)}`)[0].crumbs;
  sqlMany(`
    delete from private.admins;
    delete from private.shop_week_picks;
    delete from private.shop_month_picks;
    delete from private.admin_gifts;
    delete from private.loot_odds where name = 'Starter mix';
    delete from private.cosmetic_gifts;
    delete from private.cosmetic_crate_purchases where user_id = ${lit(player.id)};
    delete from public.owned_cosmetics where user_id = ${lit(player.id)} and cosmetic_id in ('lava-forge-apron', 'pitmaster-apron');
    insert into public.wallets (user_id, crumbs) values (${lit(player.id)}, 40) on conflict (user_id) do update set crumbs = 40;`);

  // Hidden from players and visitors, in the page and in the API.
  const visitor = await (await newContext(ctx.browser, ctx.base, ctx.violations)).newPage();
  for (const someone of [cook, visitor]) {
    await open(someone, ctx.base, "/");
    assert.equal(await someone.getByRole("link", { name: "Admin dashboard" }).count(), 0);
    for (const path of pages) {
      await open(someone, ctx.base, path);
      await someone.getByText("This page could not be found.").waitFor();
      assert.equal(await someone.getByRole("navigation", { name: "Admin" }).count(), 0);
    }
  }
  await visitor.context().close();
  assert.match((await callAs(ctx, player.email, "admin_players", {})).body, /admin_required/);

  // An admin gets in from Home.
  sqlMany(`insert into private.admins (user_id) values (${lit(admin.id)});`);
  await open(page, ctx.base, "/");
  await shot(page, "16-home.png");
  await page.getByRole("link", { name: "Admin dashboard" }).click();
  await page.waitForURL("**/admin");

  // Crumbs.
  await page.getByLabel("Find a user").fill(player.email);
  await page.getByText("1 of 3 users").waitFor();
  await page.getByRole("button", { name: `Change Crumbs for ${player.name}, 40 now` }).click();
  await dialog.getByLabel("Amount").fill("60");
  await shot(page, "16-crumbs.png");
  await dialog.getByRole("button", { name: "Add" }).click();
  await page.getByText(`Added 60 Crumbs to ${player.name}’s balance.`).waitFor();
  await page.getByRole("button", { name: `Change Crumbs for ${player.name}, 100 now` }).click();
  await dialog.getByLabel("Amount").fill("101");
  assert.ok(await dialog.getByRole("button", { name: "Remove" }).isDisabled());
  await dialog.getByLabel("Amount").fill("25");
  await dialog.getByRole("button", { name: "Remove" }).click();
  await page.getByRole("button", { name: `Change Crumbs for ${player.name}, 75 now` }).waitFor();
  assert.equal(crumbs(), 75);

  // Loot boxes.
  const nav = page.getByRole("navigation", { name: "Admin" });
  await nav.getByRole("link", { name: "Loot boxes" }).click();
  await page.getByRole("button", { name: "Castle Box", exact: true }).click();
  await shot(page, "16-box-menu.png");
  await page.getByRole("button", { name: "See contents" }).click();
  await dialog.getByRole("region", { name: "legendary" }).getByText("7.5%").first().waitFor();
  await page.screenshot({ path: join(ctx.evidenceDir, "16-box-contents.png") });
  await dialog.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Send to player" }).click();
  await dialog.getByLabel("Player").selectOption(player.id);
  await dialog.getByLabel("Quantity").fill("3");
  await page.screenshot({ path: join(ctx.evidenceDir, "16-send.png") });
  await dialog.getByRole("button", { name: "Send", exact: true }).click();
  await page.getByText(`Sent 3 × Castle Box to ${player.name}.`).waitFor();

  // Odds templates: made, put on a box, and gone from it again.
  const chances = () => sql("select rarity, per_thousand from private.cosmetic_crate_chances where crate_id = 'castle-1' order by per_thousand desc");
  const putOdds = async (template) => {
    await page.getByRole("button", { name: "Castle Box", exact: true }).click();
    await page.getByRole("button", { name: "Change odds" }).click();
    await dialog.getByRole("radio", { name: template }).check();
  };
  await page.getByRole("button", { name: "New odds" }).click();
  await dialog.getByLabel("Name").fill("Starter mix");
  await dialog.getByRole("checkbox", { name: "uncommon" }).check();
  await dialog.getByLabel("Chance of uncommon, percent").fill("12.5");
  await dialog.getByText("Total 112.5%. Take away 12.5%.").waitFor();
  await dialog.getByRole("button", { name: "Save odds" }).click();
  await dialog.getByText("The chances must add up to 100%.").waitFor();
  await dialog.getByLabel("Chance of common, percent").fill("87.5");
  await dialog.getByText("Total 100%.").waitFor();
  await page.screenshot({ path: join(ctx.evidenceDir, "16-odds-form.png") });
  await dialog.getByRole("button", { name: "Save odds" }).click();
  await page.getByText("“Starter mix” is ready to use on a box.").waitFor();
  await putOdds(/Starter mix/);
  await page.screenshot({ path: join(ctx.evidenceDir, "16-odds-choose.png") });
  await dialog.getByRole("button", { name: "Use these odds" }).click();
  await page.getByText("Castle Box now uses “Starter mix”.").waitFor();
  assert.deepEqual(chances(), [{ rarity: "common", per_thousand: 875 }, { rarity: "uncommon", per_thousand: 125 }]);
  await shot(page, "16-odds.png");
  await page.getByRole("button", { name: "Edit Starter mix" }).click();
  await dialog.getByText(/^Castle Box will change as soon as you save/).waitFor();
  assert.equal(await dialog.getByRole("button", { name: "Delete these odds" }).count(), 0);
  await dialog.getByRole("button", { name: "Close" }).click();
  await putOdds(/Standard/);
  await dialog.getByRole("button", { name: "Use these odds" }).click();
  await page.getByText("Castle Box now uses “Standard”.").waitFor();
  assert.equal(chances().length, 4);
  await page.getByRole("button", { name: "Edit Starter mix" }).click();
  await dialog.getByRole("button", { name: "Delete these odds" }).click();
  await page.getByText("“Starter mix” is deleted.").waitFor();

  // Cosmetics.
  await nav.getByRole("link", { name: "Cosmetics" }).click();
  await page.getByLabel("Find a cosmetic").waitFor();
  await shot(page, "16-cosmetics.png");
  await page.getByLabel("Find a cosmetic").fill("lava forge");
  await page.getByRole("button", { name: "Lava Forge Apron" }).click();
  await dialog.getByText(/Ancient Kingdoms Box \(\d/).waitFor();
  await page.screenshot({ path: join(ctx.evidenceDir, "16-piece.png") });
  await dialog.getByRole("button", { name: "Send to player" }).click();
  await dialog.getByLabel("Player").selectOption(player.id);
  await dialog.getByRole("button", { name: "Send", exact: true }).click();
  await page.getByText(`Sent 1 × Lava Forge Apron to ${player.name}.`).waitFor();

  // The player claims both.
  await open(cook, ctx.base, "/");
  await cook.getByRole("link", { name: "Gift inbox 2 to claim" }).click();
  await cook.waitForURL("**/profile/inbox");
  await cook.getByRole("button", { name: "Claim 3 × Castle Box from FridgeQuest" }).waitFor();
  await shot(cook, "16-inbox.png");
  await cook.getByRole("button", { name: "Claim 3 × Castle Box from FridgeQuest" }).click();
  await cook.getByText("3 × Castle Box are in your inventory!").waitFor();
  await cook.getByRole("button", { name: "Claim Lava Forge Apron from FridgeQuest" }).click();
  await cook.getByText("Lava Forge Apron is in your inventory!").waitFor();
  await open(cook, ctx.base, "/profile");
  await cook.getByRole("button", { name: "Open Castle Box, you have 3" }).waitFor();
  assert.equal(crumbs(), 75, "gifts are free");

  // The live shop.
  const shopNow = async () => JSON.parse((await callAs(ctx, player.email, "quest_board", {})).body);
  const before = await shopNow();
  await nav.getByRole("link", { name: "Shop" }).click();
  const offers = page.getByRole("region", { name: "Weekly offers" });
  await offers.getByText("Automatic picks until").waitFor();
  const update = page.getByRole("button", { name: "Update live shop" });
  assert.ok(await update.isDisabled());
  await offers.getByRole("button", { name: /^Remove / }).first().click();
  await offers.getByRole("button", { name: "Add a piece" }).click();
  await dialog.getByLabel("Find a cosmetic").fill("pitmaster");
  await dialog.getByRole("button", { name: "Pitmaster Apron" }).click();
  // Any box that isn’t on sale already.
  const newBox = await page.getByLabel("Loot box 1 on sale").evaluate((select) => [...select.options].find(({ selected }) => !selected).value);
  await page.getByLabel("Loot box 1 on sale").selectOption(newBox);
  await page.getByLabel("Legendary set on sale").selectOption({ label: "Koi Pond" });
  await page.getByText("You have changes that aren’t live yet.").waitFor();
  assert.deepEqual((await shopNow()).shop, before.shop, "nothing is live before the update");
  await shot(page, "16-shop.png");
  await update.click();
  await page.getByText("The live shop is updated.").waitFor();
  assert.ok(await update.isDisabled());
  const after = await shopNow();
  const ids = (board) => board.shop.map(({ id }) => id);
  assert.ok(ids(after).includes("pitmaster-apron"));
  assert.equal(ids(before).filter((id) => !ids(after).includes(id)).length, 1);
  assert.equal(after.shop_resets_at, before.shop_resets_at);
  assert.equal(JSON.parse((await callAs(ctx, player.email, "weekly_crates", {})).body)[0].id, newBox);
  assert.equal(JSON.parse((await callAs(ctx, player.email, "monthly_legendaries", {})).body).name, "Koi Pond");
  await open(cook, ctx.base, "/shop");
  await cook.getByRole("button", { name: /legendary apron/ }).first().waitFor();
  await shot(cook, "16-player-shop.png");
  // The picks are still there after a reload, and can all go back to automatic.
  await open(page, ctx.base, "/admin/shop");
  const automatic = page.getByRole("button", { name: "Use the automatic picks" });
  await automatic.first().waitFor();
  assert.equal(await automatic.count(), 3);
  for (let left = 3; left; left--) await automatic.first().click();
  await update.click();
  await page.getByText("The live shop is updated.").waitFor();
  assert.deepEqual(ids(await shopNow()), ids(before));

  // A reported photo, from someone who is not the admin's friend.
  const path = `${player.id}/reported.png`;
  const upload = await fetch(`${ctx.stackUrl}/storage/v1/object/meal-photos/${path}`, {
    method: "POST",
    headers: { apikey: ctx.publishableKey, authorization: `Bearer ${await tokenFor(ctx, player.email)}`, "content-type": "image/png", "x-upsert": "true" },
    body: pixel,
  });
  assert.ok(upload.ok, await upload.text());
  sqlMany(`
    delete from public.content_reports;
    delete from public.friendships where ${lit(player.id)} in (requester_id, addressee_id) and ${lit(admin.id)} in (requester_id, addressee_id);
    with dish as (insert into public.meals (user_id, title, photo_path) values (${lit(player.id)}, 'Reported soup', ${lit(path)}) returning id)
      insert into public.content_reports (reporter_id, reported_cook_id, target_kind, target_id, reason)
      select ${lit(ctx.cooks.c.id)}, ${lit(player.id)}, 'photo', id, 'inappropriate' from dish;`);
  await nav.getByRole("link", { name: "Reports" }).click();
  const photo = page.getByAltText("Reported photo: Reported soup");
  await photo.waitFor();
  await page.waitForFunction((image) => image.complete && image.naturalWidth === 1, await photo.elementHandle());
  await shot(page, "16-report.png");
  await page.getByRole("button", { name: "Mark reviewed" }).click();
  await page.getByText("No reports to review.").waitFor();
  assert.equal(sql("select count(*)::int as open from public.content_reports where reviewed_at is null")[0].open, 0);

  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of pages) {
      await open(page, ctx.base, path);
      await nav.waitFor();
      const { scroll, inner, body } = await noOverflow(page);
      assert.ok(scroll <= inner && body <= inner, `${path} overflows at ${width}px`);
      if (width === 320 || width === 1180) await shot(page, `16${path.replaceAll("/", "-")}-${width}.png`);
    }
  }

  sqlMany(`
    delete from private.admins;
    delete from public.content_reports;
    delete from public.meals where title = 'Reported soup';
    delete from private.cosmetic_crate_purchases where user_id = ${lit(player.id)};`);
  await page.close();
  await cook.close();
}
