// Three copies of a Legendary become a Shiny in the color the cook picks. It is worn,
// shows its own rarity, and can be sent to a friend.
import { strict as assert } from "node:assert";
import { join } from "node:path";
import { lit, sql, sqlMany } from "../lib/stack.mjs";
import { WIDTHS, noOverflow, open } from "../lib/ui.mjs";

export const name = "18. Shinies: turn three of one Legendary into the color you pick, wear it, gift one";

export async function run(ctx) {
  const [cook, friend] = [ctx.cooks.a, ctx.cooks.b];
  const page = await cook.context.newPage();
  const shot = (file, options) => page.screenshot({ path: join(ctx.evidenceDir, file), ...options });
  const fits = async (where) => {
    const { scroll, inner, body } = await noOverflow(page);
    assert.ok(scroll <= inner && body <= inner, `${where} overflows: ${scroll}/${body} > ${inner}`);
  };
  const both = `${lit(cook.id)}, ${lit(friend.id)}`;
  const owned = () => Object.fromEntries(
    sql(`select cosmetic_id, quantity from public.owned_cosmetics where user_id = ${lit(cook.id)}`).map((row) => [row.cosmetic_id, row.quantity]),
  );
  const pieces = [
    ["shark-bite-hood", 4], ["lava-horned-helmet", 1], ["koi-pond-market-pocket-apron", 1], ["arcade-apron", 1],
    ["sunset-rodeo-hat", 1], ["stitch-pocket-apron-berry-dots", 1], ["lava-forge-apron-shiny-blue-flame", 1],
    ["golden-rooster-crest-shiny-peacock", 2],
  ];
  sqlMany(`
    delete from private.cosmetic_gifts;
    delete from public.friendships where requester_id in (${both}) and addressee_id in (${both});
    delete from public.owned_cosmetics where user_id in (${both});
    update public.profiles set hat = 'toque', apron = 'white' where id = ${lit(cook.id)};
    insert into public.friendships (requester_id, addressee_id, status) values (${lit(cook.id)}, ${lit(friend.id)}, 'accepted');
    insert into public.owned_cosmetics (user_id, cosmetic_id, quantity) values
      ${pieces.map(([id, copies]) => `(${lit(cook.id)}, ${lit(id)}, ${copies})`).join(", ")};`);

  await open(page, ctx.base, "/profile");
  const inventory = page.getByRole("region", { name: "Inventory" });
  const dialog = page.getByRole("dialog");
  const order = await inventory.getByRole("button", { name: /, (shiny|legendary)/ }).evaluateAll((tiles) =>
    tiles.map((tile) => tile.getAttribute("aria-label") ?? tile.textContent));
  assert.ok(order[0].includes("(Peacock)") && order[1].includes("(Blue Flame)"), `Shinies come first: ${order}`);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await fits(`inventory with Shinies at ${width}px`);
    await inventory.getByRole("heading", { name: "Inventory" }).scrollIntoViewIfNeeded();
    await inventory.screenshot({ path: join(ctx.evidenceDir, `18-inventory-${width}.png`) });
  }
  await page.setViewportSize({ width: 390, height: 844 });

  // Shinies can't be recycled, and only copies of the same Legendary go together.
  await inventory.getByRole("button", { name: "Recycle pieces" }).click();
  assert.ok(await inventory.getByRole("button", { name: /^Recycle Golden Rooster Crest \(Peacock\)/ }).isDisabled());
  const shark = inventory.getByRole("button", { name: /^Recycle Shark Bite Hood,/ });
  await shark.click();
  assert.ok(await inventory.getByRole("button", { name: /^Recycle Lava Horned Helmet/ }).isDisabled());
  await shark.click();
  await shark.click();
  await page.getByRole("region", { name: "Recycle pieces" }).getByRole("button", { name: /^(Recycle|Pick)/ }).last().click();

  await dialog.getByRole("heading", { name: "Pick your Shiny" }).waitFor();
  await dialog.getByRole("radio", { name: "Bubblegum" }).check();
  await dialog.getByText("Shark Bite Hood (Bubblegum)").waitFor();
  await page.waitForTimeout(900);
  await shot("18-picker.png");
  await page.setViewportSize({ width: 320, height: 740 });
  await fits("the color picker at 320px");
  await shot("18-picker-320.png");
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(owned()["shark-bite-hood"], 4, "looking at colors uses nothing");
  await dialog.getByRole("button", { name: "Make this one" }).click();

  await dialog.getByRole("heading", { name: "Shark Bite Hood (Bubblegum)" }).waitFor();
  await page.waitForTimeout(1150);
  await shot("18-prize.png");
  assert.equal(owned()["shark-bite-hood"], 1);
  assert.equal(owned()["shark-bite-hood-shiny-bubblegum"], 1);
  await dialog.getByRole("button", { name: "Wear it" }).click();
  await inventory.getByText("Look saved!").waitFor();
  assert.equal(sql(`select hat from public.profiles where id = ${lit(cook.id)}`)[0].hat, "shark-bite-hood-shiny-bubblegum");

  const worn = inventory.getByRole("button", { name: /^Shark Bite Hood \(Bubblegum\), shiny, wearing now/ });
  await worn.click();
  await dialog.getByText("shiny", { exact: true }).waitFor();
  await page.waitForTimeout(500);
  await shot("18-details.png");
  await dialog.getByRole("button", { name: "Close" }).click();

  // The friend sees the same frame in the inbox.
  await inventory.getByRole("button", { name: /^Golden Rooster Crest \(Peacock\)/ }).click();
  await dialog.getByText("Gift to a friend").click();
  await dialog.getByLabel("Send to").selectOption({ label: friend.name });
  await dialog.getByRole("button", { name: "Send gift" }).click();
  await inventory.getByText(`is on its way to ${friend.name}!`).waitFor();
  const inbox = await friend.context.newPage();
  await open(inbox, ctx.base, "/profile/inbox");
  await inbox.setViewportSize({ width: 390, height: 500 });
  await inbox.getByRole("button", { name: /^Claim Golden Rooster Crest \(Peacock\)/ }).waitFor();
  await inbox.locator(".kitchen-loader").first().waitFor({ state: "detached" });
  await inbox.screenshot({ path: join(ctx.evidenceDir, "18-inbox.png") });
  await inbox.close();
  await page.close();
}
