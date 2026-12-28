import { catalogIngredientTags } from "./catalog.ts";
import { deriveDishTags, mergeDishTags } from "./derive.ts";
import { starterTagsFor } from "./dishes.ts";
import {
  asKitchenTags,
  flavorFromRow,
  isCostTier,
  isEffortTier,
  type DishTags,
  type IngredientTags,
} from "./types.ts";

export type IngredientTagRow = {
  id: string;
  name?: string | null;
  category?: string | null;
  cost_tier?: unknown;
  flavor_sweet?: unknown;
  flavor_savory?: unknown;
  flavor_salty?: unknown;
  flavor_sour?: unknown;
  flavor_spicy?: unknown;
  flavor_umami?: unknown;
  kitchen_tags?: unknown;
};

export type RecipeTagRow = {
  id: string;
  title: string;
  source_id?: string | null;
  cost_tier?: unknown;
  effort?: unknown;
  minutes?: unknown;
  flavor_sweet?: unknown;
  flavor_savory?: unknown;
  flavor_salty?: unknown;
  flavor_sour?: unknown;
  flavor_spicy?: unknown;
  flavor_umami?: unknown;
  kitchen_tags?: unknown;
};

export type LinkRow = {
  ingredient_id: string;
  related_id: string;
  kind: string;
};

export function resolveIngredientTags(
  row: IngredientTagRow | null | undefined,
  links: readonly LinkRow[] = [],
): IngredientTags | null {
  if (!row?.id) return null;
  const fallback = catalogIngredientTags(row.id, row.name ?? row.id, row.category ?? "other");
  const storedTags = asKitchenTags(row.kitchen_tags);
  const storedFlavor = flavorFromRow(row);
  const hasFlavor = Object.values(storedFlavor).some((score) => score > 0);
  const pairs = links
    .filter((link) => link.ingredient_id === row.id && link.kind === "synergy")
    .map((link) => link.related_id);
  const swaps = links
    .filter((link) => link.ingredient_id === row.id && link.kind === "substitute")
    .map((link) => link.related_id);

  return {
    cost: isCostTier(row.cost_tier) ? row.cost_tier : fallback.cost,
    flavor: hasFlavor ? storedFlavor : fallback.flavor,
    tags: storedTags.length ? storedTags : fallback.tags,
    pairs: pairs.length ? pairs : fallback.pairs,
    swaps: swaps.length ? swaps : fallback.swaps,
  };
}

export function resolveDishTags(
  recipe: RecipeTagRow,
  ingredients: readonly IngredientTags[],
  steps: readonly { timer_seconds: number | null }[],
): DishTags {
  const derived = deriveDishTags(ingredients, steps, recipe.title);
  const curated = starterTagsFor(recipe.id, recipe.source_id);
  const storedFlavor = flavorFromRow(recipe);
  const stored: Partial<DishTags> = {
    cost: isCostTier(recipe.cost_tier) ? recipe.cost_tier : curated?.cost,
    effort: isEffortTier(recipe.effort) ? recipe.effort : curated?.effort,
    minutes:
      typeof recipe.minutes === "number" && recipe.minutes > 0
        ? recipe.minutes
        : curated?.minutes,
    flavor: Object.values(storedFlavor).some((score) => score > 0)
      ? storedFlavor
      : curated?.flavor,
    tags: asKitchenTags(recipe.kitchen_tags).length
      ? asKitchenTags(recipe.kitchen_tags)
      : curated?.tags,
  };
  return mergeDishTags(stored, derived);
}
