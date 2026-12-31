"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { button, card, pixel } from "@/components/friends/styles";
import { quietAction } from "@/components/kitchen-dialog";
import { ChefAvatar } from "@/components/profile/chef-avatar";
import type { FriendCook } from "@/lib/friends/friends";
import { readChef } from "@/lib/profile/chef";
import { createClient } from "@/lib/supabase/client";
import { useTradePoll } from "@/lib/trade/poll";
import { readLobby, tradeError, tradeItemName, tradeList, type TradeAsset, type TradeChange, type TradeLobby, type TradeSlot } from "@/lib/trade/types";
import { TradeArt } from "./trade-art";

const green = `${button} bg-[#9de5c6]`;
const yellow = `${button} bg-[#ffe9a0]`;
const input = "min-h-11 w-full rounded-lg border-2 border-border bg-card px-3 py-2";
const slots = Array.from({ length: 8 }, (_, i) => i + 1);

function TradeModal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return (
    <dialog ref={dialog} aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); close(); }}
      className="fixed inset-x-0 bottom-0 m-0 max-h-[85dvh] w-full max-w-none overflow-auto rounded-t-2xl border-3 border-border bg-card p-4 text-foreground backdrop:bg-[#332036]/55 sm:inset-0 sm:m-auto sm:max-w-xl sm:rounded-2xl">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h2 id={titleId} className={`${pixel.className} text-3xl`}>{title}</h2>
        <button type="button" className={quietAction} onClick={close}>Close</button>
      </header>
      {children}
    </dialog>
  );
}

function OfferGrid({ player, own, offer, locked, enabled, select }: {
  player: FriendCook; own: boolean; offer: TradeSlot[]; locked: boolean;
  enabled: boolean; select: (slot: number) => void;
}) {
  const total = offer.reduce((sum, item) => sum + item.value, 0);
  return (
    <section className={`${card} min-w-0 bg-[#fff8df] p-3`}>
      <header className="mb-3 flex items-center gap-2">
        <ChefAvatar chef={readChef(player.chef)} className="h-16 w-auto shrink-0" />
        <div className="min-w-0">
          <h2 className={`${pixel.className} wrap-anywhere text-3xl leading-none`}>{own ? "Your offer" : player.name}</h2>
          <p className="text-sm font-semibold text-muted">{locked ? "Locked" : "Editing"} · Value {total.toLocaleString()}</p>
        </div>
      </header>
      <ol className="grid grid-cols-4 gap-1.5 sm:gap-2">
        {slots.map((slot) => {
          const item = offer.find((entry) => entry.slot === slot);
          const content = item ? <>
            <TradeArt kind={item.kind} artId={item.art_id} />
            <span className="w-full truncate text-[0.68rem] leading-tight sm:text-xs">{tradeItemName(item)}</span>
          </> : <span aria-hidden="true">{own && !locked ? "+" : "·"}</span>;
          const label = `Slot ${slot}: ${item ? tradeItemName(item) : "empty"}`;
          const style = `flex min-h-16 w-full flex-col items-center justify-center rounded-lg border-2 p-0.5 font-bold ${item ? "border-border bg-card" : "border-dashed border-border/40"}`;
          return <li key={slot} className="min-w-0">
            {own && !locked
              ? <button type="button" disabled={!enabled} aria-label={label} title={label} className={`${style} hover:bg-[#ffe9a0]`} onClick={() => select(slot)}>{content}</button>
              : <div className={style} title={label}><span className="sr-only">{label}</span>{content}</div>}
          </li>;
        })}
      </ol>
    </section>
  );
}

