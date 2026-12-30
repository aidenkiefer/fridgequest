import type { ReactNode } from "react";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { PixelImage } from "@/components/art/pixel-image";
import type { QuestCard } from "@/lib/quests/board";
import { currencyName, quests as catalog, type QuestCadence, type QuestId } from "@/lib/quests/catalog";
import { SectionTitle } from "./section-title";

const icons: Record<QuestId, `/art/${string}.png`> = {
  "cook-meal": "/art/nav/cooking.png",
  "quick-meal": "/art/status/expiring.png",
  "rescue-expiring": "/art/status/fresh.png",
  "cook-three": "/art/nav/profile.png",
};

type Quest = Pick<QuestCard, "id" | "cadence" | "title" | "target" | "reward"> &
  Partial<Pick<QuestCard, "progress" | "complete">>;

/** What the board always offers, shown while a cook's own progress loads. */
const offered: Quest[] = (Object.keys(catalog) as QuestId[]).map((id) => ({ id, ...catalog[id] }));

/** The full quest list. Leave out `quests` to show it without progress. */
export function QuestPanel({ quests = offered, action, note }: {
  quests?: readonly Quest[];
  action?: ReactNode;
  note?: ReactNode;
}) {
  return (
    <section aria-labelledby="home-quests" className="grid gap-3">
      <SectionTitle id="home-quests" title="Quests" action={action} />
      {note}
      <div className="grid items-start gap-3 sm:grid-cols-2">
        <QuestGroup title="Today" cadence="daily" quests={quests} tone="bg-[#ffe9a0]" />
        <QuestGroup title="This week" cadence="weekly" quests={quests} tone="bg-[#cfeefa]" />
      </div>
    </section>
  );
}

function QuestGroup({ title, cadence, quests, tone }: {
  title: string;
  cadence: QuestCadence;
  quests: readonly Quest[];
  tone: string;
}) {
  return (
    <div className="kitchen-card">
      <h3 className={`border-b-[3px] border-border px-3 py-1 font-[family-name:var(--font-display)] text-2xl leading-none ${tone}`}>
        {title}
      </h3>
      <ul className="divide-y-2 divide-border/15">
        {quests.filter((quest) => quest.cadence === cadence).map((quest) => <QuestRow key={quest.id} quest={quest} />)}
      </ul>
    </div>
  );
}

function QuestRow({ quest: { id, title, target, reward, progress, complete } }: { quest: Quest }) {
  return (
    <li className={`flex items-center gap-3 p-3 ${complete ? "bg-[#e6f6dc]" : ""}`}>
      <PixelImage src={icons[id]} width={32} />
      <div className="grid min-w-0 flex-1 gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <h4 className="leading-tight font-bold">{title}</h4>
          <span className="inline-flex shrink-0 items-center gap-1 font-bold">
            +{reward} <CrumbsIcon /><span className="sr-only">{currencyName}</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div aria-hidden="true" className="h-3 flex-1 overflow-hidden rounded-full border-2 border-border bg-card">
            <div className="h-full bg-[#4fb781]" style={{ width: `${Math.min(100, ((progress ?? 0) / target) * 100)}%` }} />
          </div>
          <p className="min-h-5 min-w-10 text-right text-sm font-bold text-muted">
            {progress === undefined ? null : complete ? "Done" : `${progress} of ${target}`}
          </p>
        </div>
      </div>
    </li>
  );
}
