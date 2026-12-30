"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loadBoard } from "@/app/quests/actions";
import { kitchenTimeZone } from "@/lib/quests/board";
import { QuestPanel } from "./quest-panel";

/** A cook's first board saves their time zone, which only the browser knows. */
export function QuestStarter() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    loadBoard(kitchenTimeZone()).then(
      (board) => {
        if (!active) return;
        if (board) router.refresh();
        else setFailed(true);
      },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [router]);

  return <QuestPanel note={failed && <p role="alert">Couldn’t load your progress. Refresh to try again.</p>} />;
}
