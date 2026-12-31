"use server";

import { revalidatePath } from "next/cache";
import { isUuid } from "@/lib/friends/friends";
import { isCosmeticId } from "@/lib/quests/catalog";
import { parseMonthlySet, parseQuestBoard } from "@/lib/quests/board";
import { parseLootBoxes, parseLootPrize, type LootPrize } from "@/lib/quests/loot-box";
import { isShiny } from "@/lib/quests/shinies";
import { getAuthenticatedUser } from "@/lib/supabase/server";

function refreshKitchen() {
  revalidatePath("/quests");
  revalidatePath("/shop");
  revalidatePath("/profile");
  revalidatePath("/profile/inbox");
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

  const [activity, crates, monthly] = await Promise.all([
    account.supabase
      .from("crumb_activity")
      .select("source, event_key, amount_hundredths, created_at")
      .eq("user_id", account.user.id)
      .order("created_at", { ascending: false })
      .order("event_key")
      .limit(12),
    account.supabase.rpc("weekly_crates"),
    account.supabase.rpc("monthly_legendaries"),
  ]);

  return {
    ...board,
    activity: activity.data ?? [],
    lootBoxes: crates.error ? [] : parseLootBoxes(crates.data),
    monthlySet: monthly.error ? null : parseMonthlySet(monthly.data),
  };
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
    return { error: "That piece isn’t in the shop right now." };
  }
  if (error) return { error: "Couldn’t buy that cosmetic. Try again." };

  refreshKitchen();
  return { error: null };
}

export type LootResult = { error: string | null; prize: LootPrize | null };

const isBoxId = (value: unknown) => typeof value === "string" && /^[a-z0-9-]{1,40}$/.test(value);

/** Pays for a box and keeps it unopened. Retrying with the same request id never pays twice. */
export async function saveLootBox(boxId: string, requestId: string) {
  if (!isBoxId(boxId) || !isUuid(requestId)) {
    return { error: "That box isn’t in the shop.", retry: false };
  }
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in to buy a box.", retry: false };

  const { error } = await account.supabase.rpc("buy_cosmetic_crate", {
    p_crate_id: boxId,
    p_request_id: requestId,
  });
  if (error?.message.includes("not_enough_crumbs")) {
    return { error: "Not enough crumbs yet.", retry: false };
  }
  if (error?.message.includes("crate_unavailable")) {
    return { error: "This box has left the shop. Refresh to see the new ones.", retry: false };
  }
  if (error) return { error: "Couldn’t buy the box. Try again. You won’t pay twice.", retry: true };

  refreshKitchen();
  return { error: null, retry: false };
}

/** Opens a paid box. Opening it again returns the same prize. */
export async function openSavedBox(savedId: string): Promise<LootResult> {
  if (!isUuid(savedId)) return { error: "That box isn’t in your inventory.", prize: null };
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in to open a box.", prize: null };

  const { data, error } = await account.supabase.rpc("open_saved_crate", { p_saved_id: savedId });
  if (error?.message.includes("crate_not_found")) {
    return { error: "That box isn’t in your inventory.", prize: null };
  }
  const prize = error ? null : parseLootPrize(data);
  if (!prize) {
    return { error: "Couldn’t open the box. It’s still yours, so try again.", prize: null };
  }

  refreshKitchen();
  return { error: null, prize };
}

/** Turns three copies of a Legendary into one of its Shinies. Retrying is as safe as it is below. */
export async function unlockShiny(shinyId: string, requestId: string): Promise<LootResult> {
  if (!isShiny(shinyId) || !isUuid(requestId)) return { error: "That Shiny isn’t available.", prize: null };
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in to make a Shiny.", prize: null };

  const { data, error } = await account.supabase.rpc("unlock_shiny", { p_shiny_id: shinyId, p_request_id: requestId });
  if (error?.message.includes("recycle_unavailable")) {
    return { error: "You don’t have three of those any more. Refresh to see your inventory.", prize: null };
  }
  // An earlier try with another color went through, but its answer was lost.
  if (error?.message.includes("request_id_reused")) {
    return { error: "Your first pick already went through. Refresh to see your new Shiny.", prize: null };
  }
  const prize = error ? null : parseLootPrize(data);
  if (!prize) return { error: "Couldn’t make that Shiny. Try again. You won’t use up more pieces.", prize: null };

  refreshKitchen();
  return { error: null, prize };
}

