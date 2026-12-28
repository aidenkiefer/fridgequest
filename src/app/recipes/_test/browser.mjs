// Terminal 1: RECIPE_TEST_FIXTURES=1 npm run dev
// Terminal 2 (keep Playwright outside the app):
// dir=$(mktemp -d) && npm install --prefix "$dir" playwright && "$dir/node_modules/.bin/playwright" install chromium
// cp src/app/recipes/_test/browser.mjs "$dir" && node --test "$dir/browser.mjs"
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { chromium } from "playwright";

test("browse, search, check shortages and start an eligible recipe", async (t) => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  for (const width of [320, 1080]) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.goto(`${process.env.BASE_URL || "http://localhost:3000"}/recipes`);
    const summaries = page.locator("summary");
    const search = page.getByRole("searchbox");
    await summaries.first().click();
    await page.getByText("Milk: 70 ml").waitFor();
    assert.equal(await page.getByRole("link", { name: "Start cooking" }).count(), 0);
    assert.equal(await page.getByRole("link", { name: "Edit recipe" }).count(), 1);
    assert.equal(
      await page.getByRole("link", { name: "Edit recipe" }).getAttribute("href"),
      "/recipes/new?edit=00000000-0000-4000-8000-000000000001",
    );

    await search.fill(" MILK ");
    await page.getByRole("status").filter({ hasText: "3 recipes" }).waitFor();
    await search.fill("shake");
    await page.getByRole("status").filter({ hasText: "1 recipe" }).waitFor();
    assert.equal(await summaries.count(), 1);
    await search.fill("butter");
    await page.getByRole("button", { name: "Clear search" }).click();
    await page.getByRole("button", { name: /Cook now/ }).click();
    await page.getByText(/Soonest expiry first/).waitFor();
    assert.equal(await summaries.count(), 2);
    assert.match(await summaries.first().innerText(), /Banana oat shake.*Use today/s);
    assert.match(await summaries.last().innerText(), /Overnight oats.*Dec 31/s);

    await summaries.first().press("Enter");
    const detail = page.locator("details[open]");
    await detail.getByText("FridgeQuest test kitchen").waitFor();
    assert.equal(await detail.getByRole("link", { name: "Edit recipe" }).count(), 0);
    assert.deepEqual(await detail.locator("strong").allTextContents(), [
      "1 count",
      "40 g",
      "150 ml",
    ]);
    assert.deepEqual(await detail.locator("ol li").allTextContents(), [
      "Peel the banana and slice it into a blender.",
      "Add the oats and milk. Blend until smooth.",
    ]);
    assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    const start = page.getByRole("link", { name: "Start cooking" });
    await start.click();
    await page.waitForURL("**/cooking?recipe=00000000-0000-4000-8000-000000000003");
    await page.close();
  }
});
