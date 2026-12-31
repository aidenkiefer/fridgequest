"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { claimGift, takeBackGift } from "@/app/quests/actions";
import { button, card, pixel } from "@/components/friends/styles";
import { quietAction } from "@/components/kitchen-dialog";
import { ItemSplash, rarityStyle } from "@/components/shop/item-splash";
import { LootBoxTile } from "@/components/shop/loot-box-art";
import { cosmetics } from "@/lib/quests/catalog";
import type { GiftItem, WaitingGift } from "@/lib/quests/gifts";

import { TradeDeliveries } from "@/components/trade/trade-deliveries";
import type { TradeDelivery } from "@/lib/trade/types";

export type NamedGift = WaitingGift & { friend: string };

const itemName = ({ item, quantity }: WaitingGift) =>
  `${quantity > 1 ? `${quantity} × ` : ""}${item.kind === "box" ? item.name : cosmetics[item.id].name}`;

function GiftArt({ item }: { item: GiftItem }) {
  return (
    <span
      className={`relative block size-20 shrink-0 overflow-hidden rounded-xl border-[3px] border-border ${item.kind === "box" ? "bg-[#e4d4f4]" : rarityStyle[item.rarity].art}`}
    >
      <span className="absolute inset-0 grid place-items-center">
        {item.kind === "box" ? <LootBoxTile id={item.id} className="w-[86%]" /> : <ItemSplash id={item.id} />}
      </span>
    </span>
  );
}

export function GiftInbox({ gifts, deliveries, tradesUnavailable, giftsUnavailable }: {
  gifts: readonly NamedGift[];
  deliveries: TradeDelivery[];
  tradesUnavailable: boolean;
  giftsUnavailable: boolean;
}) {
  const status = useRef<HTMLParagraphElement>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const received = gifts.filter((gift) => gift.received);
  const sent = gifts.filter((gift) => !gift.received);

  function act(gift: NamedGift, action: (id: string) => Promise<{ error: string | null }>, done: string) {
    setBusy(gift.id);
    startTransition(async () => {
      let result = "Couldn’t reach the kitchen. Try again.";
      try {
        result = (await action(gift.id)).error ?? done;
      } catch {}
      setMessage(result);
      setBusy(null);
      // The gift's row is gone, so its button can't keep the focus.
      status.current?.focus();
    });
  }

  const row = (gift: NamedGift, from: string, action: React.ReactNode) => (
    <li key={gift.id} className={`${card} flex items-center gap-3 p-3`}>
      <GiftArt item={gift.item} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-muted wrap-anywhere">{from}</p>
        <h3 className="leading-tight font-bold wrap-anywhere">{itemName(gift)}</h3>
        <p className="text-sm font-semibold capitalize">{gift.item.kind === "box" ? "Unopened" : gift.item.rarity}</p>
      </div>
      {action}
    </li>
  );

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-4">
      <header className="flex items-center justify-between gap-2">
        <h1 className={`${pixel.className} text-4xl`}>Inbox</h1>
        <Link href="/profile#inventory" className={quietAction}>Inventory</Link>
      </header>
      <TradeDeliveries deliveries={deliveries} unavailable={tradesUnavailable} />
      {giftsUnavailable && <p role="alert">Couldn’t load your gifts. Refresh to try again.</p>}
      <p
        ref={status}
        role="status"
        tabIndex={-1}
        className="rounded-lg bg-[#fff1bf] px-3 py-2 font-semibold outline-none empty:sr-only"
      >
        {message}
      </p>

      <section aria-label="Gifts for you" className="grid gap-3">
        {received.length ? (
          <ul className="grid gap-3">
            {received.map((gift) =>
              row(
                gift,
                `From ${gift.friend}`,
                <button
                  type="button"
                  className={`${button} shrink-0 bg-[#9be4be]`}
                  aria-label={`Claim ${itemName(gift)} from ${gift.friend}`}
                  disabled={pending}
                  onClick={() => act(gift, claimGift, `${itemName(gift)} ${gift.quantity > 1 ? "are" : "is"} in your inventory!`)}
                >
                  {busy === gift.id ? "Claiming…" : "Claim"}
                </button>,
              ),
            )}
          </ul>
        ) : (
          <p className={`${card} p-4`}>No gifts to claim right now. To send one, tap anything in your inventory.</p>
        )}
      </section>

      {sent.length > 0 && (
        <section aria-labelledby="sent-gifts" className="grid gap-3">
          <h2 id="sent-gifts" className={`${pixel.className} text-3xl`}>Waiting for friends</h2>
          <ul className="grid gap-3">
            {sent.map((gift) =>
              row(
                gift,
                `To ${gift.friend}`,
                <button
                  type="button"
                  className={`${quietAction} shrink-0`}
                  aria-label={`Take back ${itemName(gift)} from ${gift.friend}`}
                  disabled={pending}
                  onClick={() => act(gift, takeBackGift, `${itemName(gift)} is back in your inventory.`)}
                >
                  Take back
                </button>,
              ),
            )}
          </ul>
        </section>
      )}
    </div>
  );
}
