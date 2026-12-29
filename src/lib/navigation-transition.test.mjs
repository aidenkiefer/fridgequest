import { strict as assert } from "node:assert";
import { test } from "node:test";
import { popStateCancels } from "./navigation-transition.ts";

test("a fragment link or back while idle never covers the page", () => {
  assert.equal(popStateCancels("idle", "", "/recipes"), false);
  assert.equal(popStateCancels("idle", "/", "/recipes"), false);
});

test("popstate during a transition cancels only when the route moved", () => {
  // Skip link during the leave animation: keep the pending navigation.
  assert.equal(popStateCancels("enter", "/pantry", "/pantry"), false);
  assert.equal(popStateCancels("enter", "/pantry", "/"), true);
  // After the push, waiting on could last until the 8 s fallback.
  assert.equal(popStateCancels("hold", "/pantry", "/pantry"), true);
  assert.equal(popStateCancels("hold", "/pantry", "/recipes"), true);
  assert.equal(popStateCancels("exit", "/pantry", "/"), false);
});
