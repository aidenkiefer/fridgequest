"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import { buyCosmetic, equipCosmetics, giftCosmetic, loadBoard } from "@/app/quests/actions";
import { kitchenTimeZone } from "@/lib/quests/board";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { KitchenDialog, quietAction } from "@/components/kitchen-dialog";
import { CrumbBalance } from "@/components/quests/crumb-balance";
import { ChefAvatar } from "@/components/profile/chef-avatar";
import type { QuestBoard, ShopItem } from "@/lib/quests/board";
import { cosmetics, currencyName, type CosmeticId } from "@/lib/quests/catalog";
import type { Chef } from "@/lib/profile/chef";
import { LootBoxCard } from "./loot-box-card";
import { LootBoxModal } from "./loot-box-modal";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const card =
  "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";
const button = `${pixel.className} inline-flex min-h-12 items-center justify-center rounded-xl border-[3px] border-border px-4 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none disabled:opacity-50`;

export type GiftFriend = { id: string; name: string };

const resetDate = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
  timeZone: "America/Chicago",
});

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
  const [tryOn, setTryOn] = useState<CosmeticId | null>(null);
  const [giftItem, setGiftItem] = useState<CosmeticId | "">("");
  const [recipient, setRecipient] = useState("");
  const giftAttempt = useRef<{ friend: string; item: CosmeticId; id: string } | null>(null);
  const [boxOpen, setBoxOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const look = tryOn ? { ...board.equipped, [cosmetics[tryOn].slot]: tryOn } : board.equipped;
  const duplicates = board.owned.filter((id) => (board.inventory[id] ?? 1) > 1 && !cosmetics[id].starter);
  const preview = { ...chef, ...look };
  const background = cosmetics[look.background];
  const fill = background.slot === "background" ? background.fill : "#bcf1df";

  async function refresh() {
    const next = await loadBoard(kitchenTimeZone());
    if (next) onBoard(next);
  }

  function buy(id: CosmeticId) {
    startTransition(async () => {
      const result = await buyCosmetic(id);
      setMessage(result.error ?? "Cosmetic unlocked!");
      await refresh();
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
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.id}>
          <article className={`${card} grid gap-3 p-4`}>
            <h3 className="text-lg font-bold">{item.name}</h3>
            <p className="text-sm font-semibold capitalize text-muted">
              {item.rarity} ·{" "}
              {item.owned ? (
                "Owned"
              ) : (
                <>
                  <CrumbsIcon className="mr-1 align-[-3px]" />
                  {`${item.price} ${currencyName}`}
                </>
              )}
            </p>
            <button
              type="button"
              aria-pressed={tryOn === item.id}
              className="min-h-11 justify-self-start font-bold underline underline-offset-4"
              onClick={() => setTryOn(tryOn === item.id ? null : item.id)}
            >
              {tryOn === item.id ? "Clear preview" : "Try on"}
            </button>
            {item.owned ? (
              <button
                type="button"
                className={`${button} bg-[#9be4be]`}
                disabled={pending}
                onClick={() =>
                  wear({ ...board.equipped, [item.slot]: item.id })
                }
              >
                Wear
              </button>
            ) : (
              <button
                type="button"
                className={`${button} bg-[#ffbf69]`}
                disabled={pending || board.crumbs < item.price}
                onClick={() => buy(item.id)}
              >
                Unlock
              </button>
            )}
          </article>
        </li>
      ))}
    </ul>
  );

  return (
    <section className="mx-auto grid w-full max-w-3xl gap-4">
      <header className={`${card} flex flex-wrap items-center justify-between gap-3 bg-[#ffe9a0] p-4`}>
        <div>
          <p className="font-mono text-sm font-bold tracking-widest text-muted uppercase">
            Weekly shop
          </p>
          <h1 className={`${pixel.className} text-4xl`}>Cosmetics</h1>
          {board.shopResetsAt && (
            <p className="mt-1 text-sm font-semibold text-muted">
              Refreshes {resetDate.format(new Date(board.shopResetsAt))} at midnight Chicago time
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <CrumbBalance crumbs={board.crumbs} activity={board.activity} />
          <KitchenDialog title="Closet" buttonText="Closet">
            <div className="grid gap-3 sm:grid-cols-3">
              {(["apron", "hat", "background"] as const).map((slot) => (
                <label key={slot} className="grid min-w-0 gap-1 font-bold capitalize">
                  {slot}
                  <select className="min-h-11 min-w-0 rounded-lg border-2 border-border bg-[#fffdf5] px-2 font-normal"
                    value={board.equipped[slot]} disabled={pending}
                    onChange={(event) => wear({ ...board.equipped, [slot]: event.target.value as CosmeticId })}>
                    {board.owned.filter((id) => cosmetics[id].slot === slot).map((id) => (
                      <option key={id} value={id}>
                        {cosmetics[id].name}{(board.inventory[id] ?? 1) > 1 ? ` (×${board.inventory[id]})` : ""}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            {duplicates.length > 0 && (
              <section className="grid gap-2 border-t border-border/20 pt-3">
                <h3 className="font-bold">Spare cosmetics</h3>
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
            <p role="status" className="empty:hidden">{pending ? "Saving…" : message}</p>
          </KitchenDialog>
        </div>
      </header>

      <div
        className="grid min-h-56 place-items-center rounded-2xl border-[3px] border-border p-4"
        style={{ background: fill }}
      >
        <ChefAvatar chef={preview} className="h-40 w-auto" />
        {tryOn && <p className="mt-2 rounded-lg bg-card px-2 py-1 font-bold">Previewing {cosmetics[tryOn].name}</p>}
      </div>

      <h2 className={`${pixel.className} text-3xl`}>This week’s pieces</h2>
      {offers(board.shop)}

      {board.monthlySet && (
        <section className="grid gap-3 rounded-2xl border-[3px] border-border bg-[#e4d4f4] p-4 shadow-[0_4px_var(--border)]">
          <div>
            <p className="font-mono text-sm font-bold tracking-widest text-muted uppercase">This month’s legendary set</p>
            <h2 className={`${pixel.className} text-3xl`}>{board.monthlySet.name}</h2>
            <p className="text-sm font-semibold">
              A new set arrives {resetDate.format(new Date(board.monthlySet.resetsAt))}
            </p>
          </div>
          {offers(board.monthlySet.items)}
        </section>
      )}

      {board.lootBox && (
        <LootBoxCard
          box={board.lootBox}
          owned={board.owned}
          disabled={pending || board.crumbs < board.lootBox.price}
          headingClass={pixel.className}
          cardClass={card}
          buttonClass={button}
          onOpen={() => setBoxOpen(true)}
        />
      )}
      {board.lootBox && boxOpen && (
        <LootBoxModal
          box={board.lootBox}
          chef={{ ...chef, ...board.equipped }}
          crumbs={board.crumbs}
          onPrize={() => startTransition(refresh)}
          onWear={(id) => {
            setBoxOpen(false);
            wear({ ...board.equipped, [cosmetics[id].slot]: id });
          }}
          onClose={() => setBoxOpen(false)}
        />
      )}

      <p role="status" className="min-h-6 text-center font-semibold">
        {pending ? "Saving…" : message}
      </p>
      <p className="text-center">
        <Link href="/quests" className="font-semibold underline underline-offset-4">
          Back to quests
        </Link>
      </p>
    </section>
  );
}
