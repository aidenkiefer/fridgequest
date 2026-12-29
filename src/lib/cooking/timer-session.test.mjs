import assert from "node:assert/strict";
import { test } from "node:test";
import { createTimerSession } from "./timer-session.ts";
import { remainingMs, toggleTimer } from "./timer.ts";

test("a recipe timer counts down and notifies once while its card is unmounted", (t) => {
  t.mock.timers.enable({ apis: ["Date", "setInterval"], now: 1000 });
  const done = [];
  const session = createTimerSession((step) => done.push(step));
  const otherRecipe = createTimerSession(() => assert.fail("another recipe rang"));
  const unsubscribe = session.subscribe(() => {});
  session.setTimers(new Map([[0, toggleTimer(undefined, 2, Date.now())]]));
  unsubscribe();

  t.mock.timers.tick(750);
  const { now, timers } = session.getSnapshot();
  assert.equal(remainingMs(timers.get(0), now), 1250);
  assert.equal(otherRecipe.getSnapshot().timers.size, 0);

  t.mock.timers.tick(1250);
  assert.deepEqual(done, [0]);
  t.mock.timers.tick(4000);
  assert.deepEqual(done, [0]);
  session.setTimers(new Map([[0, toggleTimer(undefined, 1, Date.now())]]));
  t.mock.timers.tick(1000);
  assert.deepEqual(done, [0, 0]);
});

test("paused timers and resets survive navigation without a stray notification", (t) => {
  t.mock.timers.enable({ apis: ["Date", "setInterval"], now: 1000 });
  const session = createTimerSession(() => assert.fail("unexpected notification"));
  const started = toggleTimer(undefined, 2, Date.now());
  session.setTimers(new Map([[0, started]]));
  t.mock.timers.tick(750);
  const paused = toggleTimer(started, 2, Date.now());
  session.setTimers(new Map([[0, paused]]));
  t.mock.timers.tick(5000);
  assert.deepEqual(session.getSnapshot().timers.get(0), { pausedMs: 1250 });

  session.setTimers(new Map([[0, toggleTimer(paused, 2, Date.now())]]));
  session.setTimers(new Map());
  t.mock.timers.tick(5000);
  assert.equal(session.getSnapshot().timers.size, 0);
});
