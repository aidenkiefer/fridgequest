import type { QuestPay } from "../quests/board.ts";
import { isCosmeticId, type CosmeticId } from "../quests/catalog.ts";
import {
  isCadence,
  isShape,
  matchingRecipes,
  suggestCrumbs,
  type GoalRecipe,
  type QuestCadence,
  type QuestGoal,
  type QuestShape,
} from "../quests/shapes.ts";
import { isFlavor } from "../tags/types.ts";

/** One reward per quest. */
export type QuestPrize =
  | { kind: "crumbs"; crumbs: number }
  | { kind: "cosmetic"; id: CosmeticId }
  | { kind: "crate"; id: string }
  | { kind: "background" };

export type QuestDraft = {
  id: string;
  shape: QuestShape;
  target: number;
  detail: string | null;
  title: string;
  cadence: QuestCadence;
  prize: QuestPrize;
  everyone: boolean;
  /** Who gets it when it isn't for everyone. */
  players: string[];
  enabled: boolean;
  /** Calendar dates, both included. */
  startsOn: string | null;
  endsOn: string | null;
};

export type AdminQuest = QuestDraft & { started: number; finished: number };
export type QuestPlan = {
  quests: AdminQuest[];
  recipes: GoalRecipe[];
  ingredients: { id: string; name: string }[];
};

type Row = Record<string, unknown>;
const record = (value: unknown): Row => (value && typeof value === "object" && !Array.isArray(value) ? (value as Row) : {});
const rows = (value: unknown): Row[] => (Array.isArray(value) ? value.map(record) : []);
const text = (value: unknown) => (typeof value === "string" && value ? value : null);
const count = (value: unknown) => (Number.isInteger(value) ? (value as number) : 0);
const strings = (value: unknown) => (Array.isArray(value) ? value.filter((one) => typeof one === "string") : []);

function parsePrize(row: Row): QuestPrize {
  const crate = text(row.reward_crate);
  if (row.reward_kind === "crate" && crate) return { kind: "crate", id: crate };
  if (row.reward_kind === "cosmetic" && isCosmeticId(row.reward_cosmetic)) return { kind: "cosmetic", id: row.reward_cosmetic };
  if (row.reward_kind === "background") return { kind: "background" };
  return { kind: "crumbs", crumbs: count(row.reward_crumbs) };
}

export function parseQuestPlan(value: unknown): QuestPlan {
  const plan = record(value);
  return {
    quests: rows(plan.quests).flatMap((row) => {
      const [id, title] = [text(row.id), text(row.title)];
      if (!id || !title || !isShape(row.shape) || !isCadence(row.cadence)) return [];
      return [{
        id,
        shape: row.shape,
        target: count(row.target),
        detail: text(row.detail),
        title,
        cadence: row.cadence,
        prize: parsePrize(row),
        everyone: row.everyone === true,
        players: strings(row.players),
        enabled: row.enabled === true,
        startsOn: text(row.starts_on),
        endsOn: text(row.ends_on),
        started: count(row.started),
        finished: count(row.finished),
      }];
    }),
    recipes: rows(plan.recipes).flatMap((row) => {
      const [id, title] = [text(row.id), text(row.title)];
      if (!id || !title) return [];
      return [{ id, title, seconds: count(row.seconds), ingredients: strings(row.ingredients), flavors: strings(row.flavors).filter(isFlavor) }];
    }),
    ingredients: rows(plan.ingredients).flatMap((row) => {
      const [id, name] = [text(row.id), text(row.name)];
      return id && name ? [{ id, name }] : [];
    }),
  };
}

/** The row private.quests expects. */
export function questRow({ id, shape, target, detail, title, cadence, prize, everyone, enabled, startsOn, endsOn }: QuestDraft) {
  return {
    id,
    shape,
    target,
    detail,
    title,
    cadence,
    reward_kind: prize.kind,
    reward_crumbs: prize.kind === "crumbs" ? prize.crumbs : 0,
    reward_cosmetic: prize.kind === "cosmetic" ? prize.id : null,
    reward_crate: prize.kind === "crate" ? prize.id : null,
    everyone,
    enabled,
    starts_on: startsOn || null,
    ends_on: endsOn || null,
  };
}

/** The reward as players see it. */
export function prizePay(prize: QuestPrize, boxName: (id: string) => string): QuestPay {
  switch (prize.kind) {
    case "crumbs": return { kind: "crumbs", amount: prize.crumbs };
    case "cosmetic": return { kind: "piece", id: prize.id, won: false };
    case "crate": return { kind: "box", id: prize.id, name: boxName(prize.id) };
    case "background": return { kind: "surprise", name: "Random background" };
  }
}

/** Suggested Crumbs, and how many starter recipes the goal can be met with. */
export function rateGoal(goal: QuestGoal, recipes: readonly GoalRecipe[]) {
  const matches = matchingRecipes(goal, recipes);
  return { matches, crumbs: suggestCrumbs(goal, matches === null ? null : matches / recipes.length) };
}

/** Where a quest is in its life. `today` is a calendar date. */
export function questState({ enabled, startsOn, endsOn }: Pick<QuestDraft, "enabled" | "startsOn" | "endsOn">, today: string) {
  if (!enabled) return "off";
  if (endsOn && endsOn < today) return "ended";
  if (startsOn && startsOn > today) return "later";
  return "live";
}

/** The most Crumbs the live quests for everyone pay in a week. Specials pay only once, so they don't count. */
export function weeklyCrumbs(quests: readonly QuestDraft[], today: string) {
  return quests.reduce((sum, quest) => {
    if (!quest.everyone || quest.prize.kind !== "crumbs" || questState(quest, today) !== "live") return sum;
    return sum + quest.prize.crumbs * { daily: 7, weekly: 1, special: 0 }[quest.cadence];
  }, 0);
}
