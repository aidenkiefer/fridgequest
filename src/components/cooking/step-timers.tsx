import { useEffect, useRef, useState } from "react";
import {
  formatTime,
  remainingMs,
  toggleTimer,
  type StepTimer,
} from "@/lib/cooking/timer";
import { showKitchenNotification } from "@/lib/notifications/browser";
import { timerDoneCopy } from "@/lib/notifications/copy";
import { button } from "./styles";

export function StepTimers({
  step,
  seconds,
  goTo,
  recipeTitle,
}: {
  step: number;
  seconds?: number | null;
  goTo: (index: number) => void;
  recipeTitle?: string;
}) {
  const [timers, setTimers] = useState(() => new Map<number, StepTimer>());
  const [now, setNow] = useState(0);
  const notified = useRef(new Set<number>());
  const entries = Array.from(timers);
  const running = entries.some(
    ([, timer]) => "deadline" in timer && timer.deadline > now,
  );

  // One clock for all cards. Recompute from deadlines after a throttled tab.
  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    const interval = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [running]);

  useEffect(() => {
    for (const [index, timer] of timers) {
      if (remainingMs(timer, now) !== 0 || notified.current.has(index)) continue;
      notified.current.add(index);
      const copy = timerDoneCopy(index + 1, recipeTitle);
      void showKitchenNotification({ ...copy, tag: `timer-${index}` });
    }
  }, [now, recipeTitle, timers]);

  const timer = timers.get(step);
  const left = timer ? remainingMs(timer, now) : 0;
  const expired = entries.filter(([, t]) => remainingMs(t, now) === 0);
  const label = !timer
    ? "Start"
    : !left
      ? "Restart"
      : "deadline" in timer
        ? "Pause"
        : "Resume";

  return (
    <>
      {seconds && seconds > 0 ? (
        <div className="rounded-2xl border-[3px] border-border bg-[#d6eff8] p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2">
            <span className="font-mono font-bold">
              {timer && "pausedMs" in timer ? "Paused" : "Step timer"}
            </span>
            <span role="timer" className="font-mono text-3xl font-black">
              {formatTime(timer ? left : seconds * 1000)}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 pb-1">
            <button
              type="button"
              className={`${button} bg-[#ffcc73]`}
              onClick={() => {
                const at = Date.now();
                setNow(at);
                if (
                  typeof Notification !== "undefined" &&
                  Notification.permission === "default"
                ) {
                  void Notification.requestPermission();
                }
                notified.current.delete(step);
                const next = toggleTimer(left ? timer : undefined, seconds, at);
                setTimers(new Map(timers).set(step, next));
              }}
            >
              {label}
            </button>
            <button
              type="button"
              className={`${button} bg-card`}
              disabled={!timer}
              onClick={() => {
                const next = new Map(timers);
                next.delete(step);
                setTimers(next);
              }}
            >
              Reset
            </button>
          </div>
        </div>
      ) : null}
      <div role="alert" className="space-y-2 empty:hidden">
        {expired.map(([index]) => (
          <p className="rounded-xl bg-[#ffcebd] p-3 font-bold" key={index}>
            Time’s up for step {index + 1}!
          </p>
        ))}
      </div>
      {entries.map(
        ([index, other]) =>
          index !== step && (
            <button
              type="button"
              key={index}
              className={`${button} bg-[#d6eff8]`}
              onClick={() => goTo(index)}
            >
              Step {index + 1} · {"pausedMs" in other && "Paused "}
              {formatTime(remainingMs(other, now))}
            </button>
          ),
      )}
    </>
  );
}
