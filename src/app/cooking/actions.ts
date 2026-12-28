"use server";

import { revalidatePath } from "next/cache";
import { parseTagCookAlongRequest } from "@/lib/cooking/cook-along";
import {
  completeMealId,
  completeMealResult,
  parseCompleteMealRequest,
} from "@/lib/cooking/complete";
import {
  isOwnMealPhotoPath,
  mealPhotoBucket,
  parseAttachMealPhotoRequest,
} from "@/lib/cooking/photo";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export type CompleteMealSaved = { status: "saved"; mealId: string };

export async function completeMeal(request: {
  recipeId: string;
  requestId: string;
  timeZone: string;
  photoPath?: string;
}): Promise<CompleteMealSaved | "insufficient_pantry"> {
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
  const mealId = completeMealId(data);
  if (result === "insufficient_pantry") return result;
  if (result !== "saved" || !mealId) throw new Error("complete_meal_failed");

  revalidatePath("/pantry");
  revalidatePath("/recipes");
  revalidatePath("/cooking");
  revalidatePath("/quests");
  revalidatePath("/shop");
  revalidatePath("/profile");
  revalidatePath("/profile/log");
  revalidatePath("/profile/graveyard");
  return { status: "saved", mealId };
}

export async function attachMealPhoto(request: {
  mealId: string;
  photoPath: string;
}): Promise<{ photoUrl: string }> {
  const parsed = parseAttachMealPhotoRequest(request);
  if (!parsed) throw new Error("invalid_meal_photo");

  const account = await getAuthenticatedUser();
  if (!account) throw new Error("authentication_required");
  if (!isOwnMealPhotoPath(parsed.photoPath, account.user.id)) {
    throw new Error("invalid_meal_photo");
  }

  const stored = await account.supabase.storage
    .from(mealPhotoBucket)
    .createSignedUrl(parsed.photoPath, 60 * 60);
  if (stored.error || !stored.data?.signedUrl) {
    throw new Error("meal_photo_missing");
  }

  const { data, error } = await account.supabase
    .from("meals")
    .update({ photo_path: parsed.photoPath })
    .eq("id", parsed.mealId)
    .eq("user_id", account.user.id)
    .select("id")
    .maybeSingle();
  if (error || !data) throw new Error("meal_photo_save_failed");

  revalidatePath("/cooking");
  return { photoUrl: stored.data.signedUrl };
}

export async function tagCookAlong(request: {
  mealId: string;
  friendId: string;
}): Promise<void> {
  const parsed = parseTagCookAlongRequest(request);
  if (!parsed) throw new Error("invalid_cook_along");

  const account = await getAuthenticatedUser();
  if (!account) throw new Error("authentication_required");

  const { error } = await account.supabase.rpc("tag_cook_along", {
    p_meal_id: parsed.mealId,
    p_friend_id: parsed.friendId,
  });
  if (error) throw new Error("tag_cook_along_failed");

  revalidatePath("/cooking");
  revalidatePath("/profile");
  revalidatePath("/profile/log");
  revalidatePath("/profile/graveyard");
}
