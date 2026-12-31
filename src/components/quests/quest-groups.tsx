import type { ReactNode } from "react";
import type { QuestCard } from "@/lib/quests/board";
import { cadences, type QuestCadence } from "@/lib/quests/shapes";
import { QuestRow, cadenceStyle } from "./quest-row";

function Group({ cadence, children }: { cadence: QuestCadence; children: ReactNode }) {
  return (
    <div className={`kitchen-card ${cadence === "special" ? "sm:col-span-2" : ""}`}>
      <h3 className={`border-b-[3px] border-border px-3 py-1 font-[family-name:var(--font-display)] text-2xl leading-none ${cadenceStyle[cadence].tone}`}>
        {cadenceStyle[cadence].title}
      </h3>
      <ul className={`divide-y-2 divide-border/15 ${cadence === "special" ? "sm:has-[li:nth-child(2)]:grid sm:has-[li:nth-child(2)]:grid-cols-2 sm:has-[li:nth-child(2)]:divide-y-0" : ""}`}>{children}</ul>
    </div>
  );
}

/** Every quest by how often it comes back. Leave out `quests` while they load. */
export function QuestGroups({ quests, showProgress = true }: { quests?: readonly QuestCard[]; showProgress?: boolean }) {
  if (!quests) {
    return (
      <div role="status" aria-label="Loading quests" className="grid items-start gap-3 sm:grid-cols-2">
        {([["daily", 2], ["weekly", 3]] as const).map(([cadence, rows]) => (
          <Group key={cadence} cadence={cadence}>
            {Array.from({ length: rows }, (_, i) => (
              <li key={i} aria-hidden="true" className="flex h-[4.75rem] items-center gap-3 p-3">
                <span className="size-8 rounded-lg bg-border/10" />
                <span className="grid flex-1 gap-2"><span className="h-4 w-3/4 rounded bg-border/10" /><span className="h-3 rounded-full bg-border/10" /></span>
              </li>
            ))}
          </Group>
        ))}
      </div>
    );
  }
  if (!quests.length) return <p className="kitchen-card p-4 font-semibold">No quests right now. Check back soon.</p>;
  return (
    <div className="grid items-start gap-3 sm:grid-cols-2">
      {cadences.map((cadence) => {
        const group = quests.filter((quest) => quest.cadence === cadence);
        if (!group.length) return null;
        return (
          <Group key={cadence} cadence={cadence}>
            {group.map((quest) => (
              <li key={quest.id}><QuestRow quest={quest} progress={showProgress ? quest.progress : undefined} /></li>
            ))}
          </Group>
        );
      })}
    </div>
  );
}