function InventoryPicker({ id, slot, offer, busy, error, close, change }: {
  id: string; slot: number; offer: TradeSlot[]; busy: boolean; error: string;
  close: () => void; change: (edit: TradeChange) => Promise<boolean>;
}) {
  const [assets, setAssets] = useState<TradeAsset[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [crumbs, setCrumbs] = useState(String(offer.find((item) => item.slot === slot && item.kind === "crumbs")?.amount ?? ""));
  const others = offer.filter((item) => item.slot !== slot);
  const current = offer.find((item) => item.slot === slot);
  const currency = assets?.find((item) => item.kind === "crumbs");
  const otherCurrency = others.some((item) => item.kind === "crumbs");
  const physical = assets?.filter((item) => item.kind !== "crumbs" &&
    others.filter((existing) => existing.kind === item.kind && existing.item_key === item.item_key).length < item.quantity);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const client = createClient();
        if (!client) throw new Error();
        const { data, error } = await client.rpc("trade_inventory", { p_lobby_id: id });
        if (error) throw error;
        if (!cancelled) setAssets(tradeList<TradeAsset>(data));
      } catch (error) {
        if (!cancelled) setLoadError(tradeError((error as { message?: string }).message ?? ""));
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [id]);

  async function choose(asset?: TradeAsset, amount?: number) {
    if (await change({ p_command: "edit", p_slot: slot, p_kind: asset?.kind, p_key: asset?.item_key, p_amount: amount })) close();
  }

  return (
    <TradeModal title={`Fill slot ${slot}`} close={close}>
      {current && <button type="button" className={quietAction} disabled={busy} onClick={() => choose()}>Remove {tradeItemName(current)}</button>}
      {loadError && <p role="alert">{loadError}</p>}
      {!loadError && assets === null && <p role="status">Loading your inventory…</p>}
      {assets && <>
        <p className="mb-3 text-sm text-muted">Unequipped cosmetics and unopened boxes use one slot per copy.</p>
        {currency && !otherCurrency && (
          <form className="mb-4 grid gap-2" onSubmit={(event) => { event.preventDefault(); void choose(currency, Number(crumbs)); }}>
            <label className="font-bold" htmlFor="trade-crumbs">Crumbs (up to {currency.quantity.toLocaleString()})</label>
            <div className="flex items-center gap-2">
              <input id="trade-crumbs" className={input} type="number" required min={1} max={currency.quantity} step={1} value={crumbs} onChange={(event) => setCrumbs(event.target.value)} />
              <button type="submit" disabled={busy} className={green}>Offer Crumbs</button>
            </div>
          </form>
        )}
        {otherCurrency && <p className="mb-3 text-sm">Edit the existing Crumb slot to change the amount.</p>}
        {physical?.length ? (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {physical.map((item) => <li key={`${item.kind}/${item.item_key}`}>
              <button type="button" disabled={busy} className="flex min-h-14 w-full items-center gap-2 rounded-lg border-2 border-border bg-[#fff8df] p-1.5 text-left hover:bg-[#ffe9a0]"
                onClick={() => choose(item)}>
                <TradeArt kind={item.kind} artId={item.art_id} />
                <span className="min-w-0 wrap-anywhere text-sm font-bold">{item.label}<span className="block font-normal text-muted">Value {item.value.toLocaleString()}</span></span>
              </button>
            </li>)}
          </ul>
        ) : <p>No cosmetics or boxes available for this slot.</p>}
      </>}
      {error && <p role="alert" className="mt-3 font-semibold">{error}</p>}
    </TradeModal>
  );
}

function TradeReview({ own, other, partner, busy, confirmed, error, close, confirm, unlock }: {
  own: TradeSlot[]; other: TradeSlot[]; partner: string; busy: boolean; confirmed: boolean; error: string;
  close: () => void; confirm: () => void; unlock: () => void;
}) {
  return (
    <TradeModal title="Confirm trade" close={close}>
      <div className="grid gap-4 sm:grid-cols-2">
        {[{ title: "You give", items: own }, { title: "You receive", items: other }].map(({ title, items }) =>
          <section key={title}>
            <h3 className="font-bold">{title}</h3>
            <ul className="grid gap-1">
              {items.map((item) => <li key={item.slot} className="flex items-center gap-2 text-sm">
                <TradeArt kind={item.kind} artId={item.art_id} /> {tradeItemName(item)}
              </li>)}
            </ul>
          </section>
        )}
      </div>
      <p className="my-3 text-sm text-muted">Both chefs must confirm. The received items will go to your inbox.</p>
      {error && <p role="alert" className="mb-3 font-semibold">{error}</p>}
      {confirmed && <p role="status" className="mb-3 font-bold">Waiting for {partner} to confirm.</p>}
      <div className="flex flex-wrap gap-2">
        {!confirmed && <button type="button" className={green} disabled={busy} onClick={confirm}>Confirm trade</button>}
        <button type="button" className={quietAction} disabled={busy} onClick={unlock}>Unlock my offer</button>
      </div>
    </TradeModal>
  );
}

