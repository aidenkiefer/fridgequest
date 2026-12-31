import {
  cosmetics,
  isCosmeticId,
  mapCosmetic,
  starterLook,
  type CosmeticId,
} from "./catalog.ts";
import type { LootBox } from "./loot-box.ts";
import { isCadence, isShape, type QuestCadence, type QuestShape } from "./shapes.ts";

/** What a quest pays. `surprise` is anything that has no picture yet, such as a random background. */
export type QuestPay =
  | { kind: "crumbs"; amount: number }
  | { kind: "piece"; id: CosmeticId; won: boolean }
  | { kind: "box"; id: string; name: string }
  | { kind: "surprise"; name: string };

export type QuestCard = {
  id: string;
  /** Null when this version doesn't know the shape. The quest still works. */
  shape: QuestShape | null;
  cadence: QuestCadence;
  title: string;
  target: number;
  pay: QuestPay;
  progress: number;
  complete: boolean;
  /** Finished by the meal the cook logged last. */
  fromLastMeal: boolean;
  /** The last day it can be done, as a calendar date. */
  endsOn: string | null;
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
  /** Names by id, for quests in the Crumb activity. */
  questTitles: Record<string, string>;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asInt(value: unknown) {
  return typeof value === "number" && Number.isInteger(value) ? value : null;
}

function parsePay(entry: Record<string, unknown>): QuestPay {
  const { reward, reward_kind: kind, reward_item: item, reward_name: name, prize } = entry;
  if (isCosmeticId(prize)) return { kind: "piece", id: prize, won: true };
  if (typeof reward === "number" && reward > 0) return { kind: "crumbs", amount: reward };
  if (kind === "crate" && typeof item === "string") {
    return { kind: "box", id: item, name: typeof name === "string" ? name : "Loot box" };
  }
  if (kind === "cosmetic") {
    return isCosmeticId(item) ? { kind: "piece", id: item, won: false } : { kind: "surprise", name: "New cosmetic" };
  }
  return { kind: "surprise", name: "Random background" };
}

export function parseQuests(value: unknown): QuestCard[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const entry = asRecord(item);
    if (!entry || typeof entry.id !== "string" || typeof entry.title !== "string" || !isCadence(entry.cadence)) return [];
    const target = asInt(entry.target);
    if (!target || target < 1) return [];
    const progress = typeof entry.progress === "number" && entry.progress >= 0 ? entry.progress : 0;
    return [{
      id: entry.id,
      shape: isShape(entry.shape) ? entry.shape : null,
      cadence: entry.cadence,
      title: entry.title,
      target,
      pay: parsePay(entry),
      progress,
      complete: entry.complete === true,
      fromLastMeal: entry.from_last_meal !== false,
      endsOn: typeof entry.ends_on === "string" ? entry.ends_on : null,
    }];
  });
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
  if (typeof row.week_start !== "string" || !Array.isArray(row.quests)) return null;

  const owned = Array.isArray(row.owned)
    ? row.owned.filter(isCosmeticId)
    : [];
  const equippedRow = asRecord(row.equipped) ?? {};
  // Each rarity is a row: its hat, then its apron.
  const shop = parseShopItems(row.shop, owned)?.sort((a, b) => a.price - b.price || b.slot.localeCompare(a.slot));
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
    quests: parseQuests(row.quests),
    questTitles: Object.fromEntries(
      Object.entries(asRecord(row.quest_titles) ?? {}).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
    ),
  };
}

export function kitchenTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}
