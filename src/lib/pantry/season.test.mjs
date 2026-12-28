import assert from "node:assert/strict";
import test from "node:test";
import { seasonFor, seasonMarks } from "./season.ts";

test("season follows the local calendar month", () => {
  assert.equal(seasonFor(new Date(2026, 11, 28)), "winter");
  assert.equal(seasonFor(new Date(2026, 0, 1)), "winter");
  assert.equal(seasonFor(new Date(2026, 2, 20)), "spring");
  assert.equal(seasonFor(new Date(2026, 6, 4)), "summer");
  assert.equal(seasonFor(new Date(2026, 9, 12)), "autumn");
});

test("each season has a pantry mark", () => {
  assert.equal(seasonMarks.winter, "Snowflake");
  assert.equal(seasonMarks.autumn, "Leaf");
});
