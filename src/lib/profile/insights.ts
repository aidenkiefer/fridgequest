const dayMs = 86_400_000;

/** Lighthearted delivery-meal stand-in. Not a receipt. */
export const takeoutMealUsd = 18;

export type InsightMeal = {
  cookedAt: string;
  recipeId: string | null;
  mealKind?: string;
};

export type RecipeUse = {
  recipeId: string;
  ingredientId: string | null;
  customName?: string | null;
  customKey?: string | null;
};

export type PantryHold = {
  ingredientId: string | null;
  customName: string | null;
  customKey?: string | null;
  useCount: number;
  expiresOn: string | null;
};

export type CatalogName = {
  id: string;
  name: string;
};

export type GraveyardItem = {
  key: string;
  name: string;
  count: number;
};

export type GraveyardRecap = {
  monthLabel: string;
  monthKey: string;
  mostUsed: GraveyardItem[];
  unused: GraveyardItem[];
};

export function utcDay(iso: string) {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return null;
  return new Date(time).toISOString().slice(0, 10);
}

export function utcToday(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

function shiftDay(day: string, delta: number) {
  return new Date(Date.parse(`${day}T00:00:00.000Z`) + delta * dayMs)
    .toISOString()
    .slice(0, 10);
}

function kitchenDateFormatter(timeZone: string) {
  // PostgreSQL and ICU accept slightly different timezone IDs. Fall back to
  // UTC for a stored zone that this runtime cannot display.
  try {
    return new Intl.DateTimeFormat("sv-SE", { timeZone });
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return new Intl.DateTimeFormat("sv-SE", { timeZone: "UTC" });
  }
}

export function kitchenCalendarDay(now: Date, timeZone: string) {
  return Number.isFinite(now.getTime()) ? kitchenDateFormatter(timeZone).format(now) : null;
}

export function weightedKitchenStreak(meals: readonly InsightMeal[], today: string, timeZone: string) {
  const formatter = kitchenDateFormatter(timeZone);
  const byDay = new Map<string, number>();
  for (const meal of meals) {
    const date = new Date(meal.cookedAt);
    if (!Number.isFinite(date.getTime())) continue;
    const day = formatter.format(date);
    const weight = meal.mealKind === "ready_meal" ? 40 : meal.mealKind === "leftover" ? 15 : 100;
    byDay.set(day, (byDay.get(day) ?? 0) + weight);
  }
  return consecutiveDays(new Set(
    [...byDay].filter(([, weight]) => weight >= 100).map(([day]) => day),
  ), today);
}

export function homeCookStreak(cookedAt: readonly string[], today: string) {
  const days = new Set(
    cookedAt.flatMap((iso) => {
      const day = utcDay(iso);
      return day ? [day] : [];
    }),
  );
  return consecutiveDays(days, today);
}

function consecutiveDays(days: Set<string>, today: string) {
  if (!days.size) return 0;

  let cursor = days.has(today) ? today : shiftDay(today, -1);
  if (!days.has(cursor)) return 0;

  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}

export function takeoutSavedUsd(mealCount: number) {
  if (!Number.isFinite(mealCount) || mealCount <= 0) return 0;
  return Math.round(mealCount) * takeoutMealUsd;
}

export function formatTakeoutSaved(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function monthKey(day: string) {
  return day.slice(0, 7);
}

export function monthLabel(day: string) {
  const date = new Date(`${day}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Spellings that differ only in case or spacing share the database's key. */
function itemKey(item: Omit<RecipeUse, "recipeId">) {
  return item.ingredientId ?? `custom:${item.customKey ?? item.customName ?? "item"}`;
}

function itemName(
  ingredientId: string | null,
  customName: string | null,
  catalog: ReadonlyMap<string, string>,
) {
  if (customName?.trim()) return customName.trim();
  if (ingredientId) return catalog.get(ingredientId) ?? ingredientId;
  return "Mystery item";
}

export function graveyardRecap({
  meals,
  recipeUses,
  pantry,
  catalog,
  today,
}: {
  meals: readonly InsightMeal[];
  recipeUses: readonly RecipeUse[];
  pantry: readonly PantryHold[];
  catalog: readonly CatalogName[];
  today: string;
}): GraveyardRecap {
  const names = new Map(catalog.map((entry) => [entry.id, entry.name]));
  const month = monthKey(today);
  const usesByRecipe = new Map<string, RecipeUse[]>();
  for (const line of recipeUses) {
    const list = usesByRecipe.get(line.recipeId) ?? [];
    list.push(line);
    usesByRecipe.set(line.recipeId, list);
  }

  const used = new Map<string, GraveyardItem>();
  for (const meal of meals) {
    const day = utcDay(meal.cookedAt);
    if (!day || monthKey(day) !== month || !meal.recipeId) continue;
    const seen = new Set<string>();
    for (const line of usesByRecipe.get(meal.recipeId) ?? []) {
      const key = itemKey(line);
      if (seen.has(key)) continue;
      seen.add(key);
      const current = used.get(key);
      if (current) current.count += 1;
      else {
        used.set(key, {
          key,
          name: itemName(line.ingredientId, line.customName ?? null, names),
          count: 1,
        });
      }
    }
  }

  const unused = new Map<string, GraveyardItem>();
  for (const hold of pantry) {
    const expired = Boolean(hold.expiresOn && hold.expiresOn < today);
    if (hold.useCount > 0 && !expired) continue;
    const key = itemKey(hold);
    const current = unused.get(key);
    if (current) current.count += 1;
    else {
      unused.set(key, {
        key,
        name: itemName(hold.ingredientId, hold.customName, names),
        count: 1,
      });
    }
  }

  const rank = (a: GraveyardItem, b: GraveyardItem) =>
    b.count - a.count || a.name.localeCompare(b.name);

  return {
    monthLabel: monthLabel(today),
    monthKey: month,
    mostUsed: [...used.values()].sort(rank).slice(0, 5),
    unused: [...unused.values()].sort(rank).slice(0, 8),
  };
}
