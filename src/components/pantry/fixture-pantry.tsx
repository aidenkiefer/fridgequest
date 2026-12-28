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
      onAdd={async (draft: PantryDraft) => {
        setItems((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            use_count: 0,
            ...draft,
          },
        ]);
      }}
      onEdit={async (id, draft) => {
        setItems((current) =>
          current.map((item) => (item.id === id ? { ...item, ...draft } : item)),
        );
      }}
      onRemove={async (id) => {
        setItems((current) => current.filter((item) => item.id !== id));
      }}
    />
  );
}
