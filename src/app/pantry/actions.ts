"use server";

import { refresh } from "next/cache";
import type { PantryDraft } from "@/components/pantry/inventory";
import { isPantryItemId, parsePantryDraft } from "@/lib/pantry/draft";
import type { Tables, TablesInsert, TablesUpdate } from "@/lib/supabase/database.types";
import { getAuthenticatedUser } from "@/lib/supabase/server";

type PantryWriteResult = Pick<Tables<"pantry_items">, "id" | "pantry_kind" | "recipe_usage">;
export type PantrySaveResult = { error: string } | { ok: true; item: PantryWriteResult };
type PantryRemoveResult = { error: string } | { ok: true };

const writeResultColumns = "id, pantry_kind, recipe_usage";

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

async function catalogHasIngredient(
  supabase: NonNullable<Awaited<ReturnType<typeof getAuthenticatedUser>>>["supabase"],
  ingredientId: string,
): Promise<{ error: string } | { ok: true }> {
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
    .insert<TablesInsert<"pantry_items">>(draft)
    .select(writeResultColumns)
    .maybeSingle();

  if (error) return { error: saveError(error.code, unavailable) };
  if (!data) return { error: unavailable };

  refresh();
  return { ok: true, item: data };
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
    .update<TablesUpdate<"pantry_items">>(draft)
    .eq("id", id)
    .select(writeResultColumns)
    .maybeSingle();

  if (error) return { error: saveError(error.code, unavailable) };
  if (!data) return { error: missing };

  refresh();
  return { ok: true, item: data };
}

export async function removePantryItem(id: string): Promise<PantryRemoveResult> {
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
