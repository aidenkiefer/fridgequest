import {
  cosmetics,
  isCosmeticId,
  isQuestId,
  mapCosmetic,
  starterLook,
  type CosmeticId,
  type QuestCadence,
  type QuestId,
} from "./catalog.ts";
import type { LootBox } from "./loot-box.ts";

export type QuestCard = {
  id: QuestId;
  cadence: QuestCadence;
  title: string;
  target: number;
  reward: number;
  progress: number;
  complete: boolean;
  period: string;
  /** The cosmetic this quest paid, when it pays one instead of crumbs. */
  prize: CosmeticId | null;
};

export type ShopItem = {
  id: CosmeticId;
  slot: "apron" | "hat" | "background";
  name: string;
  price: number;
  owned: boolean;
  rarity: "common" | "uncommon" | "rare" | "legendary";
};

export type MonthlySet = { name: string; resetsAt: string; items: ShopItem[] };

export type CrumbActivity = {
  source: string;
  event_key: string;
  amount_hundredths: number;
  created_at: string;
};

export type QuestBoard = {
  crumbs: number;
  today: string;
  week: string;
  weekStart: string;
  shopResetsAt: string | null;
  inventory: Partial<Record<CosmeticId, number>>;
  activity: CrumbActivity[];
  /** The boxes on sale this week. */
  lootBoxes: LootBox[];
  monthlySet: MonthlySet | null;
  owned: CosmeticId[];
  equipped: {
    apron: CosmeticId;
    hat: CosmeticId;
    background: CosmeticId;
  };
  shop: ShopItem[];
  quests: QuestCard[];
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asInt(value: unknown) {
  return typeof value === "number" && Number.isInteger(value) ? value : null;
}

/** The pieces this version can draw, each with the price the database charges. */
function parseShopItems(value: unknown, owned: readonly CosmeticId[]): ShopItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const entry = asRecord(item);
    if (!entry || !isCosmeticId(entry.id)) return [];
    const { slot, name } = cosmetics[entry.id];
    const price = asInt(entry.price);
    if (price === null || price <= 0) return [];
    const rarity: ShopItem["rarity"] =
      entry.rarity === "uncommon" || entry.rarity === "rare" || entry.rarity === "legendary"
        ? entry.rarity
        : "common";
    return [{ id: entry.id, slot, name, price, rarity, owned: entry.owned === true || owned.includes(entry.id) }];
  });
}

/** This month's legendary hat and apron, or null when there is no set to show. */
export function parseMonthlySet(value: unknown): MonthlySet | null {
  const row = asRecord(value);
  if (!row || typeof row.name !== "string" || typeof row.resets_at !== "string") return null;
  const items = parseShopItems(row.items, []);
  return items.length ? { name: row.name, resetsAt: row.resets_at, items } : null;
}

export function parseQuestBoard(value: unknown): QuestBoard | null {
  const row = asRecord(value);
  if (!row) return null;
  const crumbs = asInt(row.crumbs);
  if (crumbs === null || crumbs < 0) return null;
  if (typeof row.today !== "string" || typeof row.week !== "string") return null;
  if (typeof row.week_start !== "string") return null;

  const owned = Array.isArray(row.owned)
    ? row.owned.filter(isCosmeticId)
    : [];
  const equippedRow = asRecord(row.equipped) ?? {};
  // Each rarity is a row: its hat, then its apron.
  const shop = parseShopItems(row.shop, owned)?.sort((a, b) => a.price - b.price || b.slot.localeCompare(a.slot));
  const quests = Array.isArray(row.quests)
    ? row.quests.flatMap((item) => {
        const entry = asRecord(item);
        if (!entry || !isQuestId(entry.id)) return [];
        const progress =
          typeof entry.progress === "number" && Number.isFinite(entry.progress) && entry.progress >= 0
            ? entry.progress
            : 0;
        const target = asInt(entry.target);
        const reward = asInt(entry.reward);
        const cadence: QuestCadence | null =
          entry.cadence === "daily" || entry.cadence === "weekly"
            ? entry.cadence
            : null;
        if (target === null || reward === null || cadence === null) return [];
        if (typeof entry.title !== "string" || typeof entry.period !== "string") {
          return [];
        }
        return [
          {
            id: entry.id,
            cadence,
            title: entry.title,
            target,
            reward,
            progress,
            complete: entry.complete === true || progress >= target,
            period: entry.period,
            prize: isCosmeticId(entry.prize) ? entry.prize : null,
          },
        ];
      })
    : [];

  if (!quests.length) return null;

  const inventoryRow = asRecord(row.inventory) ?? {};
  const inventory: QuestBoard["inventory"] = {};
  for (const id of owned) {
    inventory[id] = Math.max(1, asInt(inventoryRow[id]) ?? 1);
  }

  return {
    crumbs,
    today: row.today,
    week: row.week,
    weekStart: row.week_start,
    shopResetsAt: typeof row.shop_resets_at === "string" ? row.shop_resets_at : null,
    inventory,
    activity: [],
    lootBoxes: [],
    monthlySet: null,
    owned: owned.length ? owned : [starterLook.apron, starterLook.hat, starterLook.background],
    equipped: {
      apron: mapCosmetic("apron", equippedRow.apron),
      hat: mapCosmetic("hat", equippedRow.hat),
      background: mapCosmetic("background", equippedRow.background),
    },
    shop,
    quests,
  };
}

export function kitchenTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}
