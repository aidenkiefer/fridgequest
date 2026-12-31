import Link from "next/link";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { ItemSplash } from "@/components/shop/item-splash";
import { LootBoxTile } from "@/components/shop/loot-box-art";
import type { QuestPay } from "@/lib/quests/board";
import { cosmetics, currencyName, type CosmeticId } from "@/lib/quests/catalog";
import { kitchenWall } from "@/lib/quests/kitchen-wall";

function PieceThumb({ id }: { id: CosmeticId }) {
  if (cosmetics[id].slot === "background") {
    return <span aria-hidden="true" className="size-6 shrink-0 rounded border-2 border-border" style={kitchenWall(id)} />;
  }
  return <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center"><ItemSplash id={id} /></span>;
}

/** What a quest pays, or paid. A piece that was won links to the inventory. */
export function QuestReward({ pay }: { pay: QuestPay }) {
  if (pay.kind === "crumbs") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 font-bold">
        +{pay.amount} <CrumbsIcon /><span className="sr-only">{currencyName}</span>
      </span>
    );
  }
  if (pay.kind === "surprise") return <span className="max-w-24 text-right leading-tight font-bold">{pay.name}</span>;
  const look = "inline-flex max-w-36 items-center gap-1.5 leading-tight font-bold";
  if (pay.kind === "box") {
    return <span className={look}><LootBoxTile id={pay.id} className="w-9 shrink-0 overflow-hidden" />{pay.name}</span>;
  }
  const piece = <><PieceThumb id={pay.id} />{cosmetics[pay.id].name}</>;
  return pay.won
    ? <Link href="/profile#inventory" className={`${look} underline underline-offset-2`}>{piece}</Link>
    : <span className={look}>{piece}</span>;
}
