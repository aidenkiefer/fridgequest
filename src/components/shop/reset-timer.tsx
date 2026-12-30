"use client";

import { useEffect, useState } from "react";
import { timeLeft } from "@/lib/quests/time-left";

/** Days and hours until the shop changes. */
export function ResetTimer({ at }: { at: string }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(clock);
  }, []);

  return (
    <time dateTime={at} className="text-sm font-semibold text-muted">
      Resets in {timeLeft(Date.parse(at) - now)}
    </time>
  );
}
