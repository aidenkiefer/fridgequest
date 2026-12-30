"use client";

import { addPantryItem, editPantryItem, logStandaloneMeal, removePantryItem } from "@/app/pantry/actions";
import type { Chef } from "@/lib/profile/chef";
import type { Ingredient, PantryDraft, PantryItem } from "./inventory";
import { kitchenTimeZone } from "@/lib/quests/board";
import type { LinkRow } from "@/lib/tags/resolve";
import { Pantry } from "./pantry";

async function save(result: Promise<{ error: string } | { ok: true }>) {
  const saved = await result;
  if ("error" in saved) throw new Error(saved.error);
}

export function SavedPantry({
  catalog,
  items,
  chef,
  links = [],
}: {
  catalog: Ingredient[];
  items: PantryItem[];
  chef: Chef;
  links?: LinkRow[];
}) {
  return (
    <Pantry
      catalog={catalog}
      items={items}
      links={links}
      chef={chef}
      customLooks
      onAdd={async (draft: PantryDraft) => {
        await save(addPantryItem(draft));
      }}
      onEdit={async (id, draft) => {
        await save(editPantryItem(id, draft));
      }}
      onLogMeal={async (id, quantity, requestId) => {
        await save(logStandaloneMeal(id, quantity, requestId, kitchenTimeZone()));
      }}
      onRemove={async (id) => {
        await save(removePantryItem(id));
      }}
    />
  );
}
