"use client";

import { addPantryItem, editPantryItem, removePantryItem } from "@/app/pantry/actions";
import type { Ingredient, PantryDraft, PantryItem } from "./inventory";
import { Pantry } from "./pantry";

async function save(result: Promise<{ error: string } | { ok: true }>) {
  const saved = await result;
  if ("error" in saved) throw new Error(saved.error);
}

export function SavedPantry({
  catalog,
  items,
}: {
  catalog: Ingredient[];
  items: PantryItem[];
}) {
  return (
    <Pantry
      catalog={catalog}
      items={items}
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
