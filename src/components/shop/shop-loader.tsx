"use client";

import { useEffect, useState } from "react";
import { loadBoard } from "@/app/quests/actions";
import { QuestNotice } from "@/components/quests/quest-board";
import { kitchenTimeZone, type QuestBoard } from "@/lib/quests/board";
import type { Chef } from "@/lib/profile/chef";
import { CosmeticShop, type GiftFriend } from "./cosmetic-shop";

export function ShopLoader({ chef, friends }: { chef: Chef; friends: GiftFriend[] }) {
  const [board, setBoard] = useState<QuestBoard | null | undefined>(undefined);

  useEffect(() => {
    loadBoard(kitchenTimeZone()).then(setBoard);
  }, []);

  if (board === undefined) {
    return <p role="status">Opening the shop…</p>;
  }
  if (!board) {
    return (
      <QuestNotice
        title="Couldn’t open the shop"
        body="Please refresh and try again."
        href="/shop"
        action="Try again"
      />
    );
  }
  return <CosmeticShop board={board} chef={chef} friends={friends} onBoard={setBoard} />;
}
