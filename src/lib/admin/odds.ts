import { rarities, type Rarity } from "../quests/loot-box.ts";
import type { CatalogPiece } from "./admin.ts";

/** Chances out of 1,000 for each rarity. Zero leaves the rarity out of the box. */
export type OddsSpread = Record<Rarity, number>;
export type OddsTemplate = { id: string; name: string; spread: OddsSpread; boxes: string[] };

export const newSpread = (): OddsSpread => ({ common: 1000, uncommon: 0, rare: 0, legendary: 0 });

export const oddsTotal = (spread: OddsSpread) => rarities.reduce((sum, rarity) => sum + spread[rarity], 0);

export function isSpread(value: unknown): value is OddsSpread {
  const spread = value as OddsSpread | null;
  return !!spread && typeof spread === "object"
    && rarities.every((rarity) => Number.isInteger(spread[rarity]) && spread[rarity] >= 0)
    && oddsTotal(spread) === 1000;
}

export function parseOdds(value: unknown): OddsTemplate[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((row) => {
    const spread = Object.fromEntries(rarities.map((rarity) => [rarity, row?.[rarity]]));
    if (typeof row?.id !== "string" || typeof row.name !== "string" || !isSpread(spread)) return [];
    const boxes = Array.isArray(row.boxes) ? row.boxes.filter((id: unknown) => typeof id === "string") : [];
    return [{ id: row.id, name: row.name, spread, boxes }];
  });
}

/** "12.5" as 125 in 1,000, or null when it isn't a percentage with at most one decimal. */
export function perThousand(percent: string) {
  const match = /^(\d{1,3})(?:\.(\d)0*|\.)?$/.exec(percent.trim());
  const share = match ? Number(match[1]) * 10 + Number(match[2] ?? 0) : null;
  return share !== null && share <= 1000 ? share : null;
}

/** What each rarity costs in the shop. */
export function rarityPrices(pieces: readonly CatalogPiece[]): OddsSpread {
  const price = (rarity: Rarity) => pieces.find((piece) => piece.rarity === rarity && !piece.starter)?.price ?? 0;
  return { common: price("common"), uncommon: price("uncommon"), rare: price("rare"), legendary: price("legendary") };
}

/** The average prize in Crumbs, at shop prices. */
export const averagePrize = (spread: OddsSpread, prices: OddsSpread) =>
  Math.round(rarities.reduce((sum, rarity) => sum + spread[rarity] * prices[rarity], 0) / 1000);
