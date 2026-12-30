import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import type { QuestBoard } from "@/lib/quests/board";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { currencyName, isQuestId, quests } from "@/lib/quests/catalog";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const card =
  "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";
const button = `${pixel.className} inline-flex min-h-12 items-center justify-center rounded-xl border-[3px] border-border px-4 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none`;

export function QuestNotice({
  title,
  body,
  href,
  action,
}: {
  title: string;
  body: string;
  href: string;
  action: string;
}) {
  return (
    <section
      className={`${card} mx-auto flex w-full max-w-md flex-col items-center gap-3 px-6 py-10 text-center`}
    >
      <h1 className={`${pixel.className} text-4xl`}>{title}</h1>
      <p className="max-w-sm text-lg">{body}</p>
      <Link href={href} className={`${button} mt-2 bg-[#ffbf69]`}>
        {action}
      </Link>
    </section>
  );
}

export function QuestList({ board }: { board: QuestBoard }) {
  const daily = board.quests.filter((quest) => quest.cadence === "daily");
  const weekly = board.quests.filter((quest) => quest.cadence === "weekly");

  return (
    <section className="mx-auto grid w-full max-w-3xl gap-4">
      <header className={`${card} flex flex-wrap items-center justify-between gap-3 bg-[#ffe9a0] p-4 sm:p-5`}>
        <div>
          <p className="font-mono text-sm font-bold tracking-widest text-muted uppercase">
            Kitchen quests
          </p>
          <h1 className={`${pixel.className} text-4xl sm:text-5xl`}>Quests</h1>
        </div>
        <p
          className={`${pixel.className} flex items-center gap-2 rounded-xl border-[3px] border-border bg-card px-3 py-2 text-2xl`}
        >
          <CrumbsIcon size={32} />
          {board.crumbs} {currencyName}
        </p>
      </header>

      <QuestGroup title="Today" quests={daily} />
      <QuestGroup title="This week" quests={weekly} />

      <details className={`${card} p-4`}>
        <summary className="cursor-pointer font-bold">Recent Crumb activity</summary>
        {board.activity.length ? (
          <ul className="mt-3 divide-y divide-border/30">
            {board.activity.map((entry) => (
              <li key={`${entry.source}/${entry.event_key}`} className="flex justify-between gap-3 py-2">
                <span>{activityLabel(entry.source, entry.event_key)}</span>
                <span className="shrink-0 font-mono font-bold">
                  {entry.amount_hundredths > 0 ? "+" : ""}
                  {entry.amount_hundredths / 100}
                </span>
              </li>
            ))}
          </ul>
        ) : <p className="mt-3 text-muted">Your earnings and purchases will show up here.</p>}
      </details>

      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/shop" className={`${button} bg-[#9be4be]`}>
          Cosmetic shop
        </Link>
        <Link href="/recipes" className={`${button} bg-[#ffbf69]`}>
          Cook a meal
        </Link>
      </div>
    </section>
  );
}

function activityLabel(source: string, eventKey: string) {
  const quest = eventKey.split("/")[0];
  if (source === "quest" && isQuestId(quest)) return quests[quest].title;
  switch (source) {
    case "opening_balance": return "Balance carried forward";
    case "meal": return "Meal logged";
    case "post": return "Meal shared";
    case "streak": return eventKey.endsWith("/7") ? "7-day cooking streak" : "3-day cooking streak";
    case "shop": return "Cosmetic purchase";
    case "crate": return "Loot box";
    default: return "Crumb activity";
  }
}

function QuestGroup({
  title,
  quests,
}: {
  title: string;
  quests: QuestBoard["quests"];
}) {
  return (
    <section className="grid gap-3">
      <h2 className={`${pixel.className} text-3xl`}>{title}</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {quests.map((quest) => (
          <li key={quest.id}>
            <article className={`${card} grid gap-2 p-4`}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-bold">{quest.title}</h3>
                <span className="shrink-0 font-mono text-sm font-bold">
                  +{quest.reward}
                </span>
              </div>
              <div
                className="h-3 overflow-hidden rounded-full border-2 border-border bg-[#fffdf5]"
                aria-hidden="true"
              >
                <div
                  className="h-full bg-[#4fb781]"
                  style={{
                    width: `${Math.min(100, (quest.progress / quest.target) * 100)}%`,
                  }}
                />
              </div>
              <p className="text-sm font-semibold text-muted">
                {quest.complete
                  ? "Quest complete"
                  : `${quest.progress} of ${quest.target}`}
              </p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
