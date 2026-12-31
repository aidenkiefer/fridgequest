import assert from "node:assert/strict";
import { test } from "node:test";
import { loginDestination } from "./login-destination.ts";

test("returns the cook to a supported sign-in destination", () => {
  for (const route of ["/pantry", "/pantry/setup", "/grocery", "/friends", "/profile", "/profile/inbox", "/profile/log", "/profile/graveyard", "/quests", "/shop"]) {
    assert.equal(loginDestination(route), route);
  }
});

test("falls back to Settings for unsupported or ambiguous destinations", () => {
  for (const route of [null, undefined, "/recipes", "https://example.com", "//example.com", "/pantry?redirect=elsewhere", "/%70antry", ["/pantry", "/friends"]]) {
    assert.equal(loginDestination(route), "/settings");
  }
});

test("resumes only a trade link with a lobby UUID after sign-in", () => {
  const lobby = "/trade/aa000000-0000-4000-8000-000000000001";
  assert.equal(loginDestination(lobby), lobby);
  for (const route of [`${lobby}/more`, `${lobby}?next=/settings`, "/trade/../settings", `/${lobby}`]) {
    assert.equal(loginDestination(route), "/settings");
  }
});
