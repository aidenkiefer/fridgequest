import { isCosmeticId, type CosmeticId } from "./catalog.ts";

/** What a box can hold. Players make Shinies themselves, out of Legendaries. */
export const boxRarities = ["common", "uncommon", "rare", "legendary"] as const;
export type BoxRarity = (typeof boxRarities)[number];
export const rarities = [...boxRarities, "shiny"] as const;
export type Rarity = (typeof rarities)[number];

export type LootBox = {
  id: string;
  name: string;
  price: number;
  /** Every rarity in the box, with its chance out of 1,000 and its pieces. */
  chances: { rarity: BoxRarity; perThousand: number; items: CosmeticId[] }[];
};

export type LootPrize = {
  id: CosmeticId;
  rarity: Rarity;
  isNew: boolean;
  crumbs: number;
};

const isRarity = (value: unknown): value is Rarity => rarities.includes(value as Rarity);
const isBoxRarity = (value: unknown): value is BoxRarity => boxRarities.includes(value as BoxRarity);
const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;

/**
 * One box, or null when it can't be read. A box with a piece this version
 * can't draw is hidden, because opening it could give a piece with no art.
 */
export function parseLootBox(value: unknown): LootBox | null {
  const row = value as Record<string, unknown> | null;
  if (!row || typeof row !== "object") return null;
  if (typeof row.id !== "string" || typeof row.name !== "string") return null;
  if (!isCount(row.price) || !row.price || !Array.isArray(row.chances)) return null;

  const chances: LootBox["chances"] = [];
  for (const chance of row.chances) {
    if (!isBoxRarity(chance?.rarity) || !isCount(chance.per_thousand)) return null;
    if (!Array.isArray(chance.items) || !chance.items.length || !chance.items.every(isCosmeticId)) return null;
    chances.push({ rarity: chance.rarity, perThousand: chance.per_thousand, items: chance.items });
  }
  if (chances.reduce((sum, chance) => sum + chance.perThousand, 0) !== 1000) return null;
  return { id: row.id, name: row.name, price: row.price, chances };
}

/** This week's boxes that this version can show. */
export const parseLootBoxes = (value: unknown) =>
  Array.isArray(value) ? value.map(parseLootBox).filter((box) => box !== null) : [];

export function parseLootPrize(value: unknown): LootPrize | null {
  const row = value as Record<string, unknown> | null;
  if (!row || typeof row !== "object") return null;
  if (!isCosmeticId(row.id) || !isRarity(row.rarity) || !isCount(row.crumbs)) return null;
  return { id: row.id, rarity: row.rarity, isNew: row.is_new === true, crumbs: row.crumbs };
}

/** A box the cook paid for and has not opened. */
export type SavedBox = { id: string; boxId: string; name: string };

export function parseSavedBoxes(value: unknown): SavedBox[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((row) =>
    typeof row?.id === "string" && typeof row.crate_id === "string" && typeof row.name === "string"
      ? [{ id: row.id, boxId: row.crate_id, name: row.name }]
      : [],
  );
}