/** Retrying with the same request id returns the same prize and uses nothing more. */
export async function recycleCosmetics(cosmeticIds: string[], requestId: string): Promise<LootResult> {
  if (!Array.isArray(cosmeticIds) || cosmeticIds.length > 5 || !cosmeticIds.every(isCosmeticId) || !isUuid(requestId)) {
    return { error: "Those pieces can’t be recycled together.", prize: null };
  }
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in to recycle pieces.", prize: null };

  const { data, error } = await account.supabase.rpc("recycle_cosmetics", {
    p_cosmetic_ids: cosmeticIds,
    p_request_id: requestId,
  });
  if (error?.message.includes("recycle_unavailable")) {
    return { error: "You don’t have all of those any more. Refresh to see your inventory.", prize: null };
  }
  if (error?.message.includes("invalid_recycle")) {
    return { error: "Those pieces can’t be recycled together.", prize: null };
  }
  const prize = error ? null : parseLootPrize(data);
  if (!prize) return { error: "Couldn’t recycle those. Try again. You won’t use up more pieces.", prize: null };

  refreshKitchen();
  return { error: null, prize };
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

function giftError(error: { message: string } | null) {
  if (!error) return null;
  if (error.message.includes("gift_unavailable")) return "You don’t have that any more. Refresh to see your inventory.";
  if (error.message.includes("gift_requires_friend")) return "You can only send gifts to current friends.";
  return "Couldn’t send that gift. Try again.";
}

/** Retrying with the same request id never sends a second copy. */
export async function giftCosmetic(friendId: string, cosmeticId: string, requestId: string) {
  if (!isUuid(friendId) || !isCosmeticId(cosmeticId) || !isUuid(requestId)) {
    return { error: "Choose a friend to send it to." };
  }
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in to send a gift." };

  const { error } = await account.supabase.rpc("gift_cosmetic", {
    p_friend_id: friendId,
    p_cosmetic_id: cosmeticId,
    p_request_id: requestId,
  });
  if (!error) refreshKitchen();
  return { error: giftError(error) };
}

export async function giftSavedBox(friendId: string, savedId: string) {
  if (!isUuid(friendId) || !isUuid(savedId)) return { error: "Choose a friend to send it to." };
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in to send a gift." };

  const { error } = await account.supabase.rpc("gift_saved_crate", { p_friend_id: friendId, p_saved_id: savedId });
  if (!error) refreshKitchen();
  return { error: giftError(error) };
}

export async function claimGift(giftId: string) {
  if (!isUuid(giftId)) return { error: "That gift isn’t in your inbox." };
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in to claim your gift." };

  const { error } = await account.supabase.rpc("claim_gift", { p_gift_id: giftId });
  if (error?.message.includes("gift_not_found")) return { error: "That gift was taken back." };
  if (error) return { error: "Couldn’t claim that gift. Try again." };
  refreshKitchen();
  return { error: null };
}

export async function takeBackGift(giftId: string) {
  if (!isUuid(giftId)) return { error: "That gift isn’t in your inbox." };
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in to take back a gift." };

  const { error } = await account.supabase.rpc("take_back_gift", { p_gift_id: giftId });
  if (error?.message.includes("gift_not_found")) return { error: "Your friend already claimed it." };
  if (error) return { error: "Couldn’t take back that gift. Try again." };
  refreshKitchen();
  return { error: null };
}
