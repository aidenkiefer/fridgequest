"use server";

import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { cloneRecipeResult } from "@/lib/recipes/clone";
import { isRecipeId } from "@/lib/recipes/snapshot-map";
import { getAuthenticatedUser } from "@/lib/supabase/server";

function refreshRecipes() {
  revalidatePath("/recipes");
  revalidatePath("/recipes/new");
  revalidatePath("/friends");
}

export async function setRecipeShared(recipeId: string, shared: boolean) {
  if (!isRecipeId(recipeId)) throw new Error("recipe_unavailable");

  const account = await getAuthenticatedUser();
  if (!account) throw new Error("authentication_required");

  const { data, error } = await account.supabase
    .from("recipes")
    .update({ shared_at: shared ? new Date().toISOString() : null })
    .eq("id", recipeId)
    .eq("user_id", account.user.id)
    .eq("source", "personal")
    .select("id")
    .maybeSingle();
  if (error || !data) throw new Error("share_failed");

  refreshRecipes();
  revalidatePath(`/recipes/${recipeId}`);
  return { shared };
}

export async function cloneFriendRecipe(recipeId: string) {
  if (!isRecipeId(recipeId)) throw new Error("recipe_unavailable");

  const account = await getAuthenticatedUser();
  if (!account) throw new Error("authentication_required");

  const { data, error } = await account.supabase.rpc("clone_recipe", {
    p_recipe_id: recipeId,
  });
  const result = cloneRecipeResult(data, error);
  if (result !== "ok" || typeof data !== "string") {
    throw new Error(result === "unavailable" ? "recipe_unavailable" : "clone_failed");
  }

  refreshRecipes();
  revalidatePath(`/recipes/${data}`);
  redirect(`/recipes/${data}`, RedirectType.replace);
}
