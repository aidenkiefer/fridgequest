import assert from "node:assert/strict";
import { test } from "node:test";
import { loginDestination } from "./login-destination.ts";

test("returns the cook to a supported sign-in destination", () => {
  for (const route of ["/pantry", "/pantry/setup", "/grocery", "/friends", "/profile", "/profile/log", "/profile/graveyard", "/quests", "/shop"]) {
    assert.equal(loginDestination(route), route);
  }
});

test("falls back to Settings for unsupported or ambiguous destinations", () => {
  for (const route of [null, undefined, "/recipes", "https://example.com", "//example.com", "/pantry?redirect=elsewhere", "/%70antry", ["/pantry", "/friends"]]) {
    assert.equal(loginDestination(route), "/settings");
  }
});
