import type { ComponentProps, ReactNode } from "react";
import { QuestGroups } from "@/components/quests/quest-groups";
import { SectionTitle } from "./section-title";

/** Home's quest list. Leave out `quests` while they load, or pass only a note when they can't. */
export function QuestPanel({ action, note, ...groups }: ComponentProps<typeof QuestGroups> & { action?: ReactNode; note?: ReactNode }) {
  return (
    <section aria-labelledby="home-quests" className="grid gap-3">
      <SectionTitle id="home-quests" title="Quests" action={action} />
      {note || <QuestGroups {...groups} />}
    </section>
  );
}
