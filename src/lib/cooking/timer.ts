// No entry means the step timer hasn't started (or was reset).
export type StepTimer = { deadline: number } | { pausedMs: number };

export function remainingMs(timer: StepTimer, now: number) {
  return "deadline" in timer
    ? Math.max(0, timer.deadline - now)
    : timer.pausedMs;
}

export function toggleTimer(
  timer: StepTimer | undefined,
  seconds: number,
  now: number,
): StepTimer {
  if (!timer) return { deadline: now + seconds * 1000 };
  // A click on Pause at the deadline must not silently start another timer.
  if (remainingMs(timer, now) === 0) return timer;
  if ("deadline" in timer) return { pausedMs: remainingMs(timer, now) };
  return { deadline: now + timer.pausedMs };
}

export function formatTime(ms: number) {
  const seconds = Math.ceil(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  const digits = [Math.floor(seconds / 60) % 60, seconds % 60];
  if (hours) digits.unshift(hours);
  return digits.map((n) => String(n).padStart(2, "0")).join(":");
}
