import type { Enums } from "@/lib/supabase/database.types";
import type { getAuthenticatedUser } from "@/lib/supabase/server";

type PantryAccount = NonNullable<Awaited<ReturnType<typeof getAuthenticatedUser>>>;

type PantryFilters = {
  pantryKind?: Enums<"pantry_kind">;
  recipeUsage?: Enums<"recipe_usage">;
};

export function readPantryItems(
  { supabase, user }: PantryAccount,
  { pantryKind, recipeUsage }: PantryFilters = {},
) {
  let items = supabase
    .from("pantry_items")
    .select(
      "id, ingredient_id, custom_name, custom_category, custom_look, quantity, unit, expires_on, use_count, pantry_kind, recipe_usage",
    )
    .eq("user_id", user.id);

  if (pantryKind !== undefined) items = items.eq("pantry_kind", pantryKind);
  if (recipeUsage !== undefined) items = items.eq("recipe_usage", recipeUsage);

  return items.order("expires_on");
}
