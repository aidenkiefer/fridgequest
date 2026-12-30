"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import { buyCosmetic, equipCosmetics, giftCosmetic, loadBoard, openLootBox, saveLootBox } from "@/app/quests/actions";
import { kitchenTimeZone } from "@/lib/quests/board";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { quietAction } from "@/components/kitchen-dialog";
import { CrumbBalance } from "@/components/quests/crumb-balance";
import { ChefAvatar } from "@/components/profile/chef-avatar";
import type { QuestBoard, ShopItem } from "@/lib/quests/board";
import { cosmetics, type CosmeticId } from "@/lib/quests/catalog";
import type { Chef } from "@/lib/profile/chef";
import { LootBoxCard } from "./loot-box-card";
import { LootBoxModal } from "./loot-box-modal";
import { ShopOffers } from "./shop-offers";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const card =
  "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";
const button = `${pixel.className} inline-flex min-h-12 items-center justify-center rounded-xl border-[3px] border-border px-4 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none disabled:opacity-50`;

export type GiftFriend = { id: string; name: string };

const resetDate = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "America/Chicago",
});

const shopViews = [
  ["weekly", "Weekly"],
  ["legendary", "Legendary"],
  ["loot", "Loot box"],
  ["closet", "Closet"],
] as const;
type ShopView = (typeof shopViews)[number][0];