export function TradeRoom({ initial }: { initial: TradeLobby }) {
  const id = initial.id;
  const load = useCallback(async () => {
    const { data, error } = await (createClient()?.rpc("trade_lobby", { p_lobby_id: id }) ?? Promise.resolve({ data: null, error: null }));
    if (!error) return readLobby(data) ?? undefined;
    if (error.code === "42501") return { ...initial, status: "cancelled" } as const;
  }, [id, initial]);
  const { data: lobby, refresh, offline } = useTradePoll(load, initial, 2000);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [chatError, setChatError] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const [slot, setSlot] = useState<number | null>(null);
  const [closedReview, setClosedReview] = useState<number | null>(null);
  const [text, setText] = useState("");
  const chat = useRef<HTMLUListElement>(null);
  const latestMessage = lobby.messages?.at(-1)?.id;
  useEffect(() => {
    const log = chat.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [latestMessage]);

  async function act(run: (client: NonNullable<ReturnType<typeof createClient>>) => PromiseLike<{ error: { message: string } | null }>) {
    setBusy(true);
    setError("");
    let ok = false;
    try {
      const client = createClient();
      if (!client) throw new Error();
      const { error } = await run(client);
      if (error) throw error;
      ok = true;
    } catch (error) {
      setError(tradeError((error as { message?: string }).message ?? ""));
    } finally {
      await refresh();
      setBusy(false);
    }
    return ok;
  }

  const respond = (accept: boolean) => act((client) => client.rpc("respond_trade", { p_lobby_id: id, p_accept: accept }));
  const change = (edit: TradeChange) => act((client) => client.rpc("update_trade", { p_lobby_id: id, p_revision: lobby.revision, ...edit }));
  const cancel = () => act((client) => client.rpc("cancel_trade", { p_lobby_id: id }));

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim() || chatBusy) return;
    setChatBusy(true);
    setChatError("");
    try {
      const client = createClient();
      if (!client) throw new Error();
      const { error } = await client.rpc("send_trade_message", { p_lobby_id: id, p_body: text });
      if (error) throw error;
      setText("");
      void refresh();
    } catch (error) {
      setChatError(tradeError((error as { message?: string }).message ?? ""));
    } finally {
      setChatBusy(false);
    }
  }

  const [me, partner] = lobby.players ?? [];
  const open = lobby.status === "open" && me && partner;
  const incoming = lobby.status === "pending" && lobby.viewer !== lobby.initiator_id;
  const locked = lobby.locked?.includes(lobby.viewer);
  const bothLocked = lobby.locked?.length === 2;
  const confirmed = lobby.confirmed?.includes(lobby.viewer);
  const own = lobby.slots?.filter((item) => item.cook_id === lobby.viewer) ?? [];
  const other = lobby.slots?.filter((item) => item.cook_id !== lobby.viewer) ?? [];
  const review = open && bothLocked && closedReview !== lobby.revision;

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className={`${pixel.className} text-4xl`}>Trade lobby</h1>
        <Link className={quietAction} href={partner && ["pending", "open"].includes(lobby.status) ? `/friends/${partner.id}` : "/friends"}>Back to friends</Link>
      </header>
      {offline && <p role="status">Reconnecting to the trade…</p>}
      {error && !review && slot === null && <p role="alert" className={`${card} bg-[#ffded4] p-3`}>{error}</p>}
      {lobby.status === "pending" && (
        <section className={`${card} grid gap-3 p-4`}>
          <p role="status" className="font-bold">{incoming ? `${partner?.name ?? "A friend"} wants to trade` : `Waiting for ${partner?.name ?? "your friend"} to join…`}</p>
          <div className="flex flex-wrap gap-2">
            {incoming ? <>
              <button type="button" className={green} disabled={busy} onClick={() => respond(true)}>Go</button>
              <button type="button" className={`${button} bg-[#ffaaa2]`} disabled={busy} onClick={() => respond(false)}>Decline</button>
            </> : <button type="button" className={quietAction} disabled={busy} onClick={cancel}>Cancel invitation</button>}
          </div>
        </section>
      )}
      {open && <>
        <div className="grid gap-3 sm:grid-cols-2">
          <OfferGrid player={me} own offer={own} locked={locked} enabled={!busy} select={(next) => { setError(""); setSlot(next); }} />
          <OfferGrid player={partner} own={false} offer={other} locked={lobby.locked.includes(partner.id)} enabled={false} select={() => {}} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className={quietAction} disabled={busy} onClick={cancel}>Cancel trade</button>
          {bothLocked
            ? <button type="button" className={green} onClick={() => setClosedReview(null)}>Review trade</button>
            : locked
              ? <button type="button" className={yellow} disabled={busy} onClick={() => change({ p_command: "unlock" })}>Unlock my offer</button>
              : <button type="button" className={green} disabled={busy} onClick={() => change({ p_command: "lock" })}>Lock trade</button>}
        </div>
        <section className={`${card} grid gap-2 p-3`}>
          <h2 className={`${pixel.className} text-3xl`}>Trade chat</h2>
          <ul ref={chat} role="log" aria-label="Trade messages" className="max-h-48 min-h-10 space-y-1 overflow-y-auto text-sm">
            {lobby.messages.map((message) => <li key={message.id} className="whitespace-pre-wrap wrap-anywhere"><strong>{message.sender_id === lobby.viewer ? "You" : partner.name}</strong> {message.body}</li>)}
          </ul>
          <form onSubmit={send} className="flex items-center gap-2">
            <input aria-label="Trade message" className={input} value={text} required maxLength={500} onChange={(event) => setText(event.target.value)} />
            <button type="submit" className={yellow} disabled={chatBusy || !text.trim()}>Send</button>
          </form>
          {chatError && <p role="alert" className="text-sm font-semibold">{chatError}</p>}
        </section>
        {slot !== null && !locked && <InventoryPicker id={id} slot={slot} offer={own} busy={busy} error={error} close={() => setSlot(null)} change={change} />}
        {review && <TradeReview key={lobby.revision} own={own} other={other} partner={partner.name} busy={busy} confirmed={confirmed} error={error}
          close={() => setClosedReview(lobby.revision)} confirm={() => change({ p_command: "confirm" })} unlock={() => change({ p_command: "unlock" })} />}
      </>}
      {!open && lobby.status !== "pending" && (
        <section className={`${card} grid gap-3 p-4`}>
          <h2 className={`${pixel.className} text-3xl`}>{lobby.status === "completed" ? "Trade complete!" : lobby.status === "declined" ? "Invitation declined" : lobby.status === "expired" ? "Trade expired" : "Trade cancelled"}</h2>
          {lobby.status === "completed" && <Link className={`${green} justify-self-start`} href="/profile/inbox">Open inbox</Link>}
        </section>
      )}
    </div>
  );
}
