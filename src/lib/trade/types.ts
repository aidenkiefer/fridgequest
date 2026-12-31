import type { Json } from "@/lib/supabase/database.types";
import type { FriendCook } from "@/lib/friends/friends";

export type TradeKind = "cosmetic" | "crate" | "crumbs";
export type TradeItem = { kind: TradeKind; item_key: string; label: string; amount: number };
export type TradeAsset = Omit<TradeItem, "amount"> & { art_id: string; quantity: number; value: number };
export type TradeSlot = TradeItem & { cook_id: string; slot: number; value: number; art_id: string };
export type TradeInvite = { id: string; initiator_id: string; name: string };
export type TradeDelivery = { id: string; sender: string; items: TradeItem[] };

export type TradeLobby = {
  id: string;
  viewer: string;
  initiator_id: string;
  status: "pending" | "open" | "completed" | "cancelled" | "declined" | "expired";
  revision: number;
  players: FriendCook[];
  locked: string[];
  confirmed: string[];
  slots: TradeSlot[];
  messages: { id: number; sender_id: string; body: string }[];
};

export type TradeChange = {
  p_command: "edit" | "lock" | "unlock" | "confirm";
  p_slot?: number;
  p_kind?: TradeKind;
  p_key?: string;
  p_amount?: number;
};

// These JSON payloads come from the corresponding projection in the trade migration.
export function tradeList<T>(data: Json | null): T[] {
  return Array.isArray(data) ? (data as T[]) : [];
}

export function readLobby(data: Json | null): TradeLobby | null {
  return data && typeof data === "object" && !Array.isArray(data) && typeof data.status === "string"
    ? (data as TradeLobby) : null;
}

export function tradeItemName(item: TradeItem) {
  return item.kind === "crumbs" ? `${item.amount.toLocaleString()} Crumbs` : item.label;
}

export function tradeError(message: string) {
  switch (message) {
    case "trade_offer_changed": return "The offer changed. Review the latest trade and try again.";
    case "trade_empty_offer": return "Each chef must offer at least one thing.";
    case "trade_value_gap": return "The larger offer can be worth up to 50 times the smaller offer.";
    case "trade_asset_unavailable": return "An item or Crumb balance changed. Unlock and update the affected offer.";
    case "trade_slot_locked":
    case "trade_requires_locks": return "The lock status changed. Review the latest trade.";
    case "trade_crumbs_slot": return "Put all offered Crumbs in one slot.";
    case "trade_rate_limit": return "Give it a moment, then try again.";
    case "trade_requires_friend":
    case "trade_not_found":
    case "trade_not_pending":
    case "trade_unavailable": return "This trade is no longer available.";
    case "invalid_message": return "Enter a message of 1–500 characters.";
    default: return "Couldn’t reach the trade. Please try again.";
  }
}
