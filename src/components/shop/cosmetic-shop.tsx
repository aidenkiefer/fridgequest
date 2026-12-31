"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import { buyCosmetic, equipCosmetics, loadBoard, saveLootBox } from "@/app/quests/actions";
import { kitchenTimeZone } from "@/lib/quests/board";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { CrumbBalance } from "@/components/quests/crumb-balance";
import { MovingChef } from "@/components/profile/moving-chef";
import type { QuestBoard, ShopItem } from "@/lib/quests/board";
import { kitchenWall } from "@/lib/quests/kitchen-wall";
import type { Chef } from "@/lib/profile/chef";
import { LootBoxCard } from "./loot-box-card";
import { ResetTimer } from "./reset-timer";
import { ShopOffers } from "./shop-offers";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const card =
  "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";
const button = `${pixel.className} inline-flex min-h-12 items-center justify-center rounded-xl border-[3px] border-border px-4 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none disabled:opacity-50`;

const resetDate = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "America/Chicago",
});

const shopViews = [
  ["weekly", "Weekly"],
  ["legendary", "Legendary"],
  ["loot", "Loot boxes"],
] as const;
type ShopView = (typeof shopViews)[number][0];

function TryOnDialog({ item, chef, onClose }: { item: ShopItem; chef: Chef; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const preview = { ...chef, [item.slot]: item.id };

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  function close() {
    dialog.current?.close();
    onClose();
  }

  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      aria-labelledby="shop-preview-title"
      className={`${card} fixed inset-0 m-auto w-[min(24rem,calc(100%-2rem))] p-4 backdrop:bg-[#2c1c30a6]`}
    >
      <h2 id="shop-preview-title" className={`${pixel.className} mb-3 text-2xl capitalize`}>
        {item.owned ? item.name : `Try on ${item.slot === "background" ? "background" : `this ${item.slot}`}`}
      </h2>
      <div
        aria-hidden={!item.owned}
        className="grid place-items-center rounded-xl border-2 border-border pt-6 pb-3"
        style={kitchenWall(preview.background)}
      >
        <MovingChef chef={preview} className="h-40 w-auto" />
      </div>
      <button type="button" className={`${button} mt-3 w-full bg-[#fff1bf]`} onClick={close}>
        Done
      </button>
    </dialog>
  );
}

