import { wearables } from "./wearables.ts";

export const currencyName = "crumbs";

export const quests = {
  "cook-meal": {
    cadence: "daily",
    title: "Cook a meal today",
    target: 1,
    reward: 8,
  },
  "quick-meal": {
    cadence: "daily",
    title: "Cook a meal under 20 minutes",
    target: 1,
    reward: 10,
  },
  "rescue-expiring": {
    cadence: "weekly",
    title: "Rescue 2 expiring items this week",
    target: 2,
    reward: 20,
  },
  "cook-three": {
    cadence: "weekly",
    title: "Cook 3 meals this week",
    target: 3,
    reward: 16,
  },
} as const;

export type QuestId = keyof typeof quests;
export type QuestCadence = (typeof quests)[QuestId]["cadence"];

export const cosmeticSlots = ["apron", "hat", "background"] as const;
export type CosmeticSlot = (typeof cosmeticSlots)[number];

const classicCosmetics = {
  white: {
    slot: "apron",
    name: "White apron",
    price: 0,
    starter: true,
    cloth: "#fffdf5",
    hem: "#e4d3b0",
  },
  strawberry: {
    slot: "apron",
    name: "Strawberry apron",
    price: 12,
    starter: false,
    cloth: "#ff8b89",
    hem: "#d64555",
  },
  mint: {
    slot: "apron",
    name: "Mint apron",
    price: 12,
    starter: false,
    cloth: "#9be4be",
    hem: "#3d9a72",
  },
  gingham: {
    slot: "apron",
    name: "Gingham apron",
    price: 12,
    starter: false,
    cloth: "#ffe9a0",
    hem: "#e0b84a",
  },
  cocoa: {
    slot: "apron",
    name: "Cocoa apron",
    price: 12,
    starter: false,
    cloth: "#c4844e",
    hem: "#8a4e32",
  },
  toque: {
    slot: "hat",
    name: "White chef hat",
    price: 0,
    starter: true,
    cloth: "#fefcf1",
    band: "#efe4c8",
  },
  berry: {
    slot: "hat",
    name: "Berry chef hat",
    price: 12,
    starter: false,
    cloth: "#ff8b89",
    band: "#d64555",
  },
  "mint-toque": {
    slot: "hat",
    name: "Mint chef hat",
    price: 12,
    starter: false,
    cloth: "#9be4be",
    band: "#3d9a72",
  },
  baker: {
    slot: "hat",
    name: "Baker cap",
    price: 12,
    starter: false,
    cloth: "#ffe9a0",
    band: "#e0b84a",
  },
  bandana: {
    slot: "hat",
    name: "Kitchen bandana",
    price: 12,
    starter: false,
    cloth: "#6acaff",
    band: "#3a7ca5",
  },
  cream: {
    slot: "background",
    name: "Cream kitchen",
    price: 0,
    starter: true,
    fill: "#bcf1df",
    check: "#ffffff40",
  },
  "butter-tile": {
    slot: "background",
    name: "Butter tile",
    price: 16,
    starter: false,
    fill: "#ffe9a0",
    check: "#fff6d455",
  },
  "mint-check": {
    slot: "background",
    name: "Mint check",
    price: 16,
    starter: false,
    fill: "#9be4be",
    check: "#eaffdc66",
  },
  "berry-kitchen": {
    slot: "background",
    name: "Berry kitchen",
    price: 16,
    starter: false,
    fill: "#ffb4b0",
    check: "#ffe1df66",
  },
  "night-pantry": {
    slot: "background",
    name: "Night pantry",
    price: 16,
    starter: false,
    fill: "#5c3d48",
    check: "#7a556044",
  },
} as const;

export const cosmetics = { ...classicCosmetics, ...wearables };

export type CosmeticId = keyof typeof cosmetics;

export const starterLook = {
  apron: "white",
  hat: "toque",
  background: "cream",
} as const;

export function isQuestId(value: unknown): value is QuestId {
  return typeof value === "string" && Object.hasOwn(quests, value);
}

export function isCosmeticId(value: unknown): value is CosmeticId {
  return typeof value === "string" && Object.hasOwn(cosmetics, value);
}

export function cosmeticSlot(id: CosmeticId): CosmeticSlot {
  return cosmetics[id].slot;
}

export function starterCosmetic(slot: CosmeticSlot): CosmeticId {
  return starterLook[slot];
}

export function mapCosmetic(
  slot: CosmeticSlot,
  value: unknown,
): CosmeticId {
  if (isCosmeticId(value) && cosmetics[value].slot === slot) return value;
  if (slot === "apron" && (value === "default" || value === "white")) {
    return "white";
  }
  if (slot === "hat" && (value === "default" || value === "toque")) {
    return "toque";
  }
  return starterLook[slot];
}

export function recipeMinutes(
  steps: readonly { timer_seconds: number | null }[],
) {
  const seconds = steps.reduce(
    (total, step) => total + (step.timer_seconds ?? 0),
    0,
  );
  return seconds > 0 ? seconds / 60 : null;
}

export function isQuickMeal(
  steps: readonly { timer_seconds: number | null }[],
) {
  const minutes = recipeMinutes(steps);
  return minutes !== null && minutes <= 20;
}
