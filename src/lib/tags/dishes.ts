import type { DishTags, KitchenTag } from "./types.ts";

const veg: KitchenTag[] = ["vegetarian"];
const vegan: KitchenTag[] = ["vegetarian", "vegan"];

function dish(
  cost: DishTags["cost"],
  effort: DishTags["effort"],
  minutes: number,
  flavor: DishTags["flavor"],
  tags: KitchenTag[],
): DishTags {
  return { cost, effort, minutes, flavor, tags };
}

const f = (
  sweet: number,
  savory: number,
  salty: number,
  sour: number,
  spicy: number,
  umami: number,
) => ({ sweet, savory, salty, sour, spicy, umami });

/** Curated tags for the 50 original FridgeQuest starter recipes. */
export const starterDishTags: Record<string, DishTags> = {
  "f0000000-0000-4000-8000-000000000001": dish(1, "quick", 10, f(0, 4, 2, 0, 0, 2), [...veg, "high-protein"]),
  "f0000000-0000-4000-8000-000000000002": dish(1, "standard", 30, f(0, 4, 2, 0, 0, 2), [...veg, "high-protein", "crispy", "one-pot"]),
  "f0000000-0000-4000-8000-000000000003": dish(1, "quick", 15, f(0, 4, 2, 0, 0, 2), [...veg, "high-protein"]),
  "f0000000-0000-4000-8000-000000000004": dish(1, "quick", 15, f(0, 4, 2, 0, 0, 2), [...veg, "high-protein", "crispy"]),
  "f0000000-0000-4000-8000-000000000005": dish(1, "quick", 15, f(4, 1, 0, 1, 0, 0), [...vegan, "cozy"]),
  "f0000000-0000-4000-8000-000000000006": dish(1, "standard", 25, f(4, 1, 0, 0, 0, 1), [...veg]),
  "f0000000-0000-4000-8000-000000000007": dish(2, "quick", 10, f(4, 1, 0, 2, 0, 0), [...veg, "crunchy"]),
  "f0000000-0000-4000-8000-000000000008": dish(1, "quick", 5, f(4, 1, 0, 1, 0, 1), [...veg, "high-protein", "creamy"]),
  "f0000000-0000-4000-8000-000000000009": dish(1, "quick", 15, f(3, 2, 1, 0, 0, 1), [...veg, "crispy"]),
  "f0000000-0000-4000-8000-000000000010": dish(1, "standard", 25, f(3, 1, 0, 1, 0, 0), veg),
  "f0000000-0000-4000-8000-000000000011": dish(1, "quick", 15, f(1, 3, 3, 1, 0, 3), [...veg, "crispy"]),
  "f0000000-0000-4000-8000-000000000012": dish(1, "quick", 15, f(0, 3, 2, 0, 0, 5), [...veg, "crispy"]),
  "f0000000-0000-4000-8000-000000000013": dish(1, "quick", 10, f(0, 3, 2, 2, 0, 2), [...veg, "high-protein"]),
  "f0000000-0000-4000-8000-000000000014": dish(2, "quick", 10, f(1, 3, 2, 3, 1, 2), [...vegan, "creamy", "crispy"]),
  "f0000000-0000-4000-8000-000000000015": dish(2, "quick", 10, f(0, 3, 2, 1, 1, 4), ["high-protein"]),
  "f0000000-0000-4000-8000-000000000016": dish(1, "quick", 15, f(1, 3, 3, 1, 2, 2), [...veg, "high-protein", "crispy"]),
  "f0000000-0000-4000-8000-000000000017": dish(1, "standard", 35, f(3, 2, 2, 1, 2, 1), [...vegan]),
  "f0000000-0000-4000-8000-000000000018": dish(1, "quick", 15, f(1, 3, 2, 1, 0, 3), [...veg, "crispy"]),
  "f0000000-0000-4000-8000-000000000019": dish(1, "quick", 15, f(1, 4, 2, 1, 2, 2), [...veg, "high-protein"]),
  "f0000000-0000-4000-8000-000000000020": dish(2, "standard", 25, f(1, 4, 2, 0, 1, 3), ["high-protein"]),
  "f0000000-0000-4000-8000-000000000021": dish(2, "standard", 20, f(0, 3, 3, 3, 0, 4), veg),
  "f0000000-0000-4000-8000-000000000022": dish(1, "standard", 25, f(1, 3, 2, 2, 0, 3), [...vegan, "one-pot"]),
  "f0000000-0000-4000-8000-000000000023": dish(1, "standard", 30, f(1, 3, 3, 0, 0, 3), [...veg, "creamy", "one-pot"]),
  "f0000000-0000-4000-8000-000000000024": dish(1, "standard", 20, f(1, 3, 3, 2, 0, 3), [...vegan, "crunchy"]),
  "f0000000-0000-4000-8000-000000000025": dish(2, "standard", 25, f(1, 3, 2, 2, 0, 4), ["high-protein"]),
  "f0000000-0000-4000-8000-000000000026": dish(1, "standard", 25, f(0, 3, 2, 0, 0, 2), [...vegan, "crispy"]),
  "f0000000-0000-4000-8000-000000000027": dish(1, "standard", 40, f(1, 3, 2, 2, 0, 3), [...veg, "one-pot"]),
  "f0000000-0000-4000-8000-000000000028": dish(1, "standard", 30, f(2, 3, 2, 1, 2, 2), [...veg, "high-protein"]),
  "f0000000-0000-4000-8000-000000000029": dish(2, "standard", 25, f(2, 3, 3, 0, 0, 3), [...vegan, "high-protein"]),
  "f0000000-0000-4000-8000-000000000030": dish(1, "standard", 40, f(1, 3, 2, 0, 0, 4), [...veg, "one-pot", "cozy"]),
  "f0000000-0000-4000-8000-000000000031": dish(2, "standard", 30, f(0, 4, 3, 0, 0, 3), ["high-protein", "one-pot"]),
  "f0000000-0000-4000-8000-000000000032": dish(1, "standard", 30, f(1, 3, 2, 0, 3, 2), [...vegan, "high-protein", "cozy", "one-pot", "soupy"]),
  "f0000000-0000-4000-8000-000000000033": dish(1, "standard", 30, f(1, 3, 1, 2, 1, 2), [...vegan, "high-protein", "soupy", "cozy", "one-pot"]),
  "f0000000-0000-4000-8000-000000000034": dish(1, "standard", 35, f(2, 3, 2, 0, 0, 2), [...veg, "soupy", "cozy", "creamy", "one-pot"]),
  "f0000000-0000-4000-8000-000000000035": dish(1, "standard", 20, f(2, 3, 2, 2, 0, 3), [...veg, "soupy", "cozy", "crispy", "one-pot"]),
  "f0000000-0000-4000-8000-000000000036": dish(1, "quick", 15, f(0, 3, 3, 0, 0, 3), [...veg, "high-protein", "soupy", "one-pot"]),
  "f0000000-0000-4000-8000-000000000037": dish(1, "standard", 35, f(2, 3, 2, 1, 2, 2), [...vegan, "high-protein", "soupy", "cozy", "one-pot"]),
  "f0000000-0000-4000-8000-000000000038": dish(1, "standard", 30, f(1, 3, 1, 0, 3, 2), [...vegan, "high-protein", "cozy", "one-pot", "soupy"]),
  "f0000000-0000-4000-8000-000000000039": dish(2, "standard", 45, f(1, 4, 2, 3, 0, 3), ["high-protein"]),
  "f0000000-0000-4000-8000-000000000040": dish(1, "standard", 30, f(1, 3, 2, 2, 0, 2), [...veg, "high-protein", "crispy"]),
  "f0000000-0000-4000-8000-000000000041": dish(1, "quick", 15, f(1, 3, 2, 1, 2, 2), [...veg, "high-protein", "cozy"]),
  "f0000000-0000-4000-8000-000000000042": dish(1, "standard", 30, f(1, 4, 2, 0, 0, 2), [...veg, "high-protein", "crispy", "one-pot"]),
  "f0000000-0000-4000-8000-000000000043": dish(2, "standard", 20, f(1, 3, 3, 2, 0, 3), [...vegan, "high-protein", "crunchy", "one-pot"]),
  "f0000000-0000-4000-8000-000000000044": dish(1, "standard", 25, f(1, 4, 2, 2, 0, 3), [...veg, "high-protein", "one-pot"]),
  "f0000000-0000-4000-8000-000000000045": dish(1, "quick", 15, f(3, 1, 1, 2, 0, 1), [...veg, "crunchy"]),
  "f0000000-0000-4000-8000-000000000046": dish(1, "quick", 15, f(1, 2, 2, 2, 0, 2), [...vegan, "high-protein", "crunchy"]),
  "f0000000-0000-4000-8000-000000000047": dish(2, "quick", 15, f(2, 2, 1, 3, 1, 2), [...vegan, "high-protein", "creamy"]),
  "f0000000-0000-4000-8000-000000000048": dish(1, "standard", 30, f(0, 3, 2, 1, 0, 1), [...veg, "crispy"]),
  "f0000000-0000-4000-8000-000000000049": dish(1, "standard", 25, f(2, 3, 3, 0, 0, 4), [...vegan]),
  "f0000000-0000-4000-8000-000000000050": dish(1, "standard", 40, f(4, 1, 0, 0, 0, 0), [...veg, "cozy", "creamy", "one-pot"]),
};

export function starterTagsFor(recipeId: string, sourceId?: string | null) {
  return starterDishTags[recipeId] ?? (sourceId ? starterDishTags[sourceId] : undefined);
}
