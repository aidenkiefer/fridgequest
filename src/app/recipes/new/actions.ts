"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import type { Database, Json } from "@/lib/supabase/database.types";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { parseRecipe } from "./recipe";

// Keep this RPC local until the shared schema is regenerated with both migrations.
type RecipeDatabase = Database & {
  public: {
    Functions: {
      save_personal_recipe: {
        Args: { p_title: string; p_ingredients: Json; p_steps: Json; p_recipe_id?: string };
        Returns: string;
      };
    };
  };
};

export async function saveRecipe(owner: string, id: string | null, form: FormData) {
  const account = await getAuthenticatedUser();
  if (!account || account.user.id !== owner) {
    return "Sign back in to your account before saving.";
  }
  if (id !== null && (typeof id !== "string" || !id)) {
    return "This recipe is unavailable.";
  }
  const recipe = parseRecipe(form);
  if (recipe.error !== undefined) return recipe.error;

  const db = account.supabase as SupabaseClient<RecipeDatabase>;
  const { data, error } = await db.rpc("save_personal_recipe", {
    p_title: recipe.title,
    p_ingredients: recipe.ingredients,
    p_steps: recipe.steps,
    ...(id && { p_recipe_id: id }),
  });
  if (error || !data) {
    return error?.code === "23503"
      ? "One of those ingredients is no longer available. Choose another and try again."
      : "Couldn’t save your recipe. Check your connection and try again.";
  }
  revalidatePath("/recipes");
  revalidatePath("/recipes/new");
  redirect(`/recipes/new?library=1&saved=${data}`, RedirectType.replace);
}
