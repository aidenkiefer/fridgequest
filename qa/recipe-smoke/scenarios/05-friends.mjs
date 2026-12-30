// Two friends and a stranger: a shared recipe reaches only the friend, a
// private one nobody, a copy is owned by the copier and credits the origin, and
// ending the friendship closes the door again.
import { strict as assert } from "node:assert";
import { personalRecipes, recipeBody } from "../fixtures/data.mjs";
import { callAs, readAs } from "../lib/rest.mjs";
import { lit, sql, sqlMany } from "../lib/stack.mjs";
import { open, ready, recipeOptions } from "../lib/ui.mjs";

export const name = "5. Friends: shared recipe reaches the friend only, private stays private, copy credits the origin";

const SHARED = "a0000000-0000-4000-8000-0000000000b1";
const PRIVATE = "a0000000-0000-4000-8000-0000000000b2";
const TOAST = "a0000000-0000-4000-8000-0000000000b3";

/** Friends, their requests and their recipes live in a dialog on the profile. */
const openFriends = async (page, base) => {
  await open(page, base, "/profile");
  await page.getByRole("button", { name: /^Friends \(/ }).click();
  const dialog = page.getByRole("dialog", { name: "Friends" });
  await dialog.waitFor();
  const recipes = dialog.getByText("Recipes from friends");
  if (await recipes.count()) await recipes.click();
};

const credit = (page) => page.locator("article p", { hasText: /^Based on/ });

const recipeRow = (id) =>
  sql(`select id, user_id, title, source::text as source, cloned_from, shared_at is not null as shared from public.recipes where id = ${lit(id)}`);

export async function run(ctx) {
  const { cooks, base, known } = ctx;
  const [a, b, c] = [cooks.a, cooks.b, cooks.c];
  sqlMany(`
    delete from public.friendships;
    delete from public.recipes where user_id in (${[a, b, c].map((x) => lit(x.id)).join(",")});
    insert into public.recipes (id, user_id, title, source) values
      (${lit(SHARED)}, ${lit(a.id)}, 'QA Shared Salad', 'personal'),
      (${lit(PRIVATE)}, ${lit(a.id)}, 'QA Private Soup', 'personal');
    insert into public.recipes (id, user_id, title, source, attribution, shared_at) values
      (${lit(TOAST)}, ${lit(a.id)}, 'QA Shared Toast', 'personal', 'QA Toast Book', now());
    insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit) values
      (${lit(SHARED)}, 1, 'tomato', 2, 'count'), (${lit(SHARED)}, 2, 'cucumber', 1, 'count'),
      (${lit(PRIVATE)}, 1, 'onion', 3, 'count'), (${lit(TOAST)}, 1, 'bread', 2, 'count');
    insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds) values
      (${lit(SHARED)}, 1, 'Chop and toss.', null), (${lit(PRIVATE)}, 1, 'Simmer slowly.', 300),
      (${lit(TOAST)}, 1, 'Toast it.', 120);
  `);
  const sharedBody = recipeBody(SHARED);

  const pa = await a.context.newPage();
  const pb = await b.context.newPage();
  const pc = await c.context.newPage();

  // A shares one recipe from its page. The other stays private.
  await open(pa, base, `/recipes/${SHARED}`);
  await recipeOptions(pa);
  await pa.getByRole("button", { name: "Share with friends" }).click();
  await pa.getByRole("button", { name: "Shared with friends" }).waitFor();
  assert.equal(recipeRow(SHARED)[0].shared, true);
  assert.equal(recipeRow(PRIVATE)[0].shared, false);

  // Not friends yet: B sees nothing of A's, through the app or the API.
  await openFriends(pb, base);
  assert.equal(await pb.getByRole("heading", { name: "Friend recipes" }).count(), 0);
  await open(pb, base, `/recipes/${SHARED}`);
  await pb.getByRole("heading", { name: "Recipe unavailable" }).waitFor();
  assert.deepEqual(await readAs(ctx, b.email, "recipes", `id=eq.${SHARED}&select=id`), []);

  // A and B become friends through their profiles.
  await open(pa, base, "/profile");
  await pa.getByRole("button", { name: "Add friend" }).click();
  const code = (await pa.locator("section", { hasText: "Your friend code" }).locator("p").nth(1).innerText()).trim();
  assert.match(code, /^[A-Z0-9]{8}$/);
  await open(pb, base, "/profile");
  await pb.getByRole("button", { name: "Add friend" }).click();
  await pb.getByLabel("Enter a friend code").fill(code);
  await pb.getByRole("button", { name: "Send request" }).click();
  await pb.getByRole("status").filter({ hasText: "Request sent." }).waitFor();
  await openFriends(pa, base);
  await pa.getByRole("heading", { name: "Requests" }).waitFor();
  await pa.getByRole("button", { name: "Accept" }).click();
  await pa.getByText("Cook B").first().waitFor();
  assert.deepEqual(
    sql(`select status::text as status from public.friendships`),
    [{ status: "accepted" }],
  );

  // B now sees the shared recipe, and only that one.
  await openFriends(pb, base);
  const card = pb.locator("li", { hasText: "QA Shared Salad" });
  await card.waitFor();
  assert.match(await card.innerText(), /Cook A/);
  assert.equal(await pb.getByText("QA Private Soup").count(), 0);
  assert.deepEqual((await readAs(ctx, b.email, "recipes", `id=in.(${SHARED},${PRIVATE})&select=id`)).map((r) => r.id), [SHARED]);
  await open(pb, base, `/recipes/${PRIVATE}`);
  await pb.getByRole("heading", { name: "Recipe unavailable" }).waitFor();
  assert.equal(await pb.getByText("QA Private Soup").count(), 0);

  // A stranger sees neither, nor can they take a copy.
  await openFriends(pc, base);
  assert.equal(await pc.getByRole("heading", { name: "Friend recipes" }).count(), 0);
  for (const id of [SHARED, PRIVATE]) {
    await open(pc, base, `/recipes/${id}`);
    await pc.getByRole("heading", { name: "Recipe unavailable" }).waitFor();
    assert.deepEqual(await readAs(ctx, c.email, "recipes", `id=eq.${id}&select=id`), []);
    const attempt = await callAs(ctx, c.email, "clone_recipe", { p_recipe_id: id });
    assert.ok(attempt.status >= 400, `a stranger cannot clone (got ${attempt.status})`);
    assert.match(attempt.body, /recipe_unavailable/);
  }
  assert.deepEqual(personalRecipes(c.id), []);

  // B opens the shared recipe, sees whose it is, and copies it.
  await open(pb, base, `/recipes/${SHARED}`);
  await pb.getByRole("heading", { level: 1, name: "QA Shared Salad" }).waitFor();
  assert.match(await pb.locator("article").innerText(), /Cook A’s recipe/);
  await recipeOptions(pb);
  await pb.getByRole("button", { name: "Clone recipe" }).click();
  await pb.waitForURL((url) => /\/recipes\/[0-9a-f-]{36}$/.test(url.pathname) && !url.pathname.endsWith(SHARED));
  await pb.getByText("Your recipe", { exact: true }).waitFor();
  assert.match(await credit(pb).innerText(), /^Based on Cook A’s QA Shared Salad$/);
  assert.equal(await credit(pb).getByRole("link").getAttribute("href"), `/recipes/${SHARED}`);
  const copies = personalRecipes(b.id);
  assert.equal(copies.length, 1);
  assert.equal(copies[0].title, "QA Shared Salad");
  assert.equal(copies[0].cloned_from, SHARED, "the copy points back at the original");
  assert.equal(copies[0].shared, false, "a copy starts private");
  assert.deepEqual(recipeBody(copies[0].id), sharedBody);
  const original = recipeRow(SHARED)[0];
  assert.equal(original.user_id, a.id, "the original still belongs to A");
  assert.equal(original.title, "QA Shared Salad");
  assert.deepEqual(recipeBody(SHARED), sharedBody, "the original is unchanged");
  assert.deepEqual((await readAs(ctx, a.email, "recipes", `user_id=eq.${b.id}&select=id`)), [], "A cannot see B's copy");

  // B's own version of another shared recipe remembers where it came from.
  const saveVersion = async (id, title) => {
    await open(pb, base, `/recipes/new?from=${id}`);
    await pb.getByRole("heading", { level: 1, name: "My version" }).waitFor();
    assert.equal(await pb.getByLabel("Recipe name").inputValue(), `${title} (my version)`);
    await pb.getByRole("button", { name: "Save my version" }).click();
    await pb.waitForURL(/\/recipes\/[0-9a-f-]{36}$/);
    await pb.getByText("Your recipe", { exact: true }).waitFor();
    const saved = personalRecipes(b.id).filter((r) => r.title === `${title} (my version)`);
    assert.equal(saved.length, 1, "one version, and no half-made copy");
    assert.equal(saved[0].shared, false);
    assert.equal(recipeRow(saved[0].id)[0].user_id, b.id, "the version is owned by B");
    assert.deepEqual(recipeBody(saved[0].id), recipeBody(id));
    return saved[0];
  };
  const toast = await saveVersion(TOAST, "QA Shared Toast");
  assert.equal(toast.cloned_from, TOAST, "the version points back at the original");
  assert.equal(toast.attribution, "QA Toast Book", "and keeps the credit it had");

  // B already has a linked copy of the salad. A version still saves and leaves that
  // copy alone, but the database allows one link per recipe, so it has none.
  const salad = await saveVersion(SHARED, "QA Shared Salad");
  assert.deepEqual(personalRecipes(b.id).find((r) => r.id === copies[0].id), copies[0]);
  assert.deepEqual(recipeBody(copies[0].id), sharedBody);
  await known.check(
    "second-copy-of-friend-recipe-has-no-link",
    "A version saved when the cook already has a linked copy records no cloned_from (unique index recipes_cloned_from, Supabase lane)",
    () => assert.equal(salad.cloned_from, SHARED),
  );

  // B shares the version. A sees it came from their recipe. C, a friend of B but
  // not of A, can read the version yet never learns whose recipe it came from.
  await open(pb, base, `/recipes/${toast.id}`);
  assert.match(await credit(pb).innerText(), /^Based on Cook A’s QA Shared Toast$/);
  await recipeOptions(pb);
  await pb.getByRole("button", { name: "Share with friends" }).click();
  await pb.getByRole("button", { name: "Shared with friends" }).waitFor();
  await open(pa, base, `/recipes/${toast.id}`);
  assert.match(await credit(pa).innerText(), /^Based on your QA Shared Toast$/);
  sql(`insert into public.friendships (requester_id, addressee_id, status)
       values (${lit(b.id)}, ${lit(c.id)}, 'accepted')`);
  await open(pc, base, `/recipes/${toast.id}`);
  await pc.getByRole("heading", { level: 1, name: toast.title }).waitFor();
  assert.match(await pc.locator("article").innerText(), /Cook B’s recipe/);
  assert.equal(await credit(pc).count(), 0);
  assert.doesNotMatch(await pc.content(), /Cook A/, "A's name is not even in the page source");
  sql(`delete from public.friendships where addressee_id = ${lit(c.id)}`);

  // Ending the friendship closes the door; B keeps the copies already made.
  await openFriends(pb, base);
  await pb.getByText("Manage").first().click();
  await pb.getByRole("button", { name: "Remove friend" }).click();
  await pb.getByText("No friends yet.").waitFor();
  await open(pb, base, `/recipes/${SHARED}`);
  await pb.getByRole("heading", { name: "Recipe unavailable" }).waitFor();
  assert.deepEqual(await readAs(ctx, b.email, "recipes", `id=eq.${SHARED}&select=id`), []);
  assert.equal(personalRecipes(b.id).length, 3, "B keeps the copies");
  await open(pb, base, `/recipes/${toast.id}`);
  await pb.getByRole("heading", { level: 1, name: toast.title }).waitFor();
  assert.equal(await credit(pb).count(), 0, "the credit goes once B can't open the original");
  await ready(pb);
  await Promise.all([pa.close(), pb.close(), pc.close()]);
  sql(`delete from public.friendships`);
}
