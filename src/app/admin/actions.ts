"use server";

import { revalidatePath } from "next/cache";
import type { ShopPicks } from "@/lib/admin/admin";
import { isUuid } from "@/lib/friends/friends";
import { isCosmeticId } from "@/lib/quests/catalog";
import { getAuthenticatedUser } from "@/lib/supabase/server";

// The database checks that the caller is an admin on every one of these.

export type Sendable = { kind: "piece" | "box"; id: string };

const isId = (value: unknown): value is string => typeof value === "string" && /^[a-z0-9-]{1,64}$/.test(value);
const isDay = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

function explain(error: { message: string }, fallback: string) {
  const known: Record<string, string> = {
    admin_required: "Only admins can do that.",
    authentication_required: "Sign in again to continue.",
    player_not_found: "That player’s account no longer exists.",
    not_enough_crumbs: "They don’t have that many Crumbs.",
    gift_unavailable: "That can’t be sent. Refresh to see what’s available.",
    shop_rolled_over: "The shop has moved on to a new week or month. Refresh to see it.",
    invalid_pieces: "Choose between 1 and 12 different pieces.",
    invalid_box: "That box has been retired. Refresh and choose another.",
    invalid_set: "That set no longer exists. Refresh and choose another.",
  };
  return Object.entries(known).find(([code]) => error.message.includes(code))?.[1] ?? fallback;
}

/** Retrying with the same request id never changes the balance twice. */
export async function adjustCrumbs(playerId: string, amount: number, requestId: string) {
  if (!isUuid(playerId) || !isUuid(requestId) || !Number.isInteger(amount) || !amount || Math.abs(amount) > 100_000) {
    return { error: "Enter a whole number from 1 to 100,000." };
  }
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in again to continue." };
  const { error } = await account.supabase.rpc("admin_adjust_crumbs", {
    p_player_id: playerId,
    p_amount: amount,
    p_request_id: requestId,
  });
  if (error) return { error: explain(error, "Couldn’t change their Crumbs. Try again. It won’t count twice.") };
  revalidatePath("/admin");
  return { error: null };
}

/** Retrying with the same request id never sends twice. */
export async function sendGift(playerId: string, item: Sendable, quantity: number, requestId: string) {
  if (!isUuid(playerId)) return { error: "Choose a player." };
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) return { error: "Send between 1 and 50." };
  if (!isId(item?.id) || !isUuid(requestId)) return { error: "That can’t be sent." };
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in again to continue." };
  const { error } = await account.supabase.rpc("admin_send_gift", {
    p_player_id: playerId,
    p_cosmetic_id: item.kind === "piece" ? item.id : null,
    p_crate_id: item.kind === "box" ? item.id : null,
    p_quantity: quantity,
    p_request_id: requestId,
  });
  return { error: error ? explain(error, "Couldn’t send that. Try again. It won’t be sent twice.") : null };
}

export async function saveShop(weekStart: string, monthStart: string, picks: ShopPicks) {
  if (!isDay(weekStart) || !isDay(monthStart)) return { error: "Refresh and try again." };
  const { pieces, boxes, set } = picks;
  if ((pieces && !pieces.every(isCosmeticId)) || (boxes && !boxes.every(isId)) || (set && !isId(set))) {
    return { error: "Refresh and try again." };
  }
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in again to continue." };
  const { error } = await account.supabase.rpc("admin_save_shop", {
    p_week_start: weekStart,
    p_month_start: monthStart,
    p_pieces: pieces,
    p_box_ids: boxes,
    p_set_id: set,
  });
  if (error) return { error: explain(error, "Couldn’t update the shop. Try again.") };
  revalidatePath("/admin/shop");
  revalidatePath("/shop");
  return { error: null };
}

export async function reviewReport(reportId: string) {
  if (!isUuid(reportId)) return { error: "That report no longer exists." };
  const account = await getAuthenticatedUser();
  if (!account) return { error: "Sign in again to continue." };
  const { error } = await account.supabase.rpc("admin_review_report", { p_report_id: reportId });
  if (error) return { error: explain(error, "Couldn’t close that report. Try again.") };
  revalidatePath("/admin/reports");
  return { error: null };
}
