import { isLocalCalendarDay } from "../pantry/local-date.ts";
import type { Enums, Tables } from "../supabase/database.types";

type QuickMealKind = Extract<Enums<"pantry_kind">, "leftover" | "ready_meal">;

export type QuickMealRow = Pick<
  Tables<"pantry_items">,
  "id" | "custom_name" | "pantry_kind" | "quantity" | "unit" | "expires_on"
> & { custom_look?: string | null; ingredients: Pick<Tables<"ingredients">, "name"> | null };

export type QuickMealOption = {
  id: string;
  name: string;
  pantryKind: QuickMealKind;
  /** The picture the cook chose, if any. */
  look?: string | null;
  quantity: number;
  unit: Enums<"quantity_unit">;
  expiresOn: string | null;
};

export function quickMealOptions(
  rows: readonly QuickMealRow[],
  today: string,
): QuickMealOption[] {
  if (!isLocalCalendarDay(today)) throw new RangeError("Expected a local date (YYYY-MM-DD)");

  const options: QuickMealOption[] = [];
  for (const row of rows) {
    if (row.pantry_kind !== "leftover" && row.pantry_kind !== "ready_meal") continue;
    if (!Number.isFinite(row.quantity) || row.quantity <= 0) continue;
    if (row.expires_on !== null && (!isLocalCalendarDay(row.expires_on) || row.expires_on < today)) {
      continue;
    }

    const name = (row.custom_name ?? row.ingredients?.name)?.trim();
    if (!name) continue;
    options.push({
      id: row.id,
      name,
      pantryKind: row.pantry_kind,
      look: row.custom_look ?? null,
      quantity: row.quantity,
      unit: row.unit,
      expiresOn: row.expires_on,
    });
  }

  return options.sort((a, b) => {
    if (a.expiresOn === b.expiresOn) return 0;
    if (a.expiresOn === null) return 1;
    if (b.expiresOn === null) return -1;
    return a.expiresOn < b.expiresOn ? -1 : 1;
  });
}
