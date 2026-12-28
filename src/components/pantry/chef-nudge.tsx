"use client";

import { useSyncExternalStore } from "react";
import { ChefAvatar } from "@/components/profile/chef-avatar";
import type { Chef } from "@/lib/profile/chef";
import { pantryNudge } from "@/lib/pantry/nudge";
import { localDate, type Ingredient, type PantryItem } from "./inventory";
import styles from "./pantry.module.css";

function watchDate(refresh: () => void) {
  const clock = window.setInterval(refresh, 60_000);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.clearInterval(clock);
    document.removeEventListener("visibilitychange", refresh);
  };
}

export function ChefNudge({
  chef,
  items,
  catalog,
}: {
  chef: Chef;
  items: readonly PantryItem[];
  catalog: readonly Ingredient[];
}) {
  const today = useSyncExternalStore(watchDate, localDate, () => null);
  const nudge = today
    ? pantryNudge(items, catalog, today)
    : { mood: "idle" as const, line: "Checking the shelves…" };

  return (
    <div className={styles.chefRow}>
      <div className={styles.chefFace}>
        <ChefAvatar chef={chef} mood={nudge.mood} className={styles.chefArt} />
      </div>
      <p className={styles.bubble} role="status" suppressHydrationWarning>
        {nudge.line}
      </p>
    </div>
  );
}
