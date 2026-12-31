export const flavorKeys = [
  "sweet",
  "savory",
  "salty",
  "sour",
  "spicy",
  "umami",
] as const;

export type FlavorKey = (typeof flavorKeys)[number];
export type FlavorProfile = Record<FlavorKey, number>;

export const kitchenTagIds = [
  "vegetarian",
  "vegan",
  "high-protein",
  "crispy",
  "cozy",
  "soupy",
  "creamy",
  "crunchy",
  "one-pot",
] as const;

export type KitchenTag = (typeof kitchenTagIds)[number];

export const effortTiers = ["quick", "standard", "weekend"] as const;
export type EffortTier = (typeof effortTiers)[number];

export type CostTier = 1 | 2 | 3;

export type IngredientTags = {
  cost: CostTier;
  flavor: FlavorProfile;
  tags: KitchenTag[];
  pairs: string[];
  swaps: string[];
};

export type DishTags = {
  cost: CostTier;
  effort: EffortTier;
  minutes: number;
  flavor: FlavorProfile;
  tags: KitchenTag[];
};

export const emptyFlavor = (): FlavorProfile => ({
  sweet: 0,
  savory: 0,
  salty: 0,
  sour: 0,
  spicy: 0,
  umami: 0,
});

export const costLabel: Record<CostTier, string> = {
  1: "$",
  2: "$$",
  3: "$$$",
};

export const effortLabel: Record<EffortTier, string> = {
  quick: "Quick",
  standard: "30 min",
  weekend: "Weekend",
};

export const flavorLabel: Record<FlavorKey, string> = {
  sweet: "Sweet",
  savory: "Savory",
  salty: "Salty",
  sour: "Sour",
  spicy: "Spicy",
  umami: "Umami",
};

export const kitchenTagLabel: Record<KitchenTag, string> = {
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  "high-protein": "Protein",
  crispy: "Crispy",
  cozy: "Cozy",
  soupy: "Soupy",
  creamy: "Creamy",
  crunchy: "Crunchy",
  "one-pot": "One-pot",
};

export function isCostTier(value: unknown): value is CostTier {
  return value === 1 || value === 2 || value === 3;
}

export function isEffortTier(value: unknown): value is EffortTier {
  return value === "quick" || value === "standard" || value === "weekend";
}

export function isFlavor(value: unknown): value is FlavorKey {
  return flavorKeys.some((key) => key === value);
}

export function isKitchenTag(value: unknown): value is KitchenTag {
  return (
    typeof value === "string" &&
    (kitchenTagIds as readonly string[]).includes(value)
  );
}

export function asFlavorScore(value: unknown) {
  const score = typeof value === "number" ? value : Number(value);
  return Number.isInteger(score) && score >= 0 && score <= 5 ? score : 0;
}

export function asKitchenTags(value: unknown): KitchenTag[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter(isKitchenTag))];
}

export function topFlavors(flavor: FlavorProfile, limit = 2): FlavorKey[] {
  return flavorKeys
    .filter((key) => flavor[key] >= 3)
    .sort((a, b) => flavor[b] - flavor[a] || a.localeCompare(b))
    .slice(0, limit);
}

export function flavorFromRow(row: {
  flavor_sweet?: unknown;
  flavor_savory?: unknown;
  flavor_salty?: unknown;
  flavor_sour?: unknown;
  flavor_spicy?: unknown;
  flavor_umami?: unknown;
}): FlavorProfile {
  return {
    sweet: asFlavorScore(row.flavor_sweet),
    savory: asFlavorScore(row.flavor_savory),
    salty: asFlavorScore(row.flavor_salty),
    sour: asFlavorScore(row.flavor_sour),
    spicy: asFlavorScore(row.flavor_spicy),
    umami: asFlavorScore(row.flavor_umami),
  };
}
