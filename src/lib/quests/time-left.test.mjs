import assert from "node:assert/strict";
import { test } from "node:test";
import { timeLeft } from "./time-left.ts";

test("the reset timer counts days and hours, never minutes", () => {
  const hour = 3_600_000;
  assert.equal(timeLeft(107 * hour + 59 * 60_000), "4 days 11 hours");
  assert.equal(timeLeft(25 * hour), "1 day 1 hour");
  assert.equal(timeLeft(48 * hour), "2 days");
  assert.equal(timeLeft(5 * hour), "5 hours");
  assert.equal(timeLeft(hour - 1), "less than an hour");
  assert.equal(timeLeft(-hour), "less than an hour");
});
