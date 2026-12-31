import type { Enums } from "../supabase/database.types";
import type { UnitSystem } from "../units";

/** Everything is stored as a count, grams or milliliters, so it can match the pantry. */
export type StoredUnit = Enums<"quantity_unit">;

const storedUnits = ["count", "g", "ml"] as const satisfies readonly StoredUnit[];
const mlPer = { tsp: 5, tbsp: 15, floz: 30, cup: 240, gal: 3840 } as const;
const gramsPer = { oz: 28.3495, lb: 453.592 } as const;

export type MeasureUnit = StoredUnit | keyof typeof mlPer | keyof typeof gramsPer;

export const measureGroups: Readonly<
  Record<string, readonly (readonly [MeasureUnit, string])[]>
> = {
  Pieces: [["count", "Count"]],
  Volume: [
    ["tsp", "Teaspoons"],
    ["tbsp", "Tablespoons"],
    ["cup", "Cups"],
    ["floz", "Fluid ounces (fl oz)"],
    ["gal", "Gallons"],
    ["ml", "Milliliters (ml)"],
  ],
  Weight: [
    ["g", "Grams (g)"],
    ["oz", "Ounces (oz)"],
    ["lb", "Pounds (lb)"],
  ],
};

/**
 * Grams in a level US cup, for ingredients the catalog weighs. Usual kitchen
 * figures, so approximate. Anything not listed stays in milliliters, because a
 * guessed density would tell a cook they have enough when they don't.
 */
const gramsPerCup: Readonly<Record<string, number>> = {
  "baking-powder": 192,
  "black-beans": 170,
  "black-pepper": 110,
  blueberries: 148,
  butter: 227,
  cheddar: 113,
  chickpeas: 165,
  cinnamon: 125,
  corn: 165,
  cornstarch: 120,
  cumin: 101,
  "curry-powder": 96,
  flour: 120,
  "granulated-sugar": 200,
  honey: 340,
  mayonnaise: 220,
  "melted-butter": 227,
  mozzarella: 113,
  oats: 90,
  parmesan: 100,
  "peanut-butter": 258,
  peas: 145,
  "pine-nuts": 135,
  quinoa: 170,
  "red-lentils": 190,
  rice: 185,
  salt: 288,
  "sesame-seed": 144,
  sugar: 200,
  yogurt: 245,
};

const fractions: Readonly<Record<string, string>> = {
  "¼": "1/4",
  "½": "1/2",
  "¾": "3/4",
  "⅓": "1/3",
  "⅔": "2/3",
  "⅛": "1/8",
};

const has = <T extends object>(table: T, key: PropertyKey): key is keyof T =>
  Object.hasOwn(table, key);

export function isMeasureUnit(value: unknown): value is MeasureUnit {
  return (
    typeof value === "string" &&
    ((storedUnits as readonly string[]).includes(value) || has(mlPer, value) || has(gramsPer, value))
  );
}

