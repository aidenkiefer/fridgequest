"use server";

import { revalidatePath } from "next/cache";
import {
  completeMealResult,
  parseCompleteMealRequest,
} from "@/lib/cooking/complete";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function completeMeal(request: {
  recipeId: string;
  requestId: string;
  timeZone: string;
  photoPath?: string;
}): Promise<"saved" | "insufficient_pantry"> {
  const parsed = parseCompleteMealRequest(request);
  if (!parsed) throw new Error("invalid_complete_meal");

  const account = await getAuthenticatedUser();
  if (!account) throw new Error("authentication_required");

  const { data, error } = await account.supabase.rpc("complete_meal", {
    p_recipe_id: parsed.recipeId,
    p_request_id: parsed.requestId,
    p_time_zone: parsed.timeZone,
    ...(parsed.photoPath ? { p_photo_path: parsed.photoPath } : {}),
  });

  const result = completeMealResult(data, error);
  if (result === "insufficient_pantry") return result;
  if (result !== "saved") throw new Error("complete_meal_failed");

  revalidatePath("/pantry");
  revalidatePath("/recipes");
  revalidatePath("/cooking");
  return "saved";
}
