import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { ItemSplash, rarityStyle } from "@/components/shop/item-splash";
import { LootBoxTile } from "@/components/shop/loot-box-art";
import { isCosmeticId } from "@/lib/quests/catalog";
import { isShiny } from "@/lib/quests/shinies";
import type { TradeKind } from "@/lib/trade/types";

export function TradeArt({ kind, artId }: { kind: TradeKind; artId: string }) {
  return (
    <span aria-hidden="true" className={`relative grid size-10 shrink-0 place-items-center overflow-hidden rounded ${isShiny(artId) ? `border-2 ${rarityStyle.shiny.art}` : "bg-[#fff1bf]"}`}>
      {kind === "crumbs" ? <CrumbsIcon size={32} />
        : kind === "crate" ? <LootBoxTile id={artId} className="w-[90%]" />
        : isCosmeticId(artId) ? <ItemSplash id={artId} /> : <span>✦</span>}
    </span>
  );
}
