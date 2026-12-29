"use client";

import { useState } from "react";
import { readChef } from "@/lib/profile/chef";
import type { LinkRow } from "@/lib/tags/resolve";
import type { Ingredient, PantryDraft, PantryItem } from "./inventory";
import { Pantry } from "./pantry";

export function FixturePantry({
  catalog,
  items: initial,
  links,
}: {
  catalog: Ingredient[];
  items: PantryItem[];
  links: LinkRow[];
}) {
  const [items, setItems] = useState(initial);
  return (
    <Pantry
      catalog={catalog}
      items={items}
      links={links}
      chef={readChef(null)}
      temporary
      customLooks
      onAdd={async (draft: PantryDraft) => {
        setItems((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            use_count: 0,
            ...draft,
            pantry_kind: draft.pantry_kind ?? "regular",
            recipe_usage: draft.recipe_usage ?? "ingredient",
          },
        ]);
      }}
      onEdit={async (id, draft) => {
        setItems((current) =>
          current.map((item) =>
            item.id === id
              ? {
                  ...item,
                  ...draft,
                  pantry_kind: draft.pantry_kind ?? item.pantry_kind,
                  recipe_usage: draft.recipe_usage ?? item.recipe_usage,
                }
              : item,
          ),
        );
      }}
      onRemove={async (id) => {
        setItems((current) => current.filter((item) => item.id !== id));
      }}
    />
  );
}
