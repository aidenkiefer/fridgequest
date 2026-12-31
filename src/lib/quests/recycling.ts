import { cosmetics, type CosmeticId } from "./catalog.ts";
import type { BoxRarity, Rarity } from "./loot-box.ts";

/** What each rarity recycles into. A Shiny is as far as it goes. The database checks the same numbers. */
export const recycleRates: Record<BoxRarity, { uses: number; makes: Rarity }> = {
  common: { uses: 3, makes: "uncommon" },
  uncommon: { uses: 3, makes: "rare" },
  rare: { uses: 5, makes: "legendary" },
  // Three of the same one, for a color the player picks.
  legendary: { uses: 3, makes: "shiny" },
};

export type RecycleSlots = readonly (CosmeticId | null)[];
export const emptySlots: RecycleSlots = [null, null, null];

/** Puts a piece in the slot it was dropped on, or in the first free one. */
export function fillSlot(slots: RecycleSlots, id: CosmeticId, uses: number, at?: number): RecycleSlots {
  const next = [...slots, ...Array<null>(Math.max(0, uses - slots.length)).fill(null)];
  const spot = at !== undefined && next[at] === null ? at : next.indexOf(null);
  if (spot < 0) return slots;
  next[spot] = id;
  return next;
}

/** Takes a piece back out. With nothing left, any rarity can go in again. */
export function clearSlot(slots: RecycleSlots, at: number): RecycleSlots {
  const next = slots.map((id, i) => (i === at ? null : id));
  return next.some(Boolean) ? next : emptySlots;
}

export const copiesIn = (slots: RecycleSlots, id: CosmeticId) => slots.filter((one) => one === id).length;

/** Whether one more copy can go in beside the pieces already there, which are all of `rarity`. */
export function canAdd(
  item: { id: CosmeticId; rarity: Rarity; quantity: number },
  slots: RecycleSlots,
  rarity: Rarity | null,
) {
  if (item.rarity === "shiny" || cosmetics[item.id].starter || item.quantity <= copiesIn(slots, item.id)) return false;
  if (rarity !== null && item.rarity !== rarity) return false;
  // One or two copies could never be finished, so they stay out.
  return item.rarity !== "legendary" || (item.quantity >= recycleRates.legendary.uses
    && slots.every((id) => id === null || id === item.id));
}