function TryOnDialog({ item, chef, onClose }: { item: ShopItem; chef: Chef; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const preview = { ...chef, [item.slot]: item.id };
  const background = cosmetics[preview.background];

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
        style={{ background: background.slot === "background" ? background.fill : "#bcf1df" }}
      >
        <ChefAvatar chef={preview} className="h-40 w-auto" />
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
  friends,
  onBoard,
}: {
  board: QuestBoard;
  chef: Chef;
  friends: GiftFriend[];
  onBoard: (board: QuestBoard) => void;
}) {
  const [view, setView] = useState<ShopView>("weekly");
  const [tryOn, setTryOn] = useState<ShopItem | null>(null);
  const [giftItem, setGiftItem] = useState<CosmeticId | "">("");
  const [recipient, setRecipient] = useState("");
  const giftAttempt = useRef<{ friend: string; item: CosmeticId; id: string } | null>(null);
  const [boxOpen, setBoxOpen] = useState(false);
  /** Kept across retries so one saved box is never paid for twice. */
  const saveAttempt = useRef<{ box: string; id: string } | null>(null);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const look = board.equipped;
  const availableViews = shopViews.filter(([id]) =>
    (id !== "legendary" || board.monthlySet) && (id !== "loot" || board.lootBox),
  );
  const activeView = availableViews.some(([id]) => id === view) ? view : "weekly";
  const duplicates = board.owned.filter((id) => (board.inventory[id] ?? 1) > 1 && !cosmetics[id].starter);
  const preview = { ...chef, ...look };
  const background = cosmetics[look.background];
  const fill = background.slot === "background" ? background.fill : "#bcf1df";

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

  function saveBox(box: { id: string; name: string }) {
    if (saveAttempt.current?.box !== box.id) saveAttempt.current = { box: box.id, id: crypto.randomUUID() };
    const { id } = saveAttempt.current;
    startTransition(async () => {
      try {
        const result = await saveLootBox(box.id, id);
        if (!result.retry) saveAttempt.current = null;
        setMessage(result.error ?? `${box.name} saved! Open it from your profile.`);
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

  function sendGift() {
    if (!giftItem || !duplicates.includes(giftItem) || !recipient) return;
    const attempt = giftAttempt.current;
    const request =
      attempt?.friend === recipient && attempt.item === giftItem
        ? attempt
        : { friend: recipient, item: giftItem, id: crypto.randomUUID() };
    giftAttempt.current = request;
    startTransition(async () => {
      try {
        const result = await giftCosmetic(request.friend, request.item, request.id);
        setMessage(result.error ?? "Gift sent!");
        if (!result.error) {
          giftAttempt.current = null;
          setGiftItem("");
          await refresh();
        }
      } catch {
        setMessage("Couldn’t confirm the gift. Retry to check the same gift.");
      }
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

      {activeView === "loot" && board.lootBox && (
        <LootBoxCard
          box={board.lootBox}
          owned={board.owned}
          saved={board.savedBoxes}
          disabled={pending || board.crumbs < board.lootBox.price}
          headingClass={pixel.className}
          cardClass={card}
          buttonClass={button}
          onOpen={() => setBoxOpen(true)}
          onSave={() => saveBox(board.lootBox!)}
        />
      )}
      {board.lootBox && boxOpen && (
        <LootBoxModal
          box={board.lootBox}
          chef={{ ...chef, ...board.equipped }}
          sale={{ price: board.lootBox.price, crumbs: board.crumbs }}
          openBox={(request) => openLootBox(board.lootBox!.id, request)}
          onPrize={() => startTransition(refresh)}
          onWear={(id) => {
            setBoxOpen(false);
            wear({ ...board.equipped, [cosmetics[id].slot]: id });
          }}
          onClose={() => setBoxOpen(false)}
        />
      )}

      {tryOn && <TryOnDialog item={tryOn} chef={preview} onClose={() => setTryOn(null)} />}

      {activeView === "closet" && (
        <div className="grid gap-3">
          <div
            className="grid place-items-center rounded-2xl border-[3px] border-border pt-6 pb-3"
            style={{ background: fill }}
          >
            <ChefAvatar chef={preview} className="h-40 w-auto" />
          </div>
          <section className={`${card} grid gap-3 p-4`}>
            <h2 className={`${pixel.className} text-3xl`}>Owned</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              {(["apron", "hat", "background"] as const).map((slot) => (
                <label key={slot} className="grid gap-1 font-bold capitalize">
                  {slot}
                  <select
                    className="min-h-11 rounded-lg border-2 border-border bg-[#fffdf5] px-2 font-normal"
                    value={board.equipped[slot]}
                    disabled={pending}
                    onChange={(event) =>
                      wear({ ...board.equipped, [slot]: event.target.value as CosmeticId })
                    }
                  >
                    {board.owned
                      .filter((id) => cosmetics[id].slot === slot)
                      .map((id) => (
                        <option key={id} value={id}>
                          {cosmetics[id].name}{(board.inventory[id] ?? 1) > 1 ? ` (×${board.inventory[id]})` : ""}
                        </option>
                      ))}
                  </select>
                </label>
              ))}
            </div>
          </section>

          {duplicates.length > 0 && (
            <section className={`${card} grid gap-3 p-4`}>
              <h2 className={`${pixel.className} text-2xl`}>Spare cosmetics</h2>
              <ul className="divide-y divide-border/20">
                {duplicates.map((id) => (
                  <li key={id} className="flex flex-wrap items-center justify-between gap-2">
                    <span>{cosmetics[id].name} (×{board.inventory[id]})</span>
                    <button type="button" className={quietAction} disabled={pending}
                      aria-pressed={giftItem === id} aria-label={`Gift a spare ${cosmetics[id].name}`}
                      onClick={() => setGiftItem(giftItem === id ? "" : id)}>Gift a spare</button>
                  </li>
                ))}
              </ul>
              {giftItem && duplicates.includes(giftItem) && (friends.length ? (
                <div className="grid gap-3">
                  <label className="grid gap-1 font-bold">
                    Send {cosmetics[giftItem].name} to
                    <select className="min-h-11 rounded-lg border-2 border-border px-2"
                      value={recipient} disabled={pending} onChange={(event) => setRecipient(event.target.value)}>
                      <option value="">Choose a friend</option>
                      {friends.map((friend) => <option key={friend.id} value={friend.id}>{friend.name}</option>)}
                    </select>
                  </label>
                  <button type="button" className={`${button} bg-[#9be4be]`} disabled={pending || !recipient} onClick={sendGift}>
                    Send gift
                  </button>
                </div>
              ) : <p>Add a friend to send them a spare cosmetic.</p>)}
            </section>
          )}
        </div>
      )}

      <p className="text-center">
        <Link href="/quests" className="font-semibold underline underline-offset-4">
          Back to quests
        </Link>
      </p>
    </section>
  );
}
