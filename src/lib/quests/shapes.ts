import { isFlavor, type FlavorKey } from "../tags/types.ts";

/**
 * Quests are built from shapes: a goal the database knows how to check, with blanks to
 * fill in. Adding one takes an entry here and a case in private.meal_quest_amount, or a
 * trigger that calls private.advance_quests. See docs/quests.md.
 */

export const cadences = ["daily", "weekly", "special"] as const;
export type QuestCadence = (typeof cadences)[number];

/** What the second blank holds, for the shapes that have one. */
export type QuestDetail = "minutes" | "ingredients" | "flavor" | "ingredient" | "recipe";

type Shape = {
  /** The goal with its blanks showing. */
  blank: string;
  icon: `/art/${string}.png`;
  /** What counts, where the title alone could mislead. */
  counts: string;
  /** What one step is worth in Crumbs. Meal shapes with a detail add how rare a match is. */
  crumbs: number;
  detail?: QuestDetail;
  title: (target: number, detail: string) => string;
};

const some = (count: number, one: string, many: string) => (count === 1 ? one : `${count} ${many}`);
const meals = (count: number) => some(count, "a meal", "meals");

export const shapes = {
  "cook-meals": {
    blank: "Cook __ meals",
    icon: "/art/nav/cooking.png",
    counts: "Every cooked recipe. A ready meal adds 0.4 and a leftover 0.15.",
    crumbs: 8,
    title: (target) => `Cook ${meals(target)}`,
  },
  "quick-meals": {
    blank: "Cook __ meals in under __ minutes",
    icon: "/art/status/expiring.png",
    counts: "Recipes whose step timers add up to this or less. A recipe with no timers never counts.",
    crumbs: 8,
    detail: "minutes",
    title: (target, minutes) => `Cook ${meals(target)} in under ${minutes} minutes`,
  },
  "big-meals": {
    blank: "Cook __ meals with __ or more ingredients",
    icon: "/art/icons/grocery.png",
    counts: "Different ingredients in the recipe.",
    crumbs: 8,
    detail: "ingredients",
    title: (target, count) => `Cook ${meals(target)} with ${count} or more ingredients`,
  },
  "flavor-meals": {
    blank: "Cook __ meals with a __ flavor",
    icon: "/art/icons/heart.png",
    counts: "Recipes with a flavor score of 3 or more out of 5.",
    crumbs: 8,
    detail: "flavor",
    title: (target, flavor) => `Cook ${some(target, `${flavor === "umami" ? "an" : "a"} ${flavor} meal`, `${flavor} meals`)}`,
  },
  "ingredient-meals": {
    blank: "Cook __ meals with __",
    icon: "/art/nav/pantry.png",
    counts: "Recipes that use this ingredient.",
    crumbs: 8,
    detail: "ingredient",
    title: (target, food) => `Cook ${meals(target)} with ${food.toLowerCase()}`,
  },
  "recipe-meals": {
    blank: "Cook one recipe __ times",
    icon: "/art/nav/recipes.png",
    counts: "This starter recipe, or a player’s own version of it.",
    crumbs: 8,
    detail: "recipe",
    title: (target, recipe) => `Cook ${recipe}${target === 1 ? "" : ` ${target} times`}`,
  },
  "cook-days": {
    blank: "Cook on __ different days",
    icon: "/art/nav/home.png",
    counts: "Days with at least one cooked recipe.",
    crumbs: 10,
    title: (target) => `Cook on ${some(target, "any day", "different days")}`,
  },
  "new-recipes": {
    blank: "Try __ new recipes",
    icon: "/art/icons/new-recipe.png",
    counts: "The first time a player ever cooks a recipe.",
    crumbs: 14,
    title: (target) => `Try ${some(target, "a new recipe", "new recipes")}`,
  },
  "rescue-items": {
    blank: "Use __ expiring items",
    icon: "/art/status/fresh.png",
    counts: "Pantry items cooked with 3 days or less to go. Each item counts once.",
    crumbs: 13,
    title: (target) => `Use ${some(target, "an expiring item", "expiring items")}`,
  },
  "share-meals": {
    blank: "Share __ meals with friends",
    icon: "/art/icons/inbox.png",
    counts: "The first time each meal is shared.",
    crumbs: 5,
    title: (target) => `Share ${meals(target)} with friends`,
  },
  "add-friends": {
    blank: "Add __ new friends",
    icon: "/art/icons/friends.png",
    counts: "Accepted requests, for both players. Adding the same person again never counts.",
    crumbs: 20,
    title: (target) => `Add ${some(target, "a new friend", "new friends")}`,
  },
  "trade-friends": {
    blank: "Trade with __ friends",
    icon: "/art/nav/shop.png",
    counts: "Finished trades, one for each different friend.",
    crumbs: 10,
    title: (target) => `Trade with ${some(target, "a friend", "friends")}`,
  },
} as const satisfies Record<string, Shape>;

export type QuestShape = keyof typeof shapes;
export const shapeIds = Object.keys(shapes) as QuestShape[];
export const questShape = (shape: QuestShape): Shape => shapes[shape];

export const isShape = (value: unknown): value is QuestShape => typeof value === "string" && Object.hasOwn(shapes, value);
export const isCadence = (value: unknown): value is QuestCadence => cadences.some((one) => one === value);

/** A day only has one day in it. */
export const allowedCadences = (shape: QuestShape) =>
  cadences.filter((cadence) => shape !== "cook-days" || cadence !== "daily");

export type QuestGoal = { shape: QuestShape; target: number; detail: string | null; cadence: QuestCadence };

/** `detailName` is the ingredient or recipe by name. */
export function questTitle({ shape, target, cadence }: QuestGoal, detailName: string) {
  const when = { daily: " today", weekly: " this week", special: "" }[cadence];
  return questShape(shape).title(target, detailName) + when;
}

/** What a starter recipe can count for. */
export type GoalRecipe = { id: string; title: string; seconds: number; ingredients: string[]; flavors: FlavorKey[] };

/** The starter recipes a goal can be met with, or null when it isn't about the recipe. */
export function matchingRecipes({ shape, detail }: Pick<QuestGoal, "shape" | "detail">, recipes: readonly GoalRecipe[]) {
  const amount = Number(detail);
  const matches: Partial<Record<QuestShape, (recipe: GoalRecipe) => boolean>> = {
    "quick-meals": ({ seconds }) => seconds > 0 && seconds <= amount * 60,
    "big-meals": ({ ingredients }) => amount > 0 && ingredients.length >= amount,
    "flavor-meals": ({ flavors }) => isFlavor(detail) && flavors.includes(detail),
    "ingredient-meals": ({ ingredients }) => detail !== null && ingredients.includes(detail),
    "recipe-meals": ({ id }) => id === detail,
  };
  const match = matches[shape];
  return match ? recipes.filter(match).length : null;
}

/**
 * Suggested Crumbs. One step is worth its shape's Crumbs, plus 2 each time the number
 * of recipes that fit halves. More steps are worth less each when there is a week for
 * them (3 meals pay double, not triple), and full price when they all have to fit in a
 * day. The numbers are set so the first quests come out at the rewards they already had.
 */
export function suggestCrumbs({ shape, target, cadence }: QuestGoal, share: number | null = null) {
  const rarity = share ? 2 * Math.log2(1 / share) : 0;
  const steps = target ** (cadence === "daily" ? 1 : 0.63);
  return Math.min(1000, Math.max(1, Math.round((questShape(shape).crumbs + rarity) * steps)));
}

export function difficulty(crumbs: number) {
  return crumbs <= 10 ? "Easy" : crumbs <= 25 ? "Medium" : "Hard";
}
