import type { StepTimer } from "./timer";

type Snapshot = {
  now: number;
  timers: ReadonlyMap<number, StepTimer>;
};

export const emptyTimerSnapshot: Snapshot = { now: 0, timers: new Map() };

export function createTimerSession(
  onDone: (step: number) => void,
  notified = new Set<number>(),
) {
  let snapshot = emptyTimerSnapshot;
  let interval: ReturnType<typeof setInterval> | undefined;
  const listeners = new Set<() => void>();

  function publish(timers: Snapshot["timers"], now: number) {
    snapshot = { now, timers };
    for (const listener of listeners) listener();

    let running = false;
    for (const [step, timer] of timers) {
      if (!("deadline" in timer)) continue;
      if (timer.deadline > now) {
        running = true;
      } else if (!notified.has(step)) {
        notified.add(step);
        onDone(step);
      }
    }
    if (running && interval === undefined) {
      interval = setInterval(() => publish(snapshot.timers, Date.now()), 250);
    } else if (!running && interval !== undefined) {
      clearInterval(interval);
      interval = undefined;
    }
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setTimers(timers: Snapshot["timers"]) {
      for (const step of notified) {
        if (snapshot.timers.get(step) !== timers.get(step)) notified.delete(step);
      }
      publish(timers, Date.now());
    },
  };
}
