"use client";

import { useRef, useState } from "react";
import { PixelImage } from "@/components/art/pixel-image";
import { button, card, pixel } from "@/components/friends/styles";
import { createClient } from "@/lib/supabase/client";
import { tradeError, tradeItemName, type TradeDelivery } from "@/lib/trade/types";
import { TradeArt } from "./trade-art";

export function TradeDeliveries({ deliveries, unavailable }: { deliveries: TradeDelivery[]; unavailable: boolean }) {
  const status = useRef<HTMLParagraphElement>(null);
  const [claimed, setClaimed] = useState<string[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const waiting = deliveries.filter((receipt) => !claimed.includes(receipt.id));

  async function claim(id: string) {
    setPending(id);
    setMessage("");
    try {
      const client = createClient();
      if (!client) throw new Error();
      const { error } = await client.rpc("claim_trade", { p_lobby_id: id });
      if (error) throw error;
      setClaimed((previous) => [...previous, id]);
      setMessage("Trade claimed. Your items and Crumbs have been added.");
      status.current?.focus();
    } catch (error) {
      setMessage(tradeError((error as { message?: string }).message ?? ""));
    } finally {
      setPending(null);
    }
  }

  if (!waiting.length && !message && !unavailable) return null;
  return (
    <section className="grid gap-2">
      <h2 className={`${pixel.className} text-3xl`}>Trades</h2>
      <p ref={status} tabIndex={-1} role="status" className="font-semibold empty:sr-only">{message}</p>
      {unavailable && <p>Couldn’t load your trades. Refresh to try again.</p>}
      {!!waiting.length && <ul className="grid gap-2">
        {waiting.map((receipt) => <li className={`${card} flex flex-wrap items-center justify-between gap-2 p-3`} key={receipt.id}>
          <div className="min-w-0">
            <h3 className="font-bold wrap-anywhere">Trade with {receipt.sender}</h3>
            <ul className="mt-1 grid gap-1">
              {receipt.items.map((item, index) => <li key={index} className="flex items-center gap-2 text-sm">
                <TradeArt kind={item.kind} artId={item.item_key} /> {tradeItemName(item)}
              </li>)}
            </ul>
          </div>
          <button type="button" disabled={pending !== null} className={`${button} gap-2 bg-[#9de5c6]`} onClick={() => claim(receipt.id)}>
            <PixelImage src="/art/ui-kit/actions/gift-claim.png" width={32} />
            {pending === receipt.id ? "Claiming…" : "Claim trade"}
          </button>
        </li>)}
      </ul>}
    </section>
  );
}
