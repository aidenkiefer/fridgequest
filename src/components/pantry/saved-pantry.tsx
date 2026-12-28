"use client";

import { addPantryItem, editPantryItem, removePantryItem } from "@/app/pantry/actions";
import type { Chef } from "@/lib/profile/chef";
import type { Ingredient, PantryDraft, PantryItem } from "./inventory";
import { Pantry } from "./pantry";

async function save(result: Promise<{ error: string } | { ok: true }>) {
  const saved = await result;
  if ("error" in saved) throw new Error(saved.error);
}

export function SavedPantry({
  catalog,
  items,
  chef,
}: {
  catalog: Ingredient[];
  items: PantryItem[];
  chef: Chef;
}) {
  return (
    <Pantry
      catalog={catalog}
      items={items}
      chef={chef}
      onAdd={async (draft: PantryDraft) => {
        await save(addPantryItem(draft));
      }}
      onEdit={async (id, draft) => {
        await save(editPantryItem(id, draft));
      }}
      onRemove={async (id) => {
        await save(removePantryItem(id));
      }}
    />
  );
}
