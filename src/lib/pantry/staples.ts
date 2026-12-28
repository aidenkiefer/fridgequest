import type { Database } from "@/lib/supabase/database.types";

export const STAPLE_IDS = [
  "salt",
  "oil",
  "eggs",
  "rice",
  "milk",
  "bread",
] as const;

export type StapleId = (typeof STAPLE_IDS)[number];
export type QuantityUnit = Database["public"]["Enums"]["quantity_unit"];

export type StapleOption = {
  id: StapleId;
  name: string;
  unit: QuantityUnit;
  defaultQuantity: number;
  tags?: import("@/lib/tags/types").IngredientTags;
};

/** Suggested starting amounts. The catalog unit is the saved unit. */
export const STAPLE_DEFAULTS: Record<
  StapleId,
  { unit: QuantityUnit; quantity: number }
> = {
  salt: { unit: "g", quantity: 500 },
  oil: { unit: "ml", quantity: 500 },
  eggs: { unit: "count", quantity: 12 },
  rice: { unit: "g", quantity: 1000 },
  milk: { unit: "ml", quantity: 1000 },
  bread: { unit: "count", quantity: 1 },
};

export function isStapleId(value: string): value is StapleId {
  return (STAPLE_IDS as readonly string[]).includes(value);
}

export function parseQuantity(raw: string, unit: QuantityUnit): number | null {
  const quantity = Number(raw);
  if (!Number.isFinite(quantity) || quantity <= 0) return null;
  if (unit === "count" && !Number.isInteger(quantity)) return null;
  if (quantity > 1_000_000) return null;
  return quantity;
}
