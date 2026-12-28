import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import {
  emptyCheer,
  groupMealCheers,
  type MealCheer,
} from "./cheers";

export async function loadMealCheers(
  supabase: SupabaseClient<Database>,
  mealIds: string[],
  viewerId: string,
): Promise<Map<string, MealCheer>> {
  if (!mealIds.length) return new Map();

  const [likesResult, commentsResult, stickersResult] = await Promise.all([
    supabase.from("meal_likes").select("meal_id, user_id").in("meal_id", mealIds),
    supabase
      .from("meal_comments")
      .select("id, meal_id, user_id, author_name, body, created_at")
      .in("meal_id", mealIds)
      .order("created_at", { ascending: true }),
    supabase
      .from("meal_stickers")
      .select("meal_id, user_id, sticker")
      .in("meal_id", mealIds),
  ]);

  if (likesResult.error || commentsResult.error || stickersResult.error) {
    throw new Error("cheers_unavailable");
  }

  return groupMealCheers({
    mealIds,
    viewerId,
    likes: likesResult.data,
    comments: commentsResult.data,
    stickers: stickersResult.data,
  });
}

export function cheerFor(
  cheers: Map<string, MealCheer>,
  mealId: string,
): MealCheer {
  return cheers.get(mealId) ?? emptyCheer();
}
