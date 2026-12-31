import { CrumbsIcon } from "@/components/art/crumbs-icon";
import type { LootBox } from "@/lib/quests/loot-box";
import { LootBoxSplash } from "./loot-box-art";

/** One box for sale. It goes to the inventory unopened, to open or gift from there. */
export function LootBoxCard({
  box,
  disabled,
  pixelClass,
  onBuy,
}: {
  box: LootBox;
  disabled: boolean;
  pixelClass: string;
  onBuy: () => void;
}) {
  return (
    <article className="grid justify-items-center gap-3 rounded-2xl border-[3px] border-border bg-[#ffe9a0] px-2 py-4 shadow-[0_4px_var(--border)]">
      <LootBoxSplash id={box.id} className="max-w-none" />
      <h3 className={`${pixelClass} text-center text-3xl`}>{box.name}</h3>
      <button
        type="button"
        aria-label={`Buy ${box.name} for ${box.price} Crumbs`}
        className={`${pixelClass} inline-flex min-h-12 w-full max-w-xs items-center justify-center gap-1.5 rounded-xl border-[3px] border-border bg-[#ffbf69] text-xl leading-none shadow-[0_3px_var(--border)] enabled:cursor-pointer enabled:hover:brightness-105 enabled:active:translate-y-[3px] enabled:active:shadow-none disabled:bg-[#ede0cd] disabled:text-[#6a5752]`}
        disabled={disabled}
        onClick={onBuy}
      >
        Buy {box.price} <CrumbsIcon />
      </button>
    </article>
  );
}
