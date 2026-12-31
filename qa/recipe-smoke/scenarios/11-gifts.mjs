// A cook sends a friend the only hat they own, while wearing it, and an unopened
// loot box. The friend finds them from Home, claims both, and opens the box. A
// gift nobody has claimed can be taken back.
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { lit, sql, sqlMany } from "../lib/stack.mjs";
import { WIDTHS, noOverflow, open } from "../lib/ui.mjs";

export const name = "11. Gifts: send a worn hat and a loot box, claim them from the inbox, take one back";

export async function run(ctx) {
  const [from, to] = [ctx.cooks.a, ctx.cooks.b];
  const page = await from.context.newPage();
  const friend = await to.context.newPage();
  const shot = (target, file, options) => target.screenshot({ path: join(ctx.evidenceDir, file), ...options });
  const owned = (cook, id) =>
    sql(`select quantity from public.owned_cosmetics where user_id = ${lit(cook.id)} and cosmetic_id = ${lit(id)}`)[0]?.quantity ?? 0;
  const both = `${lit(from.id)}, ${lit(to.id)}`;
  sqlMany(`
    delete from private.cosmetic_gifts;
    delete from private.cosmetic_crate_purchases where user_id in (${both});
    delete from public.friendships where requester_id in (${both}) and addressee_id in (${both});
    delete from public.owned_cosmetics where user_id in (${both}) and cosmetic_id in ('sunset-rodeo-hat', 'arcade-apron');
    insert into public.friendships (requester_id, addressee_id, status) values (${lit(from.id)}, ${lit(to.id)}, 'accepted');
    insert into public.owned_cosmetics (user_id, cosmetic_id, quantity) values
      (${lit(from.id)}, 'sunset-rodeo-hat', 1), (${lit(from.id)}, 'arcade-apron', 2);
    update public.profiles set hat = 'sunset-rodeo-hat' where id = ${lit(from.id)};
    insert into private.cosmetic_crate_purchases (user_id, request_id, crate_id) values (${lit(from.id)}, gen_random_uuid(), 'garden-1');`);

  await open(page, ctx.base, "/profile");
  const inventory = page.getByRole("region", { name: "Inventory" });
  const dialog = page.getByRole("dialog");
  const piece = (label) => inventory.getByRole("button", { name: label });

  // Starter clothes stay with their owner.
  await piece(/^White apron/).click();
  await dialog.getByRole("button", { name: /^Wear/ }).waitFor();
  assert.equal(await dialog.getByText("Gift to a friend").count(), 0);
  await dialog.getByRole("button", { name: "Close" }).click();

  // The only copy, while wearing it.
  await piece(/^Sunset Rodeo Hat, .*wearing now/).click();
  await dialog.getByText("Gift to a friend").click();
  await dialog.getByText("your chef will go back to the starter look").waitFor();
  await dialog.getByLabel("Send to").selectOption({ label: to.name });
  await shot(page, "11-send.png");
  await dialog.getByRole("button", { name: "Send gift" }).click();
  await inventory.getByText(`Sunset Rodeo Hat is on its way to ${to.name}!`).waitFor();
  await piece(/^Sunset Rodeo Hat/).waitFor({ state: "detached" });
  await page.waitForFunction(() => document.activeElement?.id === "inventory-title", null, { timeout: 2000 });
  assert.equal(owned(from, "sunset-rodeo-hat"), 0);
  assert.equal(sql(`select hat from public.profiles where id = ${lit(from.id)}`)[0].hat, "toque");

  // An unopened box, and one of two aprons.
  await piece("Open Garden Box").click();
  await dialog.getByText("Gift to a friend").click();
  await dialog.getByLabel("Send to").selectOption({ label: to.name });
  await shot(page, "11-send-box.png");
  await dialog.getByRole("button", { name: "Send gift" }).click();
  await inventory.getByText(`Garden Box is on its way to ${to.name}!`).waitFor();
  await piece("Open Garden Box").waitFor({ state: "detached" });
  await piece(/^Arcade Apron, .*you have 2$/).click();
  await dialog.getByText("Gift to a friend").click();
  await dialog.getByLabel("Send to").selectOption({ label: to.name });
  await dialog.getByRole("button", { name: "Send gift" }).click();
  await inventory.getByText(`Arcade Apron is on its way to ${to.name}!`).waitFor();
  assert.equal(owned(from, "arcade-apron"), 1);
  assert.equal(owned(to, "sunset-rodeo-hat"), 0, "a gift waits until it is claimed");

  // Take the apron back.
  await page.getByRole("link", { name: "Inbox", exact: true }).click();
  await page.waitForURL("**/profile/inbox");
  await page.getByRole("heading", { name: "Waiting for friends" }).waitFor();
  await page.locator(".kitchen-loader").first().waitFor({ state: "detached" });
  await shot(page, "11-sent.png", { fullPage: true });
  await page.getByRole("button", { name: `Take back Arcade Apron from ${to.name}` }).click();
  await page.getByText("Arcade Apron is back in your inventory.").waitFor();
  assert.equal(owned(from, "arcade-apron"), 2);

  // The friend hears about it on Home and claims both.
  await open(friend, ctx.base, "/");
  await friend.getByRole("link", { name: "Gift inbox 2 to claim" }).waitFor();
  await shot(friend, "11-home.png");
  await open(friend, ctx.base, "/profile");
  await shot(friend, "11-profile.png");
  await friend.getByRole("link", { name: "Inbox, 2 to claim" }).click();
  await friend.waitForURL("**/profile/inbox");
  await friend.getByRole("button", { name: `Claim Sunset Rodeo Hat from ${from.name}` }).waitFor();
  await friend.locator(".kitchen-loader").first().waitFor({ state: "detached" });
  for (const width of WIDTHS) {
    await friend.setViewportSize({ width, height: 844 });
    const { scroll, inner, body } = await noOverflow(friend);
    assert.ok(scroll <= inner && body <= inner, `inbox overflows at ${width}px`);
    if (width < 400) await shot(friend, `11-inbox-${width}.png`);
  }
  await friend.setViewportSize({ width: 390, height: 844 });
  await friend.getByRole("button", { name: `Claim Sunset Rodeo Hat from ${from.name}` }).click();
  await friend.getByText("Sunset Rodeo Hat is in your inventory!").waitFor();
  await friend.getByRole("button", { name: `Claim Garden Box from ${from.name}` }).click();
  await friend.getByText("Garden Box is in your inventory!").waitFor();
  await friend.getByText("No gifts to claim right now.").waitFor();
  await shot(friend, "11-claimed.png");
  assert.equal(owned(to, "sunset-rodeo-hat"), 1);

  await friend.getByRole("link", { name: "Inventory" }).click();
  await friend.waitForURL("**/profile#inventory");
  await friend.getByRole("button", { name: "Open Garden Box" }).click();
  await friend.getByRole("dialog").getByRole("button", { name: "Open it" }).click();
  await friend.getByRole("dialog").getByRole("button", { name: "Tap to Open" }).click();
  await friend.getByRole("dialog").getByRole("button", { name: "Done" }).click();

  // A taken-back gift can't be claimed from a page that was already open.
  await open(page, ctx.base, "/profile");
  await piece(/^Arcade Apron/).click();
  await dialog.getByText("Gift to a friend").click();
  await dialog.getByLabel("Send to").selectOption({ label: to.name });
  await dialog.getByRole("button", { name: "Send gift" }).click();
  await inventory.getByText("Arcade Apron is on its way").waitFor();
  await open(friend, ctx.base, "/profile/inbox");
  await open(page, ctx.base, "/profile/inbox");
  await page.getByRole("button", { name: /^Take back Arcade Apron/ }).click();
  await page.getByText("Arcade Apron is back in your inventory.").waitFor();
  await friend.getByRole("button", { name: /^Claim Arcade Apron/ }).click();
  await friend.getByText("That gift was taken back.").waitFor();
  assert.equal(owned(to, "arcade-apron"), 0);

  await page.close();
  await friend.close();
}
