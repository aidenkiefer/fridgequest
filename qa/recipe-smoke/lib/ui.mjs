// Browser helpers: guarded contexts, sign-up through the real form, waits.
import { strict as assert } from "node:assert";
import { ACCOUNTS, PASSWORD, nameCook } from "../fixtures/data.mjs";
import { API_URL } from "./stack.mjs";

export const WIDTHS = [320, 390, 820, 1180];

const allowedOrigins = (base) => new Set([new URL(base).origin, new URL(API_URL).origin]);

/**
 * A browser context that may talk only to the app and to our own stack. Any
 * other request is aborted and recorded, so a stray hosted URL fails the run.
 */
export async function newContext(browser, base, violations, viewport = { width: 390, height: 844 }, options = {}) {
  const context = await browser.newContext({ viewport, serviceWorkers: "block", ...options });
  // The app starts on Imperial. These scenarios count in grams and milliliters.
  await context.addInitScript(() => {
    if (!localStorage.getItem("fridgequest.units")) localStorage.setItem("fridgequest.units", "metric");
  });
  const allowed = allowedOrigins(base);
  await context.route("**/*", (route) => {
    const url = route.request().url();
    if (url.startsWith("data:") || url.startsWith("blob:") || allowed.has(new URL(url).origin)) {
      return route.continue();
    }
    violations.push(url);
    return route.abort();
  });
  return context;
}

/** Wait until React has taken over the page, so clicks reach handlers. */
export async function ready(page) {
  await page.waitForLoadState("networkidle");
  await page.waitForFunction(() => Object.keys(document).some((key) => key.startsWith("__reactContainer")));
}

export async function open(page, base, path) {
  await page.goto(`${base}${path}`);
  await ready(page);
}

/** Create the account through the real sign-up form, then give the cook a name. */
export async function signUp(browser, base, violations, who) {
  const account = ACCOUNTS[who];
  const context = await newContext(browser, base, violations);
  const page = await context.newPage();
  await open(page, base, "/login");
  await page.getByRole("button", { name: "Create an account" }).click();
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL((url) => url.pathname !== "/login");
  await open(page, base, "/settings");
  await page.getByText(account.email).waitFor();
  const id = nameCook(account.email, account.name);
  return { context, page, id, ...account };
}

export const noOverflow = (page) =>
  page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
    body: document.body.scrollWidth,
  }));

/** Resolves to a failure message, or null when the control is visible and not covered. */
export async function reachable(locator) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) return "has no box";
  return locator.evaluate((element, rect) => {
    const view = window.innerWidth;
    if (rect.x < -0.5 || rect.x + rect.width > view + 0.5) return `outside the ${view}px viewport (${rect.x}..${rect.x + rect.width})`;
    const x = rect.x + rect.width / 2;
    const y = rect.y + rect.height / 2;
    const top = document.elementFromPoint(x, y);
    if (!top || !(element === top || element.contains(top) || top.contains(element))) {
      return `covered by <${top?.tagName?.toLowerCase()}> ${top?.className?.toString().slice(0, 60)}`;
    }
    return null;
  }, box);
}

/** Editing, copying and sharing a recipe live in its Options dialog. */
export const recipeOptions = (page) => page.getByRole("button", { name: "Recipe options", exact: true }).click();

/** The fieldset of ingredient row `n` (1-based) in the recipe editor. */
export const ingredientRow = (page, n) => page.getByRole("group", { name: `Ingredient ${n}`, exact: true });
export const stepRow = (page, n) => page.getByRole("group", { name: `Step ${n}`, exact: true });

/** Pick a catalog ingredient by typing and clicking the matching option. */
export async function chooseIngredient(page, n, query, label) {
  const box = page.getByRole("combobox", { name: `Ingredient ${n}`, exact: true });
  await box.fill(query);
  await page.getByRole("option", { name: label, exact: true }).click();
  assertValue(await box.inputValue(), label);
}

function assertValue(actual, expected) {
  assert.equal(actual, expected);
}

/** Fill one ingredient row: choose, then amount text and unit value. */
export async function fillIngredient(page, n, { query, label, amount, unit }) {
  await chooseIngredient(page, n, query, label);
  const row = ingredientRow(page, n);
  await row.getByLabel("Amount").fill(amount);
  await row.getByLabel("Unit").selectOption(unit);
}
