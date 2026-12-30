import type { getAuthenticatedUser } from "@/lib/supabase/server";
import {
  graveyardRecap,
  kitchenCalendarDay,
  weightedKitchenStreak,
  takeoutSavedUsd,
  utcToday,
  type CatalogName,
  type InsightMeal,
  type PantryHold,
  type RecipeUse,
} from "./insights";

type KitchenClient = NonNullable<
  Awaited<ReturnType<typeof getAuthenticatedUser>>
>["supabase"];

export type KitchenInsights = {
  streak: number;
  mealCount: number;
  takeoutUsd: number;
  graveyard: ReturnType<typeof graveyardRecap>;
};

function toInsightMeal(row: {
  cooked_at: unknown;
  recipe_id: unknown;
  meal_kind: unknown;
}): InsightMeal | null {
  if (typeof row.cooked_at !== "string") return null;
  return {
    cookedAt: row.cooked_at,
    mealKind: typeof row.meal_kind === "string" ? row.meal_kind : "homemade",
    recipeId: typeof row.recipe_id === "string" ? row.recipe_id : null,
  };
}

export async function loadKitchenInsights(
  supabase: KitchenClient,
  userId: string,
): Promise<KitchenInsights | null> {
  const [mealsResult, tagsResult, pantryResult, catalogResult, calendar] = await Promise.all([
    supabase
      .from("meals")
      .select("id, cooked_at, recipe_id, meal_kind")
      .eq("user_id", userId)
      .order("cooked_at", { ascending: false }),
    supabase.from("cook_alongs").select("meal_id").eq("cook_id", userId),
    supabase
      .from("pantry_items")
      .select("ingredient_id, custom_name, custom_name_key, use_count, expires_on")
      .eq("user_id", userId),
    supabase.from("ingredients").select("id, name"),
    supabase.rpc("crumb_calendar"),
  ]);

  if (
    mealsResult.error ||
    tagsResult.error ||
    pantryResult.error ||
    catalogResult.error
  ) {
    return null;
  }

  const meals: InsightMeal[] = (mealsResult.data ?? []).flatMap((row) => {
    const meal = toInsightMeal(row);
    return meal ? [meal] : [];
  });
  const ownedIds = new Set(
    (mealsResult.data ?? []).flatMap((row) =>
      typeof row.id === "string" ? [row.id] : [],
    ),
  );
  const taggedIds = [
    ...new Set(
      (tagsResult.data ?? []).flatMap((row) =>
        typeof row.meal_id === "string" && !ownedIds.has(row.meal_id)
          ? [row.meal_id]
          : [],
      ),
    ),
  ];
  if (taggedIds.length) {
    const taggedResult = await supabase
      .from("meals")
      .select("cooked_at, recipe_id, meal_kind")
      .in("id", taggedIds);
    if (taggedResult.error) return null;
    for (const row of taggedResult.data ?? []) {
      const meal = toInsightMeal(row);
      if (meal) meals.push(meal);
    }
  }

  const recipeIds = [
    ...new Set(meals.flatMap((meal) => (meal.recipeId ? [meal.recipeId] : []))),
  ];
  let recipeUses: RecipeUse[] = [];
  if (recipeIds.length) {
    const usesResult = await supabase
      .from("recipe_ingredients")
      .select("recipe_id, ingredient_id, custom_name, custom_name_key")
      .in("recipe_id", recipeIds);
    if (usesResult.error) return null;
    recipeUses = (usesResult.data ?? []).map((row) => ({
      recipeId: row.recipe_id,
      ingredientId: row.ingredient_id,
      customName: row.custom_name,
      customKey: row.custom_name_key,
    }));
  }

  const pantry: PantryHold[] = (pantryResult.data ?? []).map((row) => ({
    ingredientId: row.ingredient_id,
    customName: row.custom_name,
    customKey: row.custom_name_key,
    useCount: row.use_count,
    expiresOn: row.expires_on,
  }));
  const catalog: CatalogName[] = (catalogResult.data ?? []).flatMap((row) =>
    typeof row.id === "string" && typeof row.name === "string"
      ? [{ id: row.id, name: row.name }]
      : [],
  );

  const timeZone = calendar.data ?? "UTC";
  const streakDay = kitchenCalendarDay(new Date(), timeZone) ?? utcToday();
  return {
    streak: weightedKitchenStreak(meals, streakDay, timeZone),
    mealCount: meals.length,
    takeoutUsd: takeoutSavedUsd(meals.length),
    graveyard: graveyardRecap({
      meals,
      recipeUses,
      pantry,
      catalog,
      today: utcToday(),
    }),
  };
}
