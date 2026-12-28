import assert from "node:assert/strict";
import { test } from "node:test";
import {
  completeMealResult,
  parseCompleteMealRequest,
} from "./complete.ts";
import { getCookingRecipe } from "./recipe.ts";
import { formatTime, remainingMs, toggleTimer } from "./timer.ts";

test("look up only one nonblank recipe ID; never fall back to another recipe", async () => {
  for (const id of [undefined, "", " ", ["first", "other"]]) {
    assert.equal(await getCookingRecipe(id, assert.fail), null);
  }
  assert.equal(await getCookingRecipe("first", async () => null), null);
  assert.equal(
    await getCookingRecipe("first", async () => ({ id: "first", steps: [] })),
    null,
  );
  assert.equal(
    await getCookingRecipe("first", async () => ({ id: "other", steps: [{}] })),
    null,
  );
});

test("preserve the reader's step order and optional timers", async () => {
  const id = "rice & beans";
  const steps = [
    { instruction: "Stir", timer_seconds: null },
    { instruction: "Cover", timer_seconds: 30 },
    { instruction: "Serve", timer_seconds: null },
  ];
  const result = await getCookingRecipe(id, async (key) => ({
    id: key,
    steps,
  }));
  assert.deepEqual(result, { id, steps });
});

test("pausing freezes fractional seconds while another step continues", () => {
  const first = toggleTimer(undefined, 10, 100);
  const second = toggleTimer(undefined, 20, 500);
  const paused = toggleTimer(first, 10, 1650);
  assert.equal(remainingMs(paused, 20500), 8450);
  assert.equal(remainingMs(second, 20500), 0);
  const resumed = toggleTimer(paused, 10, 20600);
  assert.equal(remainingMs(resumed, 29049), 1);
  assert.equal(remainingMs(resumed, 29050), 0);
  assert.equal(remainingMs(resumed, 90000), 0);
  assert.equal(remainingMs(toggleTimer(resumed, 10, 90000), 90000), 0);
});

test("countdowns round up until expiry and support hour-long steps", () => {
  assert.equal(formatTime(0), "00:00");
  assert.equal(formatTime(1), "00:01");
  assert.equal(formatTime(59999), "01:00");
  assert.equal(formatTime(3661000), "01:01:01");
});

test("accept only a recipe, request UUID, kitchen time zone, and optional photo path", () => {
  const valid = {
    recipeId: "f0000000-0000-4000-8000-000000000001",
    requestId: "30000000-0000-4000-8000-000000000001",
    timeZone: "America/Chicago",
  };
  assert.deepEqual(parseCompleteMealRequest(valid), valid);
  assert.deepEqual(
    parseCompleteMealRequest({
      ...valid,
      photoPath: "10000000-0000-4000-8000-000000000001/dish.jpg",
    }),
    { ...valid, photoPath: "10000000-0000-4000-8000-000000000001/dish.jpg" },
  );
  assert.equal(parseCompleteMealRequest({ ...valid, recipeId: "eggs" }), null);
  assert.equal(parseCompleteMealRequest({ ...valid, requestId: "" }), null);
  assert.equal(parseCompleteMealRequest({ ...valid, timeZone: "UTC+48 extra" }), null);
  assert.equal(
    parseCompleteMealRequest({ ...valid, photoPath: "../secret.jpg" }),
    null,
  );
});

test("map a shortage separately from a saved meal UUID", () => {
  assert.equal(
    completeMealResult(null, { message: "insufficient_pantry" }),
    "insufficient_pantry",
  );
  assert.equal(
    completeMealResult("ed4491f7-29ee-4164-861a-1137e31a61d8", null),
    "saved",
  );
  assert.equal(completeMealResult(null, { message: "authentication_required" }), "error");
  assert.equal(completeMealResult("not-a-meal", null), "error");
});