export function CosmeticShop({
  board,
  chef,
  onBoard,
}: {
  board: QuestBoard;
  chef: Chef;
  onBoard: (board: QuestBoard) => void;
}) {
  const [view, setView] = useState<ShopView>("weekly");
  const [tryOn, setTryOn] = useState<ShopItem | null>(null);
  /** Kept across retries so one box is never paid for twice. */
  const saveAttempt = useRef<{ box: string; id: string } | null>(null);
  const [message, setMessage] = useState<ReactNode>("");
  const [pending, startTransition] = useTransition();
  const look = board.equipped;
  const availableViews = shopViews.filter(([id]) =>
    (id !== "legendary" || board.monthlySet) && (id !== "loot" || board.lootBoxes.length > 0),
  );
  const activeView = availableViews.some(([id]) => id === view) ? view : "weekly";
  const preview = { ...chef, ...look };

  async function refresh() {
    const next = await loadBoard(kitchenTimeZone());
    if (next) onBoard(next);
  }

  function buy(item: ShopItem) {
    startTransition(async () => {
      const result = await buyCosmetic(item.id);
      setMessage(result.error ?? `${item.name} unlocked!`);
      await refresh();
    });
  }

  function buyBox(box: { id: string; name: string }) {
    if (saveAttempt.current?.box !== box.id) saveAttempt.current = { box: box.id, id: crypto.randomUUID() };
    const { id } = saveAttempt.current;
    startTransition(async () => {
      try {
        const result = await saveLootBox(box.id, id);
        if (!result.retry) saveAttempt.current = null;
        setMessage(result.error ?? (
          <>
            {box.name} is in your{" "}
            <Link href="/profile#inventory" className="inline-flex min-h-11 items-center underline underline-offset-4">
              inventory
            </Link>
            !
          </>
        ));
        await refresh();
      } catch {
        setMessage("Couldn’t reach the kitchen. Try again. You won’t pay twice.");
      }
    });
  }

  function wear(next: typeof look) {
    setTryOn(null);
    startTransition(async () => {
      const result = await equipCosmetics(next);
      setMessage(result.error ?? "Look saved!");
      await refresh();
    });
  }

  const offers = (items: readonly ShopItem[]) => (
    <ShopOffers
      items={items}
      balance={board.crumbs}
      pending={pending}
      pixelClass={pixel.className}
      onPreview={setTryOn}
      onBuy={buy}
      onWear={(item) => wear({ ...look, [item.slot]: item.id })}
    />
  );

  return (
    <section className="mx-auto grid w-full max-w-2xl gap-3">
      <header className="flex items-center justify-between gap-2 rounded-2xl border-[3px] border-border bg-[#442336] px-3 py-2.5 text-[#fff4de] shadow-[0_4px_var(--border)] sm:px-5">
        <h1 className={`${pixel.className} text-3xl sm:text-4xl`}>Shop</h1>
        <CrumbBalance
          crumbs={board.crumbs}
          activity={board.activity}
          titles={board.questTitles}
          buttonClass={`${pixel.className} flex min-h-11 shrink-0 cursor-pointer items-center gap-1 rounded-xl border-2 border-[#f8ce73] bg-[#fff1bf] px-2.5 text-[#442336] shadow-[inset_0_-3px_0_#e8b85a] hover:brightness-105`}
          buttonText={<>
            <CrumbsIcon size={32} />
            <span className="text-2xl tabular-nums">{board.crumbs.toLocaleString("en-US")}</span>
          </>}
        />
      </header>
      <nav aria-label="Shop sections" className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl border-2 border-border bg-[#ecdcc9] p-1">
        {availableViews.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={activeView === id}
            onClick={() => setView(id)}
            className={`${pixel.className} min-h-11 min-w-0 cursor-pointer rounded-md border-2 text-sm sm:text-lg ${activeView === id ? "border-border bg-[#fff4de] text-[#442336] shadow-[0_2px_var(--border)]" : "border-transparent text-[#604639] hover:bg-[#fff4de]/60"}`}
          >
            {label}
          </button>
        ))}
      </nav>
      <p role="status" className={pending || message ? "rounded-lg bg-[#fff1bf] px-3 py-2 text-sm font-semibold" : "sr-only"}>
        {pending ? "Saving…" : message}
      </p>

      {activeView === "weekly" && (
        <section aria-labelledby="weekly-offers" className="grid gap-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <h2 id="weekly-offers" className={`${pixel.className} text-xl sm:text-2xl`}>Weekly offers</h2>
            {board.shopResetsAt && (
              <time dateTime={board.shopResetsAt} title="Midnight Chicago time" className="text-xs font-semibold text-muted">
                Resets {resetDate.format(new Date(board.shopResetsAt))}
              </time>
            )}
          </div>
          {board.shop.length ? offers(board.shop) : <p className="font-semibold">No offers this week.</p>}
        </section>
      )}
      {activeView === "legendary" && board.monthlySet && (
        <section aria-labelledby="monthly-offers" className="grid gap-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <h2 id="monthly-offers" className={`${pixel.className} text-xl sm:text-2xl`}>{board.monthlySet.name}</h2>
            <time dateTime={board.monthlySet.resetsAt} className="text-xs font-semibold text-muted">
              Resets {resetDate.format(new Date(board.monthlySet.resetsAt))}
            </time>
          </div>
          {offers(board.monthlySet.items)}
        </section>
      )}

      {activeView === "loot" && (
        <section aria-labelledby="loot-boxes" className="grid gap-2.5">
          <div>
            <h2 id="loot-boxes" className={`${pixel.className} text-xl sm:text-2xl`}>This week’s loot boxes</h2>
            {board.shopResetsAt && <ResetTimer at={board.shopResetsAt} />}
          </div>
          <div className="grid items-start gap-3 min-[44rem]:grid-cols-2">
            {board.lootBoxes.map((box) => (
              <LootBoxCard
                key={box.id}
                box={box}
                disabled={pending || board.crumbs < box.price}
                pixelClass={pixel.className}
                onBuy={() => buyBox(box)}
              />
            ))}
          </div>
        </section>
      )}

      {tryOn && <TryOnDialog item={tryOn} chef={preview} onClose={() => setTryOn(null)} />}

      <p className="text-center">
        <Link href="/quests" className="font-semibold underline underline-offset-4">
          Back to quests
        </Link>
      </p>
    </section>
  );
}
