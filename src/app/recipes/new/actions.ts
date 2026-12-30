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
        .select("user_id, source_url, attribution, image_url")
        .eq("id", from)
        .maybeSingle()
    : null;
  if (credit?.error) return "Couldn’t save your recipe. Check your connection and try again.";

  // A version of a friend's recipe also points back at it, as a clone does. That
  // link can only be set when the row is made, and a cook gets one per recipe
  // (23505), so a later version is saved without it.
  const { user_id: cook = null, ...credits } = credit?.data ?? {};
  let linked: string | null = null;
  if (from && cook && cook !== owner) {
    const made = await account.supabase
      .from("recipes")
      .insert({ ...credits, title: recipe.title, cloned_from: from })
      .select("id")
      .single();
    if (made.error && made.error.code !== "23505") {
      return "Couldn’t save your recipe. Check your connection and try again.";
    }
    linked = made.data?.id ?? null;
  }
  // Never leave a half-made or uncredited copy behind. The form still holds the draft.
  const discard = (copy: string) =>
    account.supabase.from("recipes").delete().eq("id", copy).eq("user_id", owner);

  const target = id ?? linked;
  const { data, error } = await account.supabase.rpc("save_personal_recipe", {
    p_title: recipe.title,
    p_ingredients: recipe.ingredients,
    p_steps: recipe.steps,
    ...(target && { p_recipe_id: target }),
  });
  if (error || !data) {
    if (linked) await discard(linked);
    if (error?.code === "23503") {
      return "One of those ingredients is no longer available. Choose another and try again.";
    }
    if (error?.code === "42501") {
      return "This recipe is unavailable.";
    }
    return "Couldn’t save your recipe. Check your connection and try again.";
  }
  if (!linked && Object.values(credits).some(Boolean)) {
    const { data: credited } = await account.supabase
      .from("recipes")
      .update(credits)
      .eq("id", data)
      .eq("user_id", owner)
      .select("id")
      .maybeSingle();
    if (!credited) {
      await discard(data);
      return "Couldn’t save your recipe. Check your connection and try again.";
    }
  }
  revalidatePath("/recipes");
  revalidatePath("/recipes/new");
  if (from) redirect(`/recipes/${data}`, RedirectType.replace);
  redirect(id ? `/recipes/${id}` : `/recipes/new?library=1&saved=${data}`, RedirectType.replace);
}
