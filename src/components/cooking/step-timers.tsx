import { useSearchParams } from "next/navigation";
import { useCallback, useRef, useSyncExternalStore } from "react";
import { PixelImage } from "@/components/art/pixel-image";
import { formatTime, remainingMs, toggleTimer } from "@/lib/cooking/timer";
import { createTimerSession, emptyTimerSnapshot } from "@/lib/cooking/timer-session";
import { showKitchenNotification } from "@/lib/notifications/browser";
import { timerDoneCopy } from "@/lib/notifications/copy";
import { button } from "./styles";

// The client module outlives the cooking route during in-app navigation.
const sessions = new Map<string, ReturnType<typeof createTimerSession>>();

export function resetCookingTimers(recipeId: string) {
  sessions.get(recipeId)?.setTimers(new Map());
}

export function StepTimers({
  step,
  seconds,
  goTo,
  recipeTitle,
  onTimerActivity,
}: {
  step: number;
  seconds?: number | null;
  goTo: (index: number) => void;
  recipeTitle?: string;
  onTimerActivity?: () => void;
}) {
  const recipeId = useSearchParams().get("recipe") ?? "";
  const getSnapshot = useCallback(
    () => sessions.get(recipeId)?.getSnapshot() ?? emptyTimerSnapshot,
    [recipeId],
  );
  const subscribe = useCallback(
    (listener: () => void) => {
      let session = sessions.get(recipeId);
      if (!session) {
        session = createTimerSession((index) => {
          const copy = timerDoneCopy(index + 1, recipeTitle);
          void showKitchenNotification({
            ...copy,
            tag: `timer-${recipeId}-${index}`,
          }).catch(() => {});
        }, notified.current);
        sessions.set(recipeId, session);
      }
      return session.subscribe(listener);
    },
    [recipeId, recipeTitle],
  );
  const { timers, now } = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => emptyTimerSnapshot,
  );
  const setTimers = (next: typeof timers) => sessions.get(recipeId)?.setTimers(next);
  const notified = useRef(new Set<number>());
  const startButton = useRef<HTMLButtonElement>(null);
  const entries = Array.from(timers);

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
            <span className="flex items-center gap-2 font-mono font-bold">
              <PixelImage src="/art/ui-kit/actions/timer.png" width={32} />
              {timer && "pausedMs" in timer ? "Paused" : "Step timer"}
            </span>
            <span role="timer" className="font-mono text-3xl font-black">
              {formatTime(timer ? left : seconds * 1000)}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 min-[360px]:grid-cols-[3fr_2fr] pb-1">
            <button
              ref={startButton}
              type="button"
              className={`${button} gap-1 bg-[#ffcc73] px-1!`}
              onClick={() => {
                const at = Date.now();
                if (
                  typeof Notification !== "undefined" &&
                  Notification.permission === "default"
                ) {
                  void Notification.requestPermission();
                }
                const next = toggleTimer(left ? timer : undefined, seconds, at);
                setTimers(new Map(timers).set(step, next));
                onTimerActivity?.();
              }}
            >
              <PixelImage src={`/art/ui-kit/actions/${label === "Pause" ? "timer-pause" : "timer-start"}.png`} width={32} className="max-[359px]:hidden" />
              {label}
            </button>
            <button
              type="button"
              className={`${button} bg-card`}
              disabled={!timer}
              onClick={() => {
                // Reset disables itself, which would drop keyboard focus.
                startButton.current?.focus();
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
          <p className="flex items-center gap-2 rounded-xl bg-[#ffcebd] p-3 font-bold" key={index}>
            <PixelImage src="/art/ui-kit/actions/timer-done.png" width={32} />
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
