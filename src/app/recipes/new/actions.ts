"use server";

import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { isRecipeId } from "@/lib/recipes/snapshot-map";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { parseRecipe } from "./recipe";

export async function saveRecipe(owner: string, id: string | null, form: FormData) {
  const account = await getAuthenticatedUser();
  if (!account || account.user.id !== owner) {
    return "Sign back in to your account before saving.";
  }
  if (id !== null && (typeof id !== "string" || !isRecipeId(id))) {
    return "This recipe is unavailable.";
  }
  const recipe = parseRecipe(form);
  if (recipe.error !== undefined) return recipe.error;

  const { data, error } = await account.supabase.rpc("save_personal_recipe", {
    p_title: recipe.title,
    p_ingredients: recipe.ingredients,
    p_steps: recipe.steps,
    ...(id && { p_recipe_id: id }),
  });
  if (error || !data) {
    if (error?.code === "23503") {
      return "One of those ingredients is no longer available. Choose another and try again.";
    }
    if (error?.code === "42501") {
      return "This recipe is unavailable.";
    }
    return "Couldn’t save your recipe. Check your connection and try again.";
  }
  revalidatePath("/recipes");
  revalidatePath("/recipes/new");
  redirect(id ? "/recipes" : `/recipes/new?library=1&saved=${data}`, RedirectType.replace);
}
