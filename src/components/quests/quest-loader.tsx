"use client";

import { useEffect, useState } from "react";
import { loadBoard } from "@/app/quests/actions";
import { kitchenTimeZone, type QuestBoard } from "@/lib/quests/board";
import { QuestList, QuestNotice } from "./quest-board";

export function QuestLoader() {
  const [board, setBoard] = useState<QuestBoard | null | undefined>(undefined);

  useEffect(() => {
    loadBoard(kitchenTimeZone()).then(setBoard);
  }, []);

  if (board === undefined) {
    return <p role="status">Opening quests…</p>;
  }
  if (!board) {
    return (
      <QuestNotice
        title="Couldn’t open quests"
        body="Please refresh and try again."
        href="/quests"
        action="Try again"
      />
    );
  }
  return <QuestList board={board} />;
}
