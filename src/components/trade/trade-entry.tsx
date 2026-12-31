"use client";

import { useCallback, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { button } from "@/components/friends/styles";
import { createClient } from "@/lib/supabase/client";
import { useTradePoll } from "@/lib/trade/poll";
import { tradeError, tradeList, type TradeInvite } from "@/lib/trade/types";

export function TradeButton({ friendId }: { friendId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function invite() {
    setPending(true);
    setError("");
    try {
      const client = createClient();
      if (!client) throw new Error();
      const { data, error } = await client.rpc("invite_trade", { p_friend_id: friendId });
      if (error) throw error;
      router.push(`/trade/${data}`);
    } catch (error) {
      setError(tradeError((error as { message?: string }).message ?? ""));
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button type="button" disabled={pending} className={`${button} bg-[#9de5c6]`} onClick={invite}>
        {pending ? "Opening…" : "Trade"}
      </button>
      {error && <p role="alert" className="mt-2 text-sm font-semibold">{error}</p>}
    </div>
  );
}

export function TradeInviteBanner() {
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [dismissed, setDismissed] = useState<string[]>([]);
  const load = useCallback(async () => {
    const client = createClient();
    if (!client || !(await client.auth.getSession()).data.session) return [];
    const { data, error } = await client.rpc("pending_trade_invites");
    return error ? undefined : tradeList<TradeInvite>(data);
  }, []);
  const { data: invites, refresh } = useTradePoll<TradeInvite[]>(load, [], 8000);
  const invite = invites.find((entry) => !dismissed.includes(entry.id) && pathname !== `/trade/${entry.id}`);
  if (!invite) return null;

  async function respond(id: string, accept: boolean) {
    setBusy(true);
    setError("");
    try {
      const client = createClient();
      if (!client) throw new Error();
      const { error } = await client.rpc("respond_trade", { p_lobby_id: id, p_accept: accept });
      if (error) throw error;
      setDismissed((current) => [...current, id]);
      if (accept) router.push(`/trade/${id}`);
    } catch (error) {
      setError(tradeError((error as { message?: string }).message ?? ""));
    } finally {
      setBusy(false);
      void refresh();
    }
  }

  return (
    <aside aria-label="Trade invitation" className="my-2 flex flex-wrap items-center gap-2 rounded-xl border-2 border-border bg-card p-2 sm:px-4">
      <p role="status" className="min-w-0 flex-1 basis-28 break-words font-bold">{invite.name} wants to trade</p>
      <button type="button" disabled={busy} className={`${button} bg-[#9de5c6]`} onClick={() => respond(invite.id, true)}>Go</button>
      <button type="button" disabled={busy} className={`${button} bg-[#ffaaa2]`} onClick={() => respond(invite.id, false)}>Decline</button>
      {error && <p role="alert" className="basis-full text-sm font-semibold">{error}</p>}
    </aside>
  );
}
