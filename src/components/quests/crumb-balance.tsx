import type { ReactNode } from "react";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { KitchenDialog } from "@/components/kitchen-dialog";
import type { QuestBoard } from "@/lib/quests/board";
import { currencyName } from "@/lib/quests/catalog";

export function CrumbBalance({
  crumbs,
  activity,
  titles,
  buttonClass = "inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-border bg-card px-3 text-lg font-bold",
  buttonText,
}: Pick<QuestBoard, "crumbs" | "activity"> & {
  /** Quest names by id. */
  titles: QuestBoard["questTitles"];
  buttonClass?: string;
  buttonText?: ReactNode;
}) {
  return (
    <KitchenDialog title="Crumb balance"
      buttonLabel={`${crumbs} ${currencyName}, view recent activity`}
      buttonClass={buttonClass}
      buttonText={buttonText ?? <><CrumbsIcon size={16} /> {crumbs} {currencyName}</>}>
      <p className="text-lg font-bold">{crumbs} {currencyName} available</p>
      <section>
        <h3 className="font-bold">Recent Crumb activity</h3>
        {activity.length ? (
          <ul className="divide-y divide-border/20">
            {activity.map((entry) => (
              <li key={`${entry.source}/${entry.event_key}`} className="flex items-center justify-between gap-2 py-2">
                <span>{activityLabel(entry.source, entry.event_key, titles)}</span>
                <span className="shrink-0 font-mono font-bold">
                  {entry.amount_hundredths > 0 ? "+" : ""}{entry.amount_hundredths / 100}
                </span>
              </li>
            ))}
          </ul>
        ) : <p className="mt-2 text-muted">Your earnings and purchases will appear here.</p>}
      </section>
    </KitchenDialog>
  );
}

function activityLabel(source: string, eventKey: string, titles: QuestBoard["questTitles"]) {
  switch (source) {
    case "quest": return titles[eventKey.split("/")[0]] ?? "Quest";
    case "opening_balance": return "Balance carried forward";
    case "meal": return "Meal logged";
    case "post": return "Meal shared";
    case "streak": return eventKey.endsWith("/7") ? "7-day cooking streak" : "3-day cooking streak";
    case "shop": return "Cosmetic purchase";
    case "crate": return "Loot box";
    case "trade": return eventKey.endsWith(":sent") ? "Trade sent" : "Trade received";
    case "admin": return "FridgeQuest adjustment";
    default: return "Crumb activity";
  }
}
