import { Suspense } from "react";
import { io } from "next/cache";
import { KitchenLoader } from "@/components/kitchen-loader";
import { GiftInbox } from "@/components/profile/gift-inbox";
import { QuestNotice } from "@/components/quests/quest-board";
import { loadCookNames } from "@/lib/friends/load-friends";
import { parseGifts } from "@/lib/quests/gifts";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { tradeList, type TradeDelivery } from "@/lib/trade/types";

export const metadata = { title: "Inbox | FridgeQuest" };

async function InboxScreen() {
  // Auth cookies and the Supabase session clock are request-time work.
  await io();
  const account = await getAuthenticatedUser();
  if (!account) {
    return (
      <QuestNotice
        title="Sign in for your inbox"
        body="Gifts and trades from friends wait here for you."
        href="/login?next=/profile/inbox"
        action="Sign in"
      />
    );
  }
  const [{ data, error }, trades] = await Promise.all([
    account.supabase.rpc("gift_inbox"),
    account.supabase.rpc("trade_inbox"),
  ]);
  if (error && trades.error) {
    return (
      <QuestNotice
        title="Couldn’t open your inbox"
        body="Your deliveries are safe. Please try again."
        href="/profile/inbox"
        action="Try again"
      />
    );
  }
  const gifts = parseGifts(data);
  const names = await loadCookNames(account.supabase, [...new Set(gifts.flatMap((gift) => gift.friendId ?? []))]);
  return (
    <GiftInbox
      deliveries={tradeList<TradeDelivery>(trades.data)}
      tradesUnavailable={Boolean(trades.error && trades.error.code !== "PGRST202")}
      giftsUnavailable={Boolean(error)}
      gifts={gifts.map((gift) => ({ ...gift, friend: gift.friendId ? (names.get(gift.friendId) ?? "Chef") : "FridgeQuest" }))}
    />
  );
}

export default function InboxPage() {
  return (
    <Suspense fallback={<KitchenLoader label="Opening your inbox…" />}>
      <InboxScreen />
    </Suspense>
  );
}
