"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { TablesInsert } from "@/lib/supabase/database.types";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import {
  isStapleId,
  parseQuantity,
  STAPLE_IDS,
  type StapleId,
} from "@/lib/pantry/staples";

export type StapleSaveResult = { error: string } | null;

export async function saveStaples(
  _previous: StapleSaveResult | null,
  form: FormData,
): Promise<StapleSaveResult> {
  const account = await getAuthenticatedUser();
  if (!account) {
    return { error: "Sign in to save staples to your pantry." };
  }

  const selected = form
    .getAll("staple")
    .filter((value): value is string => typeof value === "string")
    .filter(isStapleId);

  if (selected.length === 0) {
    return { error: "Choose at least one staple, or skip for now." };
  }

  const unique = [...new Set(selected)] as StapleId[];
  const { data: catalog, error: catalogError } = await account.supabase
    .from("ingredients")
    .select("id, default_unit")
    .in("id", unique);

  if (catalogError || !catalog || catalog.length !== unique.length) {
    return { error: "The staple catalog isn’t ready yet. Try again." };
  }

  const { data: existing, error: existingError } = await account.supabase
    .from("pantry_items")
    .select("ingredient_id")
    .in("ingredient_id", unique)
    .eq("recipe_usage", "ingredient");

  if (existingError) {
    return { error: "Couldn’t check your pantry. Please try again." };
  }

  const alreadyOwned = new Set(
    (existing ?? [])
      .map((row) => row.ingredient_id)
      .filter((id): id is string => Boolean(id)),
  );

  const rows: TablesInsert<"pantry_items">[] = [];
  for (const ingredient of catalog) {
    if (!isStapleId(ingredient.id) || alreadyOwned.has(ingredient.id)) continue;
    const raw = form.get(`quantity-${ingredient.id}`);
    if (typeof raw !== "string") {
      return { error: `Enter an amount for ${ingredient.id}.` };
    }
    const quantity = parseQuantity(raw, ingredient.default_unit);
    if (quantity === null) {
      return {
        error:
          ingredient.default_unit === "count"
            ? `Enter a whole number of ${ingredient.id}.`
            : `Enter a positive amount for ${ingredient.id}.`,
      };
    }
    rows.push({
      ingredient_id: ingredient.id,
      quantity,
      unit: ingredient.default_unit,
      pantry_kind: "staple",
      recipe_usage: "ingredient",
    });
  }

  if (rows.length === 0) {
    redirect("/pantry/setup?saved=0");
  }

  const { error: insertError } = await account.supabase
    .from("pantry_items")
    .insert(rows);

  if (insertError) {
    return { error: "Couldn’t save those staples. Please try again." };
  }

  revalidatePath("/pantry");
  revalidatePath("/pantry/setup");
  redirect(`/pantry/setup?saved=${rows.length}`);
}

export async function loadStapleSetup() {
  const account = await getAuthenticatedUser();
  if (!account) return null;

  const [{ data: catalog, error: catalogError }, { data: pantry, error: pantryError }] =
    await Promise.all([
      account.supabase
        .from("ingredients")
        .select(
          "id, name, default_unit, category, cost_tier, kitchen_tags, flavor_sweet, flavor_savory, flavor_salty, flavor_sour, flavor_spicy, flavor_umami",
        )
        .in("id", [...STAPLE_IDS]),
      account.supabase
        .from("pantry_items")
        .select("ingredient_id, quantity, unit")
        .in("ingredient_id", [...STAPLE_IDS]),
    ]);

  if (catalogError || pantryError) {
    return { error: "Couldn’t load kitchen setup. Please try again." as const };
  }

  return {
    catalog: catalog ?? [],
    owned: pantry ?? [],
  };
}
