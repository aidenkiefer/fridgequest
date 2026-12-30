import Link from "next/link";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import type { QuestCard } from "@/lib/quests/board";
import { cosmetics, currencyName } from "@/lib/quests/catalog";
import { kitchenWall } from "@/lib/quests/kitchen-wall";

/** What a quest pays: crumbs, or a random kitchen background and then the one won. */
export function QuestReward({ reward, prize }: Pick<QuestCard, "reward"> & Partial<Pick<QuestCard, "prize">>) {
  if (prize) {
    return (
      <Link href="/profile#inventory" className="inline-flex items-center gap-1.5 font-bold underline underline-offset-2">
        <span aria-hidden="true" className="size-6 shrink-0 rounded border-2 border-border" style={kitchenWall(prize)} />
        {cosmetics[prize].name}
      </Link>
    );
  }
  if (!reward) return <span className="max-w-24 text-right leading-tight font-bold">Random background</span>;
  return (
    <span className="inline-flex shrink-0 items-center gap-1 font-bold">
      +{reward} <CrumbsIcon /><span className="sr-only">{currencyName}</span>
    </span>
  );
}
