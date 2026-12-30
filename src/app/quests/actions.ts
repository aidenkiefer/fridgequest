"use server";

import { revalidatePath } from "next/cache";
import { isUuid } from "@/lib/friends/friends";
import { isCosmeticId } from "@/lib/quests/catalog";
import { parseQuestBoard } from "@/lib/quests/board";
import { getAuthenticatedUser } from "@/lib/supabase/server";

function refreshKitchen() {
  revalidatePath("/quests");
  revalidatePath("/shop");
  revalidatePath("/profile");
  revalidatePath("/profile/log");
  revalidatePath("/cooking");
}

export async function loadBoard(timeZone: string) {
  const account = await getAuthenticatedUser();
  if (!account) return null;
  const zone =
    typeof timeZone === "string" && /^[A-Za-z0-9_+\-/]{1,64}$/.test(timeZone)
      ? timeZone
      : "UTC";
  const { data, error } = await account.supabase.rpc("quest_board", {
    p_time_zone: zone,
  });
  if (error) return null;
  const board = parseQuestBoard(data);
  if (!board) return null;

  const activity = await account.supabase
    .from("crumb_activity")
    .select("source, event_key, amount_hundredths, created_at")
    .eq("user_id", account.user.id)
    .order("created_at", { ascending: false })
    .order("event_key")
    .limit(12);

  return { ...board, activity: activity.data ?? [] };
}

export async function buyCosmetic(cosmeticId: string) {
  if (!isCosmeticId(cosmeticId)) {
    return { error: "That cosmetic isn’t in the shop." };
  }
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in to visit the shop." };

  const { error } = await account.supabase.rpc("buy_cosmetic", {
    p_cosmetic_id: cosmeticId,
  });
  if (error?.message?.includes("not_enough_crumbs")) {
    return { error: "Not enough crumbs yet." };
  }
  if (error?.message?.includes("already_owned")) {
    return { error: "You already own that." };
  }
  if (error?.message?.includes("not_in_shop")) {
    return { error: "That piece isn’t in this week’s shop." };
  }
  if (error) return { error: "Couldn’t buy that cosmetic. Try again." };

  refreshKitchen();
  return { error: null };
}

export async function equipCosmetics(look: {
  apron: string;
  hat: string;
  background: string;
}) {
  if (
    !isCosmeticId(look.apron) ||
    !isCosmeticId(look.hat) ||
    !isCosmeticId(look.background)
  ) {
    return { error: "Choose an owned apron, hat, and kitchen background." };
  }
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in to dress your chef." };

  const { error } = await account.supabase.rpc("equip_cosmetics", {
    p_apron: look.apron,
    p_hat: look.hat,
    p_background: look.background,
  });
  if (error) return { error: "Couldn’t wear that look. Try again." };

  refreshKitchen();
  return { error: null };
}

export async function giftCosmetic(friendId: string, cosmeticId: string, requestId: string) {
  if (!isUuid(friendId) || !isCosmeticId(cosmeticId) || !isUuid(requestId)) {
    return { error: "Choose a duplicate and a friend." };
  }
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in to give a cosmetic." };

  const { error } = await account.supabase.rpc("gift_cosmetic", {
    p_friend_id: friendId,
    p_cosmetic_id: cosmeticId,
    p_request_id: requestId,
  });
  if (error?.message.includes("gift_requires_duplicate")) {
    return { error: "You need a spare copy to give this cosmetic." };
  }
  if (error?.message.includes("gift_requires_friend")) {
    return { error: "You can only send gifts to current friends." };
  }
  if (error) return { error: "Couldn’t send that gift. Try again." };

  refreshKitchen();
  return { error: null };
}
