"use client";

import { useRef, useState } from "react";
import type { Ingredient, PantryItem } from "./inventory";
import { Pantry } from "./pantry";

export function TemporaryPantry({ catalog }: { catalog: Ingredient[] }) {
  const [items, setItems] = useState<PantryItem[]>([]);
  const nextId = useRef(1);

  return (
    <Pantry
      temporary
      catalog={catalog}
      items={items}
      onAdd={async (draft) => {
        const item = { ...draft, id: String(nextId.current++), use_count: 0 };
        setItems((current) => [...current, item]);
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
