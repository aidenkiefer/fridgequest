import { Suspense } from "react";
import { io } from "next/cache";
import { KitchenLoader } from "@/components/kitchen-loader";
import { QuestNotice } from "@/components/quests/quest-board";
import { TradeRoom } from "@/components/trade/trade-room";
import { isUuid } from "@/lib/friends/friends";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { readLobby } from "@/lib/trade/types";

export const metadata = { title: "Trade lobby | FridgeQuest" };

async function TradeScreen({ params }: PageProps<"/trade/[id]">) {
  const { id } = await params;
  await io();
  const account = isUuid(id) ? await getAuthenticatedUser() : null;
  const { data } = account ? await account.supabase.rpc("trade_lobby", { p_lobby_id: id }) : { data: null };
  const trade = readLobby(data);
  if (trade) return <TradeRoom key={trade.id} initial={trade} />;
  if (!account && isUuid(id)) {
    return <QuestNotice title="Sign in to trade" body="Sign in to join your friend’s trade." href={`/login?next=/trade/${id}`} action="Sign in" />;
  }
  return <QuestNotice title="Trade unavailable" body="You can start a trade from a friend’s profile." href="/friends" action="Go to Feed" />;
}

export default function TradePage(props: PageProps<"/trade/[id]">) {
  return <Suspense fallback={<KitchenLoader label="Opening trade…" />}><TradeScreen {...props} /></Suspense>;
}
