import assert from "node:assert/strict";
import { test } from "node:test";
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
