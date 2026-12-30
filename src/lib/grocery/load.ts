import {
  asGroceryUnit,
  asQuantity,
  isShareToken,
  type GroceryLine,
  type SharedGroceryLine,
} from "@/lib/grocery/list";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient, getAuthenticatedUser } from "@/lib/supabase/server";

export type GroceryLoadFailure =
  | { status: "unconfigured" }
  | { status: "signed-out" }
  | { status: "error"; message: string };

export type GroceryKitchen = {
  items: GroceryLine[];
  shareToken: string | null;
};

const loadError = "We couldn’t open your grocery list. Try again.";

type ItemRow = {
  id: string;
  ingredient_id: string | null;
  custom_name: string | null;
  quantity: unknown;
  unit: unknown;
  ingredients: { name: string; icon_key: string } | { name: string; icon_key: string }[] | null;
};

function catalogBits(nested: ItemRow["ingredients"]) {
  const row = Array.isArray(nested) ? nested[0] : nested;
  return {
    name: row?.name?.trim() || "",
    iconKey: row?.icon_key?.trim() || undefined,
  };
}

export async function loadGroceryKitchen(): Promise<
  GroceryLoadFailure | { status: "ok"; kitchen: GroceryKitchen }
> {
  const account = await getAuthenticatedUser();
  if (!account) {
    return { status: isSupabaseConfigured() ? "signed-out" : "unconfigured" };
  }

  try {
    const [itemsResult, listResult] = await Promise.all([
      account.supabase
        .from("grocery_items")
        .select("id, ingredient_id, custom_name, quantity, unit, ingredients ( name, icon_key )")
        .order("ingredient_id"),
      account.supabase.from("grocery_lists").select("share_token").maybeSingle(),
    ]);
    if (itemsResult.error) throw itemsResult.error;
    if (listResult.error) throw listResult.error;

    const items: GroceryLine[] = [];
    for (const row of (itemsResult.data ?? []) as ItemRow[]) {
      const quantity = asQuantity(row.quantity);
      const unit = asGroceryUnit(row.unit);
      const catalog = catalogBits(row.ingredients);
      const name = row.ingredient_id ? catalog.name || row.ingredient_id : row.custom_name?.trim();
      if (!row.id || !name || quantity === null || unit === null) continue;
      items.push({
        id: row.id,
        ingredientId: row.ingredient_id,
        name,
        iconKey: catalog.iconKey,
        quantity,
        unit,
      });
    }
    items.sort((a, b) => a.name.localeCompare(b.name) || a.unit.localeCompare(b.unit));

    return {
      status: "ok",
      kitchen: {
        items,
        shareToken: listResult.data?.share_token ?? null,
      },
    };
  } catch {
    return { status: "error", message: loadError };
  }
}

export async function loadSharedGroceryList(
  token: string,
): Promise<
  | { status: "unconfigured" }
  | { status: "missing" }
  | { status: "error"; message: string }
  | { status: "ok"; items: SharedGroceryLine[] }
> {
  if (!isSupabaseConfigured()) return { status: "unconfigured" };
  if (!isShareToken(token)) return { status: "missing" };

  const supabase = await createClient();
  if (!supabase) return { status: "unconfigured" };

  const exists = await supabase.rpc("shared_grocery_list_exists", { p_token: token });
  if (exists.error) return { status: "error", message: loadError };
  if (!exists.data) return { status: "missing" };

  const { data, error } = await supabase.rpc("read_shared_grocery_list", { p_token: token });
  if (error) return { status: "error", message: loadError };

  const items: SharedGroceryLine[] = [];
  for (const row of data ?? []) {
    const quantity = asQuantity(row.quantity);
    const unit = asGroceryUnit(row.unit);
    const name = typeof row.name === "string" ? row.name.trim() : "";
    if (!name || quantity === null || unit === null) continue;
    items.push({ name, quantity, unit });
  }
  return { status: "ok", items };
}
