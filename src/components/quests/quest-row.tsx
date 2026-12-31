import { PixelImage } from "@/components/art/pixel-image";
import type { QuestCard } from "@/lib/quests/board";
import { questShape, type QuestCadence, type QuestShape } from "@/lib/quests/shapes";
import { QuestReward } from "./quest-reward";

/** Dailies are green, weeklies blue and specials light purple, wherever they show. */
export const cadenceStyle: Record<QuestCadence, { title: string; tone: string; bar: string }> = {
  daily: { title: "Today", tone: "bg-[#c4ebc6]", bar: "bg-[#4fb781]" },
  weekly: { title: "This week", tone: "bg-[#cfeefa]", bar: "bg-[#4f9fd0]" },
  special: { title: "Special", tone: "bg-[#e4d4f4]", bar: "bg-[#9b7ad1]" },
};

export const shapeIcon = (shape: QuestShape | null) => questShape(shape ?? "cook-meals").icon;

/** "Feb 3" from a calendar date, the same in every time zone. */
export const questDay = (date: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

/** Leave out `progress` to show a quest nobody has started. */
export function QuestRow({ quest: { shape, cadence, title, target, pay, complete, endsOn }, progress }: {
  quest: Omit<QuestCard, "id" | "progress" | "fromLastMeal">;
  progress?: number;
}) {
  return (
    <div className={`flex h-full items-center gap-3 p-3 ${complete ? cadenceStyle[cadence].tone : ""}`}>
      <PixelImage src={shapeIcon(shape)} width={32} />
      <div className="grid min-w-0 flex-1 gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <h4 className="min-w-0 leading-tight font-bold wrap-anywhere">{title}</h4>
          <QuestReward pay={pay} />
        </div>
        <div className="flex items-center gap-2">
          <div aria-hidden="true" className="h-3 flex-1 overflow-hidden rounded-full border-2 border-border bg-card">
            <div className={`h-full ${cadenceStyle[cadence].bar}`} style={{ width: `${Math.min(100, ((progress ?? 0) / target) * 100)}%` }} />
          </div>
          <p className="min-h-5 min-w-10 text-right text-sm font-bold text-muted">
            {progress === undefined ? null : complete ? "Done" : `${progress} of ${target}`}
          </p>
        </div>
        {endsOn && !complete && <p className="text-sm font-semibold text-muted">Ends {questDay(endsOn)}</p>}
      </div>
    </div>
  );
}
