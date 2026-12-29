import assert from "node:assert/strict";
import { test } from "node:test";
import { localCalendarDate, watchLocalCalendarDate } from "./local-date.ts";
import { matchRecipe } from "../recipes/matching.ts";

test("a lot stays usable until midnight in the cook’s timezone", () => {
  process.env.TZ = "America/Los_Angeles";
  const before = localCalendarDate(new Date("2026-12-29T07:59:59Z"));
  const after = localCalendarDate(new Date("2026-12-29T08:00:00Z"));
  assert.equal(before, "2026-12-28");
  assert.equal(after, "2026-12-29");

  const requirement = { ingredientId: "milk", quantity: 1, unit: "ml" };
  const lots = [{ ...requirement, expiresOn: before }];
  assert.deepEqual(matchRecipe([requirement], lots, before).missing, []);
  assert.equal(matchRecipe([requirement], lots, after).missing.length, 1);
});

test("the local date watcher refreshes at midnight and stops when unsubscribed", (t) => {
  process.env.TZ = "America/Los_Angeles";
  t.mock.timers.enable({
    apis: ["Date", "setTimeout"],
    now: Date.parse("2026-12-29T07:59:59Z"),
  });
  const browser = new EventTarget();
  const page = new EventTarget();
  browser.setTimeout = setTimeout;
  browser.clearTimeout = clearTimeout;
  Object.assign(globalThis, { window: browser, document: page });
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
  });

  const seen = [];
  const unsubscribe = watchLocalCalendarDate(() => seen.push(localCalendarDate()));
  t.mock.timers.tick(999);
  assert.deepEqual(seen, ["2026-12-28"]);
  t.mock.timers.tick(1);
  assert.deepEqual(seen, ["2026-12-28", "2026-12-29"]);
  unsubscribe();
  page.dispatchEvent(new Event("visibilitychange"));
  t.mock.timers.tick(86_400_000);
  assert.deepEqual(seen, ["2026-12-28", "2026-12-29"]);
});
