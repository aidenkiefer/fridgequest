import type { BrowseRecipe } from "../../components/recipes/recipe-browser";
import {
  costLabel,
  effortLabel,
  flavorLabel,
  kitchenTagLabel,
  topFlavors,
} from "../tags/types.ts";
import { matchRecipes, type PantryLot, type RecipeMatch } from "./matching.ts";

/** One choice per group. Picking another in the same group replaces it. */
export const filterGroups = {
  pantry: { ready: "Ready now", almost: "Missing 1–2" },
  time: { "30": "30 min or less" },
  diet: { vegetarian: "Vegetarian", vegan: "Vegan", protein: "High protein" },
  from: { mine: "My recipes", starters: "Starters" },
} as const;

export const sortLabels = {
  best: "Best match",
  quick: "Quickest",
  title: "A to Z",
} as const;

export type FilterGroup = keyof typeof filterGroups;
export type RecipeSort = keyof typeof sortLabels;
export type RecipeView = {
  query: string;
  sort: RecipeSort;
  filters: { [Group in FilterGroup]?: string };
};

export const emptyView: RecipeView = { query: "", sort: "best", filters: {} };

export type RecipeEntry = {
  recipe: BrowseRecipe;
  match: RecipeMatch;
  minutes: number | null;
  title: string;
  names: string;
  tags: string;
};

/** Read a view from a URL. Unknown values fall back, so an old link still opens. */
export function readView(params: { get(name: string): string | null }): RecipeView {
  const filters: RecipeView["filters"] = {};
  for (const group of Object.keys(filterGroups) as FilterGroup[]) {
    const value = params.get(group);
    if (value && Object.hasOwn(filterGroups[group], value)) filters[group] = value;
  }
  const sort = params.get("sort");
  return {
    query: (params.get("q") ?? "").slice(0, 100),
    sort: sort && Object.hasOwn(sortLabels, sort) ? (sort as RecipeSort) : "best",
    filters,
  };
}

/** The query string for a view, without its "?". The default view is "". */
export function writeView({ query, sort, filters }: RecipeView) {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  for (const group of Object.keys(filterGroups) as FilterGroup[]) {
    const value = filters[group];
    if (value) params.set(group, value);
  }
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
    return {
      recipe,
      match: matches[index],
      minutes: tags?.minutes ?? null,
      title: plain(recipe.title),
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

function passes({ recipe, match, minutes }: RecipeEntry, filters: RecipeView["filters"]) {
  const { pantry, time, diet, from } = filters;
  if (pantry === "ready" && !match.canCook) return false;
  if (pantry === "almost" && (match.missing.length < 1 || match.missing.length > 2)) return false;
  if (time && (minutes === null || minutes > Number(time))) return false;
  if (diet && !recipe.tags?.tags.includes(diet === "protein" ? "high-protein" : (diet as "vegan"))) {
    return false;
  }
  if (from && (from === "mine") !== (recipe.source === "personal")) return false;
  return true;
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
      if (!passes(entry, view.filters)) return [];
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
