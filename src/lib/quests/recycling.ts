import type { CosmeticId } from "./catalog.ts";
import type { Rarity } from "./loot-box.ts";

/** What each rarity recycles into. The database checks the same numbers. */
export const recycleRates: Partial<Record<Rarity, { uses: number; makes: Rarity }>> = {
  common: { uses: 3, makes: "uncommon" },
  uncommon: { uses: 3, makes: "rare" },
  rare: { uses: 5, makes: "legendary" },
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
