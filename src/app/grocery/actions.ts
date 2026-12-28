"use server";

import { revalidatePath } from "next/cache";
import { isRecipeId } from "@/lib/recipes/snapshot-map";
import {
  groceryErrorMessage,
  isGroceryItemId,
  isKitchenDate,
} from "@/lib/grocery/list";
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
