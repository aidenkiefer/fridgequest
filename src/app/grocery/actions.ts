"use server";

import { revalidatePath } from "next/cache";
import { isRecipeId } from "@/lib/recipes/snapshot-map";
import {
  groceryErrorMessage,
  isGroceryItemId,
  isKitchenDate,
} from "@/lib/grocery/list";
import { isMeasureUnit, toStored } from "@/lib/recipes/measures";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export type GrocerySaveResult = { error: string } | { ok: true; added?: number; token?: string };

const signedOut = "Sign in to use your grocery list.";

async function requireAccount() {
  const account = await getAuthenticatedUser();
  if (!account) return { error: signedOut } as const;
  return account;
}

function refreshGrocery() {
  revalidatePath("/grocery");
  revalidatePath("/recipes");
  revalidatePath("/pantry");
}

export async function addMissingFromRecipe(
  recipeId: string,
  today: string,
): Promise<GrocerySaveResult> {
  const account = await requireAccount();
  if ("error" in account) return account;
  if (!isRecipeId(recipeId) || !isKitchenDate(today)) {
    return { error: "That recipe is unavailable." };
  }

  const { data, error } = await account.supabase.rpc("add_recipe_missing_to_grocery", {
    p_recipe_id: recipeId,
    p_today: today,
  });
  if (error) return { error: groceryErrorMessage(error.code, error.message) };
  refreshGrocery();
  return { ok: true, added: data ?? 0 };
}

export async function stockGroceryItem(itemId: string): Promise<GrocerySaveResult> {
  const account = await requireAccount();
  if ("error" in account) return account;
  if (!isGroceryItemId(itemId)) return { error: "That item is no longer on your list." };

  const { data, error } = await account.supabase.rpc("stock_grocery_item", {
    p_item_id: itemId,
  });
  if (error || !data) return { error: groceryErrorMessage(error?.code, error?.message) };
  refreshGrocery();
  return { ok: true };
}

export async function removeGroceryItem(itemId: string): Promise<GrocerySaveResult> {
  const account = await requireAccount();
  if ("error" in account) return account;
  if (!isGroceryItemId(itemId)) return { error: "That item is no longer on your list." };

  const { data, error } = await account.supabase
    .from("grocery_items")
    .delete()
    .eq("id", itemId)
    .select("id")
    .maybeSingle();
  if (error) return { error: groceryErrorMessage(error.code, error.message) };
  if (!data) return { error: "That item is no longer on your list." };
  refreshGrocery();
  return { ok: true };
}

export async function shareGroceryList(): Promise<GrocerySaveResult> {
  const account = await requireAccount();
  if ("error" in account) return account;

  const { data, error } = await account.supabase.rpc("create_grocery_share");
  if (error || !data) return { error: groceryErrorMessage(error?.code, error?.message) };
  refreshGrocery();
  return { ok: true, token: data };
}

export async function readGroceryCatalog() {
  const account = await requireAccount();
  if ("error" in account) return null;
  const { data, error } = await account.supabase.from("ingredients")
    .select("id, name, default_unit").order("name");
  return error ? null : data;
}

export async function addCatalogGroceryItem(_previous: GrocerySaveResult | null, form: FormData): Promise<GrocerySaveResult> {
  const ingredient = form.get("ingredient");
  const amount = form.get("quantity");
  const unit = form.get("unit");
  if (typeof ingredient !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(ingredient) ||
      typeof amount !== "string" || !/^\d{1,10}(\.\d{1,4})?$/.test(amount) ||
      Number(amount) <= 0 || !isMeasureUnit(unit)) {
    return { error: "Choose an ingredient, quantity, and unit." };
  }
  const stored = toStored(ingredient, Number(amount), unit);
  if (!stored) return { error: "Choose an ingredient, quantity, and unit." };
  const account = await requireAccount();
  if ("error" in account) return account;

  const { supabase, user } = account;
  const create = await supabase.from("grocery_lists")
    .upsert({ user_id: user.id }, { onConflict: "user_id", ignoreDuplicates: true });
  if (create.error) return { error: groceryErrorMessage(create.error.code, create.error.message) };
  const list = await supabase.from("grocery_lists").select("id").eq("user_id", user.id).single();
  if (list.error || !list.data) return { error: "Couldn’t open your list." };

  const { error } = await supabase.from("grocery_items").insert({
    list_id: list.data.id, user_id: user.id, ingredient_id: ingredient, ...stored,
  });
  if (error?.code === "23505") return { error: "That ingredient and unit are already on your list." };
  if (error?.code === "23503") return { error: "Choose an ingredient from the catalog." };
  if (error) return { error: groceryErrorMessage(error.code, error.message) };

  refreshGrocery();
  return { ok: true };
}
