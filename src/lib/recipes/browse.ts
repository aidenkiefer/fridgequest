import type { BrowseRecipe } from "../../components/recipes/recipe-browser";
import {
  costLabel,
  effortLabel,
  flavorLabel,
  kitchenTagLabel,
  topFlavors,
  type FlavorKey,
  type KitchenTag,
} from "../tags/types.ts";
import { matchRecipes, type PantryLot, type RecipeMatch, type RecipeRequirement } from "./matching.ts";
import { mealLabels, mealsFor, type Meal } from "./meals.ts";

const { vegetarian, vegan, cozy, soupy, creamy, crispy, crunchy } = kitchenTagLabel;

/**
 * "one" replaces the last choice, "any" widens the list with each choice, and
 * "every" narrows it. Different groups always narrow each other.
 */
export const filterGroups = {
  pantry: { title: "In my kitchen", pick: "one", options: { ready: "Ready now", almost: "Missing 1–2" } },
  time: { title: "Time", pick: "one", options: { "15": "15 min or less", "30": "30 min or less", "60": "An hour or less" } },
  diet: { title: "Diet", pick: "every", options: { vegetarian, vegan, "high-protein": "High protein" } },
  style: { title: "Style", pick: "any", options: { cozy, soupy, creamy, crispy, crunchy, "one-pot": kitchenTagLabel["one-pot"] } },
  flavor: { title: "Flavor", pick: "any", options: flavorLabel },
  cost: { title: "Cost", pick: "any", options: costLabel },
  from: { title: "From", pick: "one", options: { mine: "My recipes", starters: "Starters" } },
} as const satisfies Record<string, { title: string; pick: "one" | "any" | "every"; options: Record<string, string> }>;

export const sortLabels = {
  best: "Best match",
  quick: "Quickest",
  title: "A to Z",
} as const;

export type FilterGroup = keyof typeof filterGroups;
export const groupKeys = Object.keys(filterGroups) as FilterGroup[];
export type RecipeSort = keyof typeof sortLabels;
export type RecipeView = {
  /** Null is the meal picker, before any list. */
  meal: Meal | "all" | null;
  query: string;
  sort: RecipeSort;
  filters: { [Group in FilterGroup]?: readonly string[] };
  /** Ingredient keys from the pantry, and whether a recipe needs all of them or any one. */
  includes: readonly string[];
  match: "all" | "any";
};

export const emptyView: RecipeView = {
  meal: null,
  query: "",
  sort: "best",
  filters: {},
  includes: [],
  match: "all",
};

/** Turn one choice on or off. */
export function toggleFilter(view: RecipeView, group: FilterGroup, value: string): RecipeView {
  const chosen = view.filters[group] ?? [];
  const next = chosen.includes(value)
    ? chosen.filter((one) => one !== value)
    : filterGroups[group].pick === "one" ? [value] : [...chosen, value];
  const filters = { ...view.filters, [group]: next };
  if (!next.length) delete filters[group];
  return { ...view, filters };
}

export function toggleIngredient(view: RecipeView, key: string): RecipeView {
  const { includes } = view;
  return {
    ...view,
    includes: includes.includes(key) ? includes.filter((one) => one !== key) : [...includes, key],
  };
}

export function filterCount({ filters, includes }: RecipeView) {
  return groupKeys.reduce((sum, group) => sum + (filters[group]?.length ?? 0), includes.length);
}

/** One name for a catalog item or a cook's own ingredient, whatever its unit. */
export function ingredientKey({ ingredientId, customKey }: Pick<RecipeRequirement, "ingredientId" | "customKey">) {
  return ingredientId ?? `own:${customKey}`;
}

export type RecipeEntry = {
  recipe: BrowseRecipe;
  match: RecipeMatch;
  minutes: number | null;
  meals: readonly Meal[];
  has: ReadonlySet<string>;
  flavors: readonly FlavorKey[];
  title: string;
  names: string;
  tags: string;
};

/** Read a view from a URL. Unknown values fall back, so an old link still opens. */
export function readView(params: { get(name: string): string | null; getAll(name: string): string[] }): RecipeView {
  const filters: RecipeView["filters"] = {};
  for (const group of groupKeys) {
    const { pick, options } = filterGroups[group];
    const values = [...new Set(params.getAll(group))].filter((value) => Object.hasOwn(options, value));
    if (values.length) filters[group] = pick === "one" ? values.slice(0, 1) : values;
  }
  const sort = params.get("sort");
  const meal = params.get("meal");
  const view: RecipeView = {
    meal: meal && Object.hasOwn(mealLabels, meal) ? (meal as Meal) : meal === "all" ? "all" : null,
    query: (params.get("q") ?? "").slice(0, 100),
    sort: sort && Object.hasOwn(sortLabels, sort) ? (sort as RecipeSort) : "best",
    filters,
    includes: [...new Set(params.getAll("has"))].filter(Boolean).slice(0, 50),
    match: params.get("match") === "any" ? "any" : "all",
  };
  // A link to a search or a filter wants its list, not the picker.
  return view.meal === null && writeView(view) ? { ...view, meal: "all" } : view;
}

/** The query string for a view, without its "?". The meal picker is "". */
export function writeView({ meal, query, sort, filters, includes, match }: RecipeView) {
  const params = new URLSearchParams();
  if (meal) params.set("meal", meal);
  if (query.trim()) params.set("q", query.trim());
  for (const group of groupKeys) {
    for (const value of filters[group] ?? []) params.append(group, value);
  }
  for (const key of includes) params.append("has", key);
  if (match === "any") params.set("match", match);
  if (sort !== "best") params.set("sort", sort);
  return params.toString();
}

