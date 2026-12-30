import { cosmetics, isCosmeticId, starterLook, type CosmeticId } from "../quests/catalog.ts";
import { rarities, type Rarity } from "../quests/loot-box.ts";

export type InventoryItem = { id: CosmeticId; rarity: Rarity; quantity: number };

/** Owned pieces, rarest first. Starter clothes are always there, even before the first shop visit. */
export function inventoryItems(rows: readonly { cosmetic_id: unknown; quantity: unknown; cosmetics: unknown }[]) {
  const items = new Map<CosmeticId, InventoryItem>(
    Object.values(starterLook).map((id) => [id, { id, rarity: "common", quantity: 1 }]),
  );
  for (const { cosmetic_id: id, quantity, cosmetics: piece } of rows) {
    // A piece from a newer version can't be drawn here yet.
    if (!isCosmeticId(id)) continue;
    const rarity = (piece as { rarity?: Rarity } | null)?.rarity;
    items.set(id, {
      id,
      rarity: rarity && rarities.includes(rarity) ? rarity : "common",
      quantity: typeof quantity === "number" && quantity > 1 ? quantity : 1,
    });
  }
  const rank = (item: InventoryItem) => (cosmetics[item.id].starter ? -1 : rarities.indexOf(item.rarity));
  return [...items.values()].sort(
    (a, b) => rank(b) - rank(a) || cosmetics[a.id].name.localeCompare(cosmetics[b.id].name),
  );
}