/** Read "2", "0.25", "1/2" or "1 1/2". Null for anything else, zero or below. */
export function parseAmount(value: string): number | null {
  const text = value
    .replace(/[¼½¾⅓⅔⅛]/g, (glyph) => ` ${fractions[glyph]}`)
    .trim()
    .replace(/\s+/g, " ");
  const fraction = /^(?:(\d{1,10}) )?(\d{1,4})\/(\d{1,4})$/.exec(text);
  const amount = fraction
    ? Number(fraction[1] ?? 0) + Number(fraction[2]) / Number(fraction[3])
    : /^(\d{1,10}(\.\d{0,4})?|\.\d{1,4})$/.test(text)
      ? Number(text)
      : NaN;
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

/** Turn a typed measure into the amount to save. Null when it can't be stored. */
export function toStored(
  ingredientId: string,
  amount: number,
  unit: MeasureUnit,
): { quantity: number; unit: StoredUnit } | null {
  let stored: { quantity: number; unit: StoredUnit };
  if (has(mlPer, unit)) {
    const ml = amount * mlPer[unit];
    stored = has(gramsPerCup, ingredientId)
      ? { quantity: (ml / mlPer.cup) * gramsPerCup[ingredientId], unit: "g" }
      : { quantity: ml, unit: "ml" };
    stored.quantity = Math.round(stored.quantity * 100) / 100;
  } else if (has(gramsPer, unit)) {
    stored = { quantity: Math.round(amount * gramsPer[unit] * 100) / 100, unit: "g" };
  } else {
    // The database keeps four decimal places.
    stored = { quantity: Math.round(amount * 10_000) / 10_000, unit };
  }
  return stored.quantity > 0 && stored.quantity < 10_000_000_000 ? stored : null;
}

/** The units to offer for typing an amount. Metric is exactly what gets saved. */
export function unitChoices(
  system: UnitSystem,
  item?: { id: string; default_unit: StoredUnit },
): readonly (readonly [MeasureUnit, string])[] {
  if (system === "metric") {
    return [["count", "Count"], ["g", "Grams (g)"], ["ml", "Milliliters (ml)"]];
  }
  const { Pieces, Volume, Weight } = measureGroups;
  const cook = [...Volume, ...Weight].filter(([unit]) => unit !== "g" && unit !== "ml");
  // Skip units that would save as something recipes don't use for this ingredient.
  return [
    ...Pieces,
    ...cook.filter(
      ([unit]) =>
        !item || item.default_unit === "count" || toStored(item.id, 1, unit)?.unit === item.default_unit,
    ),
  ];
}

/** The unit an amount starts in for an ingredient saved in `unit`. */
export function usualUnit(system: UnitSystem, unit: StoredUnit): MeasureUnit {
  if (system === "metric" || unit === "count") return unit;
  return unit === "g" ? "oz" : "cup";
}

/** A saved amount in the units a cook would measure it with. */
export function fromStored(
  quantity: number,
  unit: StoredUnit,
  system: UnitSystem,
  ingredientId?: string | null,
): { amount: number; unit: MeasureUnit } {
  if (system === "metric" || unit === "count") return { amount: quantity, unit };
  const cupWeight =
    ingredientId && has(gramsPerCup, ingredientId) ? gramsPerCup[ingredientId] : null;
  const pounds = quantity / gramsPer.lb;
  let measure: MeasureUnit;
  let amount: number;
  // Cups for a known dry good, and pounds once there is a bag of it.
  if (unit === "g" && (cupWeight === null || pounds >= 0.98)) {
    measure = pounds >= 0.98 ? "lb" : "oz";
    amount = quantity / gramsPer[measure];
  } else {
    const ml = unit === "g" ? (quantity / cupWeight!) * mlPer.cup : quantity;
    measure =
      ml >= mlPer.gal * 0.96 ? "gal" : ml >= 57 ? "cup" : ml >= 14.25 ? "tbsp" : "tsp";
    amount = ml / mlPer[measure];
  }
  return { amount: Number(amount.toPrecision(3)), unit: measure };
}

const cookFractions = [
  [0, ""],
  [1 / 4, "¼"],
  [1 / 3, "⅓"],
  [1 / 2, "½"],
  [2 / 3, "⅔"],
  [3 / 4, "¾"],
  [1, ""],
] as const;

/** The nearest amount a measuring cup or spoon has. Never zero. */
function cookAmount(amount: number) {
  if (amount < 0.19) return "⅛";
  const whole = Math.floor(amount);
  const [part, glyph] = cookFractions.reduce((best, next) =>
    Math.abs(amount - whole - next[0]) < Math.abs(amount - whole - best[0]) ? next : best,
  );
  return `${whole + Math.floor(part) || ""}${glyph}`;
}

/** "250 g" in metric, "1½ cups" in imperial. Rounded, so only for reading. */
export function formatMeasure(
  quantity: number,
  unit: StoredUnit,
  system: UnitSystem,
  ingredientId?: string | null,
): string {
  if (system === "metric" || unit === "count") return `${quantity} ${unit}`;
  const measure = fromStored(quantity, unit, system, ingredientId);
  if (measure.unit === "lb" || measure.unit === "gal") {
    return `${Number(measure.amount.toFixed(1))} ${measure.unit}`;
  }
  const text = cookAmount(measure.amount);
  const one = text === "1" || !/\d/.test(text);
  return `${text} ${measure.unit === "cup" && !one ? "cups" : measure.unit}`;
}
