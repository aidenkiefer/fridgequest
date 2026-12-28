"use server";

import { refresh } from "next/cache";
import type { PantryDraft } from "@/components/pantry/inventory";
import { isPantryItemId, parsePantryDraft } from "@/lib/pantry/draft";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export type PantrySaveResult = { error: string } | { ok: true };

const signedOut = "Sign in to save pantry items.";
const unavailable = "We couldn’t reach your pantry. Please try again.";
const missing = "That item is no longer in your pantry.";

function saveError(code: string | undefined, fallback: string) {
  if (code === "23503") return "That ingredient is not in the catalog.";
  if (code === "23514" || code === "22P02") return "Check the quantity, unit, and date, then try again.";
  if (code === "42501") return signedOut;
  return fallback;
}

async function requireAccount() {
  const account = await getAuthenticatedUser();
  if (!account) return { error: signedOut } as const;
  return account;
}

function rowFromDraft(draft: PantryDraft) {
  return {
    ingredient_id: draft.ingredient_id,
    custom_name: draft.custom_name,
    custom_category: draft.custom_category,
    quantity: draft.quantity,
    unit: draft.unit,
    expires_on: draft.expires_on,
  };
}

async function catalogHasIngredient(
  supabase: NonNullable<Awaited<ReturnType<typeof getAuthenticatedUser>>>["supabase"],
  ingredientId: string,
) {
  const { data, error } = await supabase
    .from("ingredients")
    .select("id")
    .eq("id", ingredientId)
    .maybeSingle();
  if (error) return { error: unavailable } as const;
  if (!data) return { error: "That ingredient is not in the catalog." } as const;
  return { ok: true } as const;
}

export async function addPantryItem(input: PantryDraft): Promise<PantrySaveResult> {
  const account = await requireAccount();
  if ("error" in account) return account;

  const draft = parsePantryDraft(input);
  if ("error" in draft) return draft;

  if (draft.ingredient_id) {
    const catalog = await catalogHasIngredient(account.supabase, draft.ingredient_id);
    if ("error" in catalog) return catalog;
  }

  const { data, error } = await account.supabase
    .from("pantry_items")
    .insert(rowFromDraft(draft))
    .select("id")
    .maybeSingle();

  if (error) return { error: saveError(error.code, unavailable) };
  if (!data) return { error: unavailable };

  refresh();
  return { ok: true };
}

export async function editPantryItem(id: string, input: PantryDraft): Promise<PantrySaveResult> {
  const account = await requireAccount();
  if ("error" in account) return account;
  if (!isPantryItemId(id)) return { error: missing };

  const draft = parsePantryDraft(input);
  if ("error" in draft) return draft;

  if (draft.ingredient_id) {
    const catalog = await catalogHasIngredient(account.supabase, draft.ingredient_id);
    if ("error" in catalog) return catalog;
  }

  const { data, error } = await account.supabase
    .from("pantry_items")
    .update(rowFromDraft(draft))
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) return { error: saveError(error.code, unavailable) };
  if (!data) return { error: missing };

  refresh();
  return { ok: true };
}

export async function removePantryItem(id: string): Promise<PantrySaveResult> {
  const account = await requireAccount();
  if ("error" in account) return account;
  if (!isPantryItemId(id)) return { error: missing };

  const { data, error } = await account.supabase
    .from("pantry_items")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) return { error: saveError(error.code, unavailable) };
  if (!data) return { error: missing };

  refresh();
  return { ok: true };
}
