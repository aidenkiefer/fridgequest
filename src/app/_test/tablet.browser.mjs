// With RECIPE_TEST_FIXTURES=1 npm run dev, run this using the same external
// Playwright setup as src/app/recipes/_test/browser.mjs.
import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium, devices } from "playwright";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const cooking = "/cooking?recipe=00000000-0000-4000-8000-000000000003";

async function assertFits(page, path) {
  await page.goto(base + path);
  await page.locator("#main h1").first().waitFor();
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    `${path} fits ${page.viewportSize().width}px`,
  );
}

async function columns(locator) {
  return locator.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length);
}

test("iPad portrait and landscape keep navigation and dense kitchen layouts usable", async (t) => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  for (const [width, height, homeColumns, recipeColumns] of [
    [744, 1133, 3, 2],
    [820, 1180, 3, 2],
    [1024, 768, 6, 3],
    [1366, 1024, 6, 3],
  ]) {
    const page = await browser.newPage({
      ...devices["iPad (gen 7)"],
      viewport: { width, height },
      screen: { width, height },
    });
    try {
      await assertFits(page, "/");
      const shortcuts = page.locator(".kitchen-shortcuts ul");
      assert.equal(await columns(shortcuts), homeColumns);
      assert.ok(await shortcuts.evaluate((element) => element.scrollWidth <= element.clientWidth));
      const tabs = page.getByRole("navigation", { name: "Main" }).getByRole("link");
      assert.equal(await tabs.count(), 6);
      assert.ok(await tabs.evaluateAll((items) =>
        items.every((item) => item.getBoundingClientRect().height >= 44)));

      await assertFits(page, "/recipes");
      const library = page.locator(".recipe-library-layout > section").filter({
        has: page.locator("details"),
      });
      assert.equal(await columns(library), recipeColumns);
      await library.locator("summary").first().click();
      const expanded = library.locator("details[open]");
      await expanded.getByRole("heading", { name: "Ingredients" }).waitFor();
      assert.equal(await expanded.evaluate((element) =>
        getComputedStyle(element).gridColumn), "1 / -1");

      await assertFits(page, "/pantry");
      await page.getByRole("button", { name: "Add item" }).click();
      const editor = page.getByRole("dialog");
      await editor.waitFor();
      assert.ok(await editor.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.width <= innerWidth && bounds.height <= innerHeight;
      }));
      await editor.getByRole("button", { name: "Cancel" }).click();

      await assertFits(page, cooking);
      await page.getByRole("button", { name: "Next step" }).click();
      await page.getByRole("timer").waitFor();
      assert.equal(await columns(page.locator(".tablet-cooking article > div")), 2);
    } finally {
      await page.close();
    }
  }
});

test("a landscape phone keeps the compact layout", async (t) => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage({
    ...devices["iPhone 13"],
    viewport: { width: 844, height: 390 },
    screen: { width: 844, height: 390 },
  });
  await assertFits(page, cooking);
  assert.equal(await page.locator(".tablet-cooking article > div")
    .evaluate((element) => getComputedStyle(element).display), "flex");
});
