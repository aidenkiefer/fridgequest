import {
  emptyFlavor,
  flavorKeys,
  isCostTier,
  isEffortTier,
  type CostTier,
  type DishTags,
  type EffortTier,
  type FlavorProfile,
  type IngredientTags,
  type KitchenTag,
} from "./types.ts";

const dietTags = new Set<KitchenTag>(["vegetarian", "vegan", "high-protein"]);

export function deriveDishTags(
  ingredients: readonly IngredientTags[],
  steps: readonly { timer_seconds: number | null }[],
  title = "",
): DishTags {
  const flavor = emptyFlavor();
  let cost: CostTier = 1;
  const tagSet = new Set<KitchenTag>();
  let vegetarian = ingredients.length > 0;
  let vegan = ingredients.length > 0;
  let protein = false;

  for (const item of ingredients) {
    if (item.cost > cost) cost = item.cost;
    for (const key of flavorKeys) {
      flavor[key] = Math.max(flavor[key], item.flavor[key]);
    }
    if (!item.tags.includes("vegetarian")) vegetarian = false;
    if (!item.tags.includes("vegan")) vegan = false;
    if (item.tags.includes("high-protein")) protein = true;
    for (const tag of item.tags) {
      if (!dietTags.has(tag)) tagSet.add(tag);
    }
  }

  if (vegetarian) tagSet.add("vegetarian");
  if (vegan) tagSet.add("vegan");
  if (protein) tagSet.add("high-protein");

  const titleText = title.toLowerCase();
  if (/\b(soup|chowder|chili|stew|curry)\b/.test(titleText)) {
    tagSet.add("soupy");
    tagSet.add("cozy");
    tagSet.add("one-pot");
  }
  if (/\b(crisp|crispy|toast|fritter|hash)\b/.test(titleText)) tagSet.add("crispy");
  if (/\b(salad|slaw|crunch)\b/.test(titleText)) tagSet.add("crunchy");
  if (/\b(pasta|rice|bowl|skillet|one[- ]pot)\b/.test(titleText)) tagSet.add("one-pot");

  const timed = steps.reduce((sum, step) => sum + (step.timer_seconds ?? 0), 0);
  const minutes = Math.max(
    5,
    Math.round(timed / 60) + Math.max(steps.length, 1) * 3,
  );
  const effort: EffortTier =
    minutes <= 15 ? "quick" : minutes <= 50 ? "standard" : "weekend";

  return {
    cost,
    effort,
    minutes,
    flavor: roundFlavor(flavor),
    tags: [...tagSet],
  };
}

export function mergeDishTags(
  stored: Partial<DishTags> | null | undefined,
  derived: DishTags,
): DishTags {
  if (!stored) return derived;
  return {
    cost: isCostTier(stored.cost) ? stored.cost : derived.cost,
    effort: isEffortTier(stored.effort) ? stored.effort : derived.effort,
    minutes:
      typeof stored.minutes === "number" && stored.minutes > 0
        ? stored.minutes
        : derived.minutes,
    flavor: stored.flavor ?? derived.flavor,
    tags: stored.tags?.length ? stored.tags : derived.tags,
  };
}

function roundFlavor(flavor: FlavorProfile): FlavorProfile {
  const next = emptyFlavor();
  for (const key of flavorKeys) next[key] = flavor[key];
  return next;
}
