"use client";

import { memo, useEffect, useId, useRef, type ReactNode } from "react";
import { quietAction } from "@/components/kitchen-dialog";
import { ItemSplash, rarityStyle } from "@/components/shop/item-splash";
import { odds } from "@/lib/admin/admin";
import type { OddsSpread } from "@/lib/admin/odds";
import { cosmetics, type CosmeticId } from "@/lib/quests/catalog";
import { boxRarities, type Rarity } from "@/lib/quests/loot-box";

export const field = "min-h-12 w-full min-w-0 rounded-xl border-2 border-border bg-background px-3 font-normal";
/** A summary that keeps its arrow. */
export const disclosure = "min-h-11 cursor-pointer py-2.5 text-sm font-bold";
export const notice = "rounded-lg bg-[#fff1bf] px-3 py-2 font-semibold empty:sr-only";

/** Fixed to the shop's own time zone, so the server and the browser agree. */
export const day = (value: string | null, extra: Intl.DateTimeFormatOptions = {}) =>
  value
    ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Chicago", ...extra }).format(new Date(value))
    : "Never";

/** Open for as long as it is on the page. Closing puts the focus back where it was. */
export function AdminDialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[88dvh] w-full max-w-none overflow-auto overscroll-contain rounded-t-2xl border-[3px] border-border bg-card p-0 text-foreground backdrop:bg-[#332036]/50 sm:inset-0 sm:m-auto sm:max-w-xl sm:rounded-2xl"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b-2 border-border/20 bg-card px-4 py-2 sm:px-6">
        <h2 id={titleId} className="min-w-0 font-[family-name:var(--font-display)] text-3xl wrap-anywhere">{title}</h2>
        <button type="button" className={quietAction} onClick={onClose}>Close</button>
      </header>
      <div className="grid gap-4 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">{children}</div>
    </dialog>
  );
}

/** A piece on its rarity's color, filling a square. */
export const PieceArt = memo(function PieceArt({ id, rarity }: { id: CosmeticId; rarity: Rarity }) {
  return (
    <span className={`relative block aspect-square w-full overflow-hidden rounded-xl border-[3px] border-border ${rarityStyle[rarity].art}`}>
      <span className="absolute inset-0 grid place-items-center"><ItemSplash id={id} /></span>
    </span>
  );
});

export function RarityTag({ rarity }: { rarity: Rarity }) {
  return (
    <span className={`rounded-lg border-2 border-border px-2 py-0.5 font-bold capitalize ${rarityStyle[rarity].label}`}>{rarity}</span>
  );
}

/** The rarities some odds allow, with their chances. */
export function Spread({ spread }: { spread: OddsSpread }) {
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-2 text-sm font-semibold">
      {boxRarities.filter((rarity) => spread[rarity]).map((rarity) => (
        <span key={rarity} className="flex items-center gap-1.5"><RarityTag rarity={rarity} /> {odds(spread[rarity])}</span>
      ))}
    </span>
  );
}

export const pieceName = (id: CosmeticId) => cosmetics[id].name;