/** Lower case without accents, so "tave" finds "Tavë". */
function plain(text: string) {
  return text
    .toLowerCase()
    .replaceAll("ø", "o")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

/** Do the pantry matching and text folding once, ahead of any typing. */
export function recipeEntries(
  recipes: readonly BrowseRecipe[],
  lots: readonly PantryLot[],
  today: string,
): RecipeEntry[] {
  const matches = matchRecipes(recipes, lots, today);
  return recipes.map((recipe, index) => {
    const { tags } = recipe;
    const title = plain(recipe.title);
    const minutes = tags?.minutes ?? null;
    return {
      recipe,
      match: matches[index],
      minutes,
      meals: mealsFor(title, minutes),
      has: new Set(recipe.ingredients.map(ingredientKey)),
      flavors: tags ? topFlavors(tags.flavor, 3) : [],
      title,
      names: plain(recipe.ingredients.map(({ name }) => name).join(" | ")),
      tags: tags
        ? plain(
            [
              costLabel[tags.cost],
              effortLabel[tags.effort],
              ...topFlavors(tags.flavor, 3).map((flavor) => flavorLabel[flavor]),
              ...tags.tags.map((tag) => kitchenTagLabel[tag]),
            ].join(" | "),
          )
        : "",
    };
  });
}

function passes({ recipe, match, minutes, meals, has, flavors }: RecipeEntry, view: RecipeView) {
  const { pantry, time, diet, style, flavor, cost, from } = view.filters;
  const { tags } = recipe;
  if (view.meal && view.meal !== "all" && !meals.includes(view.meal)) return false;
  if (pantry?.[0] === "ready" && !match.canCook) return false;
  if (pantry?.[0] === "almost" && (match.missing.length < 1 || match.missing.length > 2)) return false;
  if (time && (minutes === null || minutes > Number(time[0]))) return false;
  if (diet && !diet.every((tag) => tags?.tags.includes(tag as KitchenTag))) return false;
  if (style && !style.some((tag) => tags?.tags.includes(tag as KitchenTag))) return false;
  if (flavor && !flavor.some((key) => flavors.includes(key as FlavorKey))) return false;
  if (cost && !cost.includes(String(tags?.cost))) return false;
  if (from && (from[0] === "mine") !== (recipe.source === "personal")) return false;
  if (!view.includes.length) return true;
  return view.match === "any"
    ? view.includes.some((key) => has.has(key))
    : view.includes.every((key) => has.has(key));
}

export type PantryChoice = { key: string; ingredientId: string | null; name: string };

/** Usable pantry food that some recipe calls for, soonest to expire first. */
export function pantryChoices(
  entries: readonly RecipeEntry[],
  lots: readonly PantryLot[],
  today: string,
): PantryChoice[] {
  const names = new Map(
    entries.flatMap(({ recipe }) => recipe.ingredients.map((line) => [ingredientKey(line), line.name] as const)),
  );
  const found = new Map<string, PantryChoice & { expires: string }>();
  for (const lot of lots) {
    const key = ingredientKey(lot);
    const name = names.get(key);
    const expires = lot.expiresOn ?? "9999-99";
    if (!name || lot.recipeUsage === "excluded" || expires < today) continue;
    const earlier = found.get(key);
    if (!earlier || expires < earlier.expires) {
      found.set(key, { key, ingredientId: lot.ingredientId, name, expires });
    }
  }
  return [...found.values()]
    .sort((a, b) => a.expires.localeCompare(b.expires) || a.name.localeCompare(b.name))
    .map(({ key, ingredientId, name }) => ({ key, ingredientId, name }));
}

/** Every word must appear somewhere. Lower is better; null is no match. */
function searchRank(entry: RecipeEntry, words: readonly string[]) {
  let rank = 0;
  for (const word of words) {
    if (entry.title.startsWith(word)) rank += 0;
    else if (entry.title.includes(` ${word}`)) rank += 1;
    else if (entry.title.includes(word)) rank += 2;
    else if (entry.names.includes(word)) rank += 3;
    else if (entry.tags.includes(word)) rank += 4;
    else return null;
  }
  return rank;
}

function shortfall({ match }: RecipeEntry) {
  // No missing list and not cookable means the amounts could not be compared.
  return match.canCook ? 0 : match.missing.length || Infinity;
}

/** Cookable first and expiring food soonest, then the fewest things to buy. */
function byBest(a: RecipeEntry, b: RecipeEntry) {
  const gap = shortfall(a) - shortfall(b);
  if (gap) return gap; // NaN for two unknowns is falsy, and falls through.
  const early = a.match.earliestExpiry ?? "9999";
  const late = b.match.earliestExpiry ?? "9999";
  return early < late ? -1 : early > late ? 1 : 0;
}

export function browseRecipes(entries: readonly RecipeEntry[], view: RecipeView): RecipeEntry[] {
  const words = plain(view.query).split(/\s+/).filter(Boolean);
  return entries
    .flatMap((entry) => {
      if (!passes(entry, view)) return [];
      const rank = searchRank(entry, words);
      return rank === null ? [] : [{ entry, rank }];
    })
    .sort((a, b) => {
      const byTitle = a.entry.title.localeCompare(b.entry.title);
      if (view.sort === "title") return byTitle;
      if (view.sort === "quick") {
        const gap = (a.entry.minutes ?? Infinity) - (b.entry.minutes ?? Infinity);
        return gap || byTitle;
      }
      return a.rank - b.rank || byBest(a.entry, b.entry) || byTitle;
    })
    .map(({ entry }) => entry);
}
