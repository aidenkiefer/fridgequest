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

export type QuestCard = {
  id: QuestId;
  cadence: QuestCadence;
  title: string;
  target: number;
  reward: number;
  progress: number;
  complete: boolean;
  period: string;
};

export type ShopItem = {
  id: CosmeticId;
  slot: "apron" | "hat" | "background";
  name: string;
  price: number;
  owned: boolean;
};

export type QuestBoard = {
  crumbs: number;
  today: string;
  week: string;
  weekStart: string;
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
  const shop = Array.isArray(row.shop)
    ? row.shop.flatMap((item) => {
        const entry = asRecord(item);
        if (!entry || !isCosmeticId(entry.id)) return [];
        const cosmetic = cosmetics[entry.id];
        const price = asInt(entry.price);
        if (price === null || price <= 0) return [];
        return [
          {
            id: entry.id,
            slot: cosmetic.slot,
            name: cosmetic.name,
            price,
            owned: entry.owned === true || owned.includes(entry.id),
          },
        ];
      })
    : [];
  const quests = Array.isArray(row.quests)
    ? row.quests.flatMap((item) => {
        const entry = asRecord(item);
        if (!entry || !isQuestId(entry.id)) return [];
        const progress = asInt(entry.progress) ?? 0;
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
          },
        ];
      })
    : [];

  if (!quests.length) return null;

  return {
    crumbs,
    today: row.today,
    week: row.week,
    weekStart: row.week_start,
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
