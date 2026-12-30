import { CrumbsIcon } from "@/components/art/crumbs-icon";
import type { ShopItem } from "@/lib/quests/board";
import { ItemSplash, rarityStyle } from "./item-splash";

export function ShopOffers({
  items,
  balance,
  pending,
  pixelClass,
  onPreview,
  onBuy,
  onWear,
}: {
  items: readonly ShopItem[];
  balance: number;
  pending: boolean;
  pixelClass: string;
  onPreview: (item: ShopItem) => void;
  onBuy: (item: ShopItem) => void;
  onWear: (item: ShopItem) => void;
}) {
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:gap-4">
      {items.map((item, index) => {
        const label = item.owned ? item.name : `${item.rarity} ${item.slot}, offer ${index + 1}`;
        const style = rarityStyle[item.rarity];
        return (
          <li key={item.id} className="min-w-0">
            <article className="grid overflow-hidden rounded-xl border-[3px] border-border bg-card shadow-[0_3px_var(--border)]">
              <button
                type="button"
                aria-label={`Try on ${label}`}
                aria-haspopup="dialog"
                className={`relative grid h-[clamp(5.5rem,26vw,10rem)] w-full cursor-pointer place-items-center overflow-hidden focus-visible:-outline-offset-4 ${style.art}`}
                onClick={() => onPreview(item)}
              >
                <span className="absolute size-[64%] rotate-45 rounded-sm bg-current opacity-60" aria-hidden="true" />
                <ItemSplash id={item.id} />
              </button>
              <p className={`${pixelClass} border-y-2 border-border py-0.5 text-center text-sm leading-5 tracking-wide uppercase ${style.label}`}>
                {item.rarity}
              </p>
              <button
                type="button"
                aria-label={item.owned ? `Wear ${label}` : `Buy ${label} for ${item.price} Crumbs`}
                className={`${pixelClass} m-1.5 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border-2 border-border text-xl leading-none shadow-[0_2px_var(--border)] enabled:cursor-pointer enabled:hover:brightness-105 enabled:active:translate-y-0.5 enabled:active:shadow-none disabled:bg-[#ede0cd] disabled:text-[#6a5752] ${item.owned ? "bg-[#b7e8bb]" : "bg-[#ffd476]"}`}
                disabled={pending || (!item.owned && balance < item.price)}
                onClick={() => item.owned ? onWear(item) : onBuy(item)}
              >
                {item.owned ? "Wear" : <>{item.price} <CrumbsIcon /></>}
              </button>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
