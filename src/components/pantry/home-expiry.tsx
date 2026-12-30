"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { quietAction } from "@/components/kitchen-dialog";
import { localCalendarDate, watchLocalCalendarDate } from "@/lib/pantry/local-date";
import { freshness } from "./inventory";

export function HomeExpiry({ dates }: { dates: string[] }) {
  const today = useSyncExternalStore(watchLocalCalendarDate, localCalendarDate, () => "");
  if (!today) return null;
  const count = dates.filter((date) => {
    const status = freshness(date, today);
    return status === "today" || status === "soon";
  }).length;
  return count > 0 ? <Link href="/pantry" className={quietAction}>{count} pantry {count === 1 ? "item" : "items"} to use soon</Link> : null;
}
