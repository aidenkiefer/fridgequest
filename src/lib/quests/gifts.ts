import { isCosmeticId, type CosmeticId } from "./catalog.ts";
import { rarities, type Rarity } from "./loot-box.ts";

export type GiftItem =
  | { kind: "piece"; id: CosmeticId; rarity: Rarity }
  | { kind: "box"; id: string; name: string };

/** A gift nobody has claimed yet, sent to or by this cook. */
export type WaitingGift = { id: string; received: boolean; friendId: string; item: GiftItem };

function giftItem(row: Record<string, unknown>): GiftItem | null {
  if (typeof row.crate_id === "string" && typeof row.crate_name === "string") {
    return { kind: "box", id: row.crate_id, name: row.crate_name };
  }
  // A piece from a newer version stays in the inbox until this one can draw it.
  if (!isCosmeticId(row.cosmetic_id)) return null;
  const rarity = rarities.find((one) => one === row.rarity) ?? "common";
  return { kind: "piece", id: row.cosmetic_id, rarity };
}

export function parseGifts(value: unknown): WaitingGift[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((row) => {
    if (typeof row?.id !== "string" || typeof row.friend_id !== "string") return [];
    const item = giftItem(row);
    return item ? [{ id: row.id, received: row.received === true, friendId: row.friend_id, item }] : [];
  });
}
