"use client";

import { PixelImage } from "@/components/art/pixel-image";
import { button } from "@/components/friends/styles";
import { ItemSplash, rarityStyle } from "@/components/shop/item-splash";
import { cosmetics, type CosmeticId } from "@/lib/quests/catalog";
import type { Rarity } from "@/lib/quests/loot-box";
import { recycleRates, type RecycleSlots } from "@/lib/quests/recycling";

const plural: Record<Rarity, string> = { common: "Commons", uncommon: "Uncommons", rare: "Rares", legendary: "Legendaries", shiny: "Shinies" };
const single: Record<Rarity, string> = { common: "a Common", uncommon: "an Uncommon", rare: "a Rare", legendary: "a Legendary", shiny: "a Shiny" };

export const RecycleMark = () => <PixelImage src="/art/ui-kit/actions/recycle-pieces.png" width={32} />;

/** The slots under the inventory. Three pieces of one rarity fill them, five Rares, or three of one Legendary. */
export function Recycler({
  slots,
  rarity,
  over,
  working,
  message,
  warning,
  onTake,
  onRecycle,
}: {
  slots: RecycleSlots;
  /** The rarity of the pieces in the slots, once there is one. */
  rarity: Rarity | null;
  /** The slot under a dragged piece. */
  over: string | null;
  working: boolean;
  message: string;
  warning: string;
  onTake: (at: number) => void;
  onRecycle: () => void;
}) {
  const rate = rarity && rarity !== "shiny" ? recycleRates[rarity] : null;
  const left = slots.filter((id) => !id).length;
  const used = slots.find((id) => id !== null);
  const hint = !rarity || !rate || !used
    ? "Drag pieces of one rarity here, or tap them. 3 Commons make an Uncommon, 3 Uncommons make a Rare, and 5 Rares make a Legendary. 3 of the same Legendary make a Shiny, in a color you pick."
    : rarity === "legendary"
      ? left ? `3 of the same Legendary make a Shiny. Add ${left} more ${cosmetics[used].name}.` : "Ready! Next, pick your Shiny’s color."
    : left
      ? `${rate.uses} ${plural[rarity]} make ${single[rate.makes]}. Add ${left} more.`
      : `Ready! You’ll get a random ${rate.makes} hat or apron.`;

  return (
    <section
      id="recycler"
      data-drop="any"
      aria-label="Recycle pieces"
      className="z-10 mt-3 grid gap-3 rounded-2xl border-[3px] border-border bg-[#d5efd9] p-3 shadow-[0_4px_var(--border)] [@media(min-height:44rem)]:sticky [@media(min-height:44rem)]:bottom-[calc(6rem+env(safe-area-inset-bottom))]"
    >
      <ul className="flex flex-wrap justify-center gap-3 sm:gap-4">
        {slots.map((id, at) => {
          const lit = over === String(at) || (over === "any" && at === slots.indexOf(null));
          const place = "relative block aspect-square w-full overflow-hidden rounded-xl border-[3px]";
          return (
            <li key={at} className="w-[calc((100%-1.5rem)/3)] max-w-32 sm:w-[calc((100%-4rem)/5)]">
              {id && rarity ? (
                <button
                  type="button"
                  data-drop={at}
                  disabled={working}
                  aria-label={`Take out ${cosmetics[id].name}`}
                  className={`${place} cursor-pointer border-border hover:brightness-105 focus-visible:outline-offset-2 ${rarityStyle[rarity].art} ${working ? "motion-safe:animate-pulse" : ""}`}
                  onClick={() => onTake(at)}
                >
                  <span className="absolute inset-0 grid place-items-center"><ItemSplash id={id} /></span>
                  <span aria-hidden="true" className="absolute top-0 right-0 rounded-bl-md border-b-2 border-l-2 border-border bg-card p-1 text-foreground">
                    <svg viewBox="0 0 5 5" className="size-2.5" shapeRendering="crispEdges">
                      <path fill="currentColor" d="M0 0h1v1h1v1h1V1h1V0h1v1H4v1H3v1h1v1h1v1H4V4H3V3H2v1H1v1H0V4h1V3h1V2H1V1H0z" />
                    </svg>
                  </span>
                </button>
              ) : (
                <span
                  data-drop={at}
                  className={`${place} grid place-items-center border-dashed ${lit ? "border-border bg-[#fff1bf]" : "border-border/50 bg-card/70"}`}
                >
                  <span className="text-3xl font-bold text-border/40" aria-hidden="true">{at + 1}</span>
                  <span className="sr-only">Slot {at + 1} is empty</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <p role="status" className="text-center text-sm font-semibold sm:text-base">{message || hint}</p>
      {warning && <p className="text-center text-sm">{warning}</p>}
      <button type="button" className={`${button} w-full gap-2 justify-self-center bg-[#9be4be] sm:max-w-xs`} disabled={!rate || left > 0 || working} onClick={onRecycle}>
        <RecycleMark /> {working ? "Recycling…" : "Recycle"}
      </button>
    </section>
  );
}

/** The piece under the pointer while it is dragged. */
export function DragGhost({ id, rarity, ref }: { id: CosmeticId; rarity: Rarity; ref: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-50">
      <span className={`relative -mt-12 -ml-10 block size-20 -rotate-3 overflow-hidden rounded-xl border-[3px] border-border shadow-[0_6px_0_#44233659] ${rarityStyle[rarity].art}`}>
        <span className="absolute inset-0 grid place-items-center"><ItemSplash id={id} /></span>
      </span>
    </div>
  );
}
