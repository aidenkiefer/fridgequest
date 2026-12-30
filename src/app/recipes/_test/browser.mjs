// Terminal 1: RECIPE_TEST_FIXTURES=1 npm run dev
// Terminal 2 (keep Playwright outside the app):
// dir=$(mktemp -d) && npm install --prefix "$dir" playwright && "$dir/node_modules/.bin/playwright" install chromium
// cp src/app/recipes/_test/browser.mjs "$dir" && node --test "$dir/browser.mjs"
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { chromium } from "playwright";

const base = process.env.BASE_URL || "http://localhost:3000";

test("search, filter, sort, open a recipe and come back to the same list", async (t) => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  for (const width of [320, 1080]) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.goto(`${base}/recipes`);
    const rows = page.locator(".recipe-results li");
    const titles = () => rows.locator("a > span > span:first-child").allTextContents();
    const count = (text) => page.getByRole("status").filter({ hasText: text }).waitFor();
    const filter = (name) => page.getByRole("button", { name, exact: true });
    const openFilters = () => page.getByRole("button", { name: /^Filters/ }).click();
    const closeDialog = () => page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
    const search = page.getByRole("searchbox");
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

    // Ready first by expiry, then the fewest things to buy.
    await count(/^4 recipes$/);
    assert.deepEqual(await titles(), [
      "Banana oat shake",
      "Overnight oats",
      "Creamy porridge",
      "Golden Skillet Eggs",
    ]);
    assert.match(await rows.first().innerText(), /Ready.*Use today/s);
    assert.match(await rows.nth(2).innerText(), /Missing 1/);
    assert.ok(await fits());

    await search.fill(" MILK ");
    await count("3 of 4 recipes");
    await search.fill("oats banana");
    await count("1 of 4 recipes");
    await search.fill("butter");
    await page.getByRole("button", { name: "Show all recipes" }).click();
    await count(/^4 recipes$/);
    assert.equal(await search.inputValue(), "");

    await openFilters();
    await page.getByLabel("Sort").selectOption("title");
    await closeDialog();
    await page.waitForFunction(() => location.search === "?sort=title");
    assert.equal((await titles())[0], "Banana oat shake");
    assert.equal((await titles())[1], "Creamy porridge");

    await filter("Ready now").click();
    assert.equal(await filter("Ready now").getAttribute("aria-pressed"), "true");
    await openFilters();
    await filter("My recipes").click();
    await filter("Starters").click();
    assert.equal(await filter("My recipes").getAttribute("aria-pressed"), "false");
    await closeDialog();
    await count("1 of 4 recipes");
    await page.waitForFunction(() => location.search === "?pantry=ready&from=starters&sort=title");

    // The recipe page, then both ways back to the same view.
    await rows.first().getByRole("link").press("Enter");
    await page.getByRole("heading", { level: 1, name: "Banana oat shake" }).waitFor();
    await page.getByText("FridgeQuest test kitchen").waitFor();
    assert.ok(await fits());
    await page.goBack();
    await count("1 of 4 recipes");
    await openFilters();
    assert.equal(await filter("Starters").getAttribute("aria-pressed"), "true");
    await closeDialog();
    await rows.first().getByRole("link").click();
    await page.getByRole("link", { name: "Back to recipes" }).click();
    await count("1 of 4 recipes");
    await page.reload();
    await count("1 of 4 recipes");

    await page.getByRole("button", { name: "Clear all" }).click();
    await count(/^4 recipes$/);
    await rows.filter({ hasText: "Creamy porridge" }).getByRole("link").click();
    await page.getByRole("button", { name: "Recipe options", exact: true }).click();
    assert.equal(
      await page.getByRole("link", { name: "Edit recipe" }).getAttribute("href"),
      "/recipes/new?edit=00000000-0000-4000-8000-000000000001",
    );
    const cook = page.getByRole("link", { name: "Start cooking" });
    assert.equal(await cook.count(), 0);

    await closeDialog();

    // Ticking the milk adds only what is missing, and unticking takes it back.
    const milk = page.getByRole("checkbox", { name: /Milk/ });
    assert.equal(await page.getByRole("checkbox").count(), 1);
    assert.match(await page.locator("li", { has: milk }).innerText(), /70 ml short/);
    await milk.press("Space");
    await page.getByText("Added 70 ml Milk to your pantry").waitFor();
    await cook.waitFor();
    await milk.press("Space");
    await page.getByText("Took Milk back out").waitFor();
    assert.equal(await cook.count(), 0);
    assert.equal(await milk.isChecked(), false);
    await page.getByText("Flavors, pairings and swaps").click();
    assert.ok(await fits());

    // A new version opens the editor with everything filled in.
    await page.getByRole("button", { name: "Recipe options", exact: true }).click();
    await page.getByRole("link", { name: "Make my own version" }).click();
    await page.getByRole("heading", { level: 1, name: "My version" }).waitFor();
    assert.equal(await page.getByLabel("Recipe name").inputValue(), "Creamy porridge (my version)");
    assert.equal(await page.getByLabel("Amount").nth(1).inputValue(), "250");
    assert.equal(await page.getByLabel("Unit").nth(1).inputValue(), "ml");
    assert.equal(await page.getByLabel("Timer in minutes").nth(1).inputValue(), "5");
    await page.getByRole("button", { name: "Save my version" }).waitFor();

    // Add an ingredient by typing, then measure it in spoons.
    await page.getByRole("button", { name: "+ Add ingredient" }).click();
    const picker = page.getByRole("combobox", { name: "Ingredient 3" });
    assert.ok(await picker.evaluate((element) => element === document.activeElement));
    await picker.pressSequentially("sal");
    await page.getByRole("option", { name: "Salt" }).waitFor();
    await picker.press("Enter");
    assert.equal(await picker.inputValue(), "Salt");
    assert.equal(await page.getByLabel("Unit").nth(2).inputValue(), "g");
    await page.getByLabel("Amount").nth(2).fill("1/2");
    await page.getByLabel("Unit").nth(2).selectOption("tsp");
    await page.getByText("Saves as 3 g.").waitFor();
    await picker.fill("o");
    await page.getByRole("option", { name: "Cooking oil" }).click();
    assert.equal(await picker.inputValue(), "Cooking oil");
    await picker.fill("dragon");
    await page.getByText("Not in the catalog. You can add it as your own ingredient.").waitFor();
    await page.getByRole("option", { name: "dragon (add as your own)" }).click();
    assert.equal(await picker.inputValue(), "dragon");
    assert.equal(await picker.evaluate((element) => element.validity.customError), false);
    assert.ok(await fits());

    await page.goto(`${base}/recipes/00000000-0000-4000-8000-000000000003`);
    await page.getByRole("button", { name: "Recipe options", exact: true }).click();
    assert.equal(await page.getByRole("link", { name: "Edit recipe" }).count(), 0);
    await closeDialog();
    await page.getByRole("link", { name: "Start cooking" }).click();
    await page.waitForURL("**/cooking?recipe=00000000-0000-4000-8000-000000000003");
    await page.close();
  }
});
