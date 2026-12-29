"use server";

import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { isRecipeId } from "@/lib/recipes/snapshot-map";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { parseRecipe } from "./recipe";

export async function saveRecipe(
  owner: string,
  id: string | null,
  form: FormData,
  from?: string,
) {
  const account = await getAuthenticatedUser();
  if (!account || account.user.id !== owner) {
    return "Sign back in to your account before saving.";
  }
  if (id !== null && (typeof id !== "string" || !isRecipeId(id))) {
    return "This recipe is unavailable.";
  }
  if (from !== undefined && (id !== null || typeof from !== "string" || !isRecipeId(from))) {
    return "The recipe you started from is unavailable.";
  }
  const recipe = parseRecipe(form);
  if (recipe.error !== undefined) return recipe.error;

  // A version keeps its source's credit. Row security limits this to recipes the
  // cook can open, and one deleted since then leaves no credit to keep.
  const credit = from
    ? await account.supabase
        .from("recipes")
        .select("source_url, attribution, image_url")
        .eq("id", from)
        .maybeSingle()
    : null;
  if (credit?.error) return "Couldn’t save your recipe. Check your connection and try again.";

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
  if (credit?.data && Object.values(credit.data).some(Boolean)) {
    const { data: credited } = await account.supabase
      .from("recipes")
      .update(credit.data)
      .eq("id", data)
      .eq("user_id", owner)
      .select("id")
      .maybeSingle();
    if (!credited) {
      // Never leave an uncredited copy behind. The form still holds the draft.
      await account.supabase.from("recipes").delete().eq("id", data).eq("user_id", owner);
      return "Couldn’t save your recipe. Check your connection and try again.";
    }
  }
  revalidatePath("/recipes");
  revalidatePath("/recipes/new");
  if (from) redirect(`/recipes/${data}`, RedirectType.replace);
  redirect(id ? "/recipes" : `/recipes/new?library=1&saved=${data}`, RedirectType.replace);
}
