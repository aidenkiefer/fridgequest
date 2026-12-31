"use client";

import { useRef, useState } from "react";
import { sendGift, type Sendable } from "@/app/admin/actions";
import { button } from "@/components/friends/styles";
import type { Player } from "@/lib/admin/admin";
import type { OddsTemplate } from "@/lib/admin/odds";
import { Spread, field } from "./parts";

/** Sends copies of one thing to a player's gift inbox, from FridgeQuest. */
export function SendGift({ item, name, players, templates = [], onSent }: {
  item: Sendable;
  name: string;
  players: readonly Player[];
  /** Odds a box can be sent with instead of the standard ones. */
  templates?: readonly OddsTemplate[];
  onSent: (message: string) => void;
}) {
  /** Kept until a gift is confirmed, so a retry can't send a second one. */
  const request = useRef<{ key: string; id: string } | null>(null);
  const [playerId, setPlayerId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [oddsId, setOddsId] = useState("");
  const chosen = templates.find(({ id }) => id === oddsId);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    const player = players.find(({ id }) => id === playerId);
    if (!player || sending) return;
    const key = `${playerId}/${quantity}/${oddsId}`;
    if (request.current?.key !== key) request.current = { key, id: crypto.randomUUID() };
    setSending(true);
    setError("");
    let problem: string | null;
    try {
      problem = (await sendGift(playerId, item, Number(quantity), request.current.id, chosen?.id ?? null)).error;
    } catch {
      problem = "Couldn’t confirm the gift. Send it again to check. It won’t be sent twice.";
    }
    setSending(false);
    if (problem) return setError(problem);
    request.current = null;
    onSent(`Sent ${quantity} × ${name} to ${player.name}${chosen ? ` with “${chosen.name}” odds` : ""}.`);
  }

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <label className="grid gap-1 font-bold">
        Player
        <select className={field} required value={playerId} disabled={sending} onChange={(event) => setPlayerId(event.target.value)}>
          <option value="">Choose a player</option>
          {players.map((player) => <option key={player.id} value={player.id}>{player.name} ({player.email})</option>)}
        </select>
      </label>
      <label className="grid gap-1 font-bold">
        Quantity
        <input className={field} type="number" inputMode="numeric" min={1} max={50} step={1} required value={quantity}
          disabled={sending} onChange={(event) => setQuantity(event.target.value)} />
      </label>
      {item.kind === "box" && (
        <label className="grid gap-1 font-bold">
          Odds
          <select className={field} value={oddsId} disabled={sending} onChange={(event) => setOddsId(event.target.value)}>
            <option value="">Standard</option>
            {templates.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
      )}
      {chosen && <Spread spread={chosen.spread} />}
      <p>It arrives in their gift inbox from FridgeQuest.</p>
      <button type="submit" className={`${button} bg-[#9be4be]`} disabled={sending || !playerId}>
        {sending ? "Sending…" : "Send"}
      </button>
      <p role="alert" className="font-semibold empty:sr-only">{error}</p>
    </form>
  );
}
