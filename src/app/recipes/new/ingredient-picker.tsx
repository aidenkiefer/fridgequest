"use client";

import { useEffect, useId, useRef, useState } from "react";
import { catalogIngredientLabel, matchesCatalogName } from "@/lib/pantry/catalog-names";
import type { CatalogItem } from "./recipe";
import styles from "./recipe.module.css";

const shown = 8;

/** Type to search the catalog. The chosen id is submitted as "ingredient". */
export function IngredientPicker({
  catalog,
  label,
  chosen,
  onChoose,
  inputRef,
}: {
  catalog: CatalogItem[];
  label: string;
  chosen: CatalogItem | undefined;
  onChoose: (item: CatalogItem | undefined) => void;
  inputRef: (element: HTMLInputElement | null) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(chosen ? catalogIngredientLabel(chosen) : "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const query = text.trim().toLowerCase();
  const starts = (item: CatalogItem) =>
    catalogIngredientLabel(item).toLowerCase().startsWith(query) ? 0 : 1;
  const matches =
    open && query
      ? catalog
          .filter((item) => matchesCatalogName(item, query))
          .sort((a, b) => starts(a) - starts(b))
          .slice(0, shown)
      : [];

  useEffect(() => {
    input.current?.setCustomValidity(chosen ? "" : "Choose an ingredient from the list.");
  }, [chosen]);

  function choose(item: CatalogItem) {
    setText(catalogIngredientLabel(item));
    setOpen(false);
    onChoose(item);
  }

  return (
    <div className={styles.picker}>
      <label htmlFor={id}>{label}</label>
      <input type="hidden" name="ingredient" value={chosen?.id ?? ""} />
      <input
        ref={(element) => {
          input.current = element;
          inputRef(element);
        }}
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={matches.length > 0}
        aria-controls={`${id}-list`}
        aria-activedescendant={matches.length ? `${id}-${matches[active]?.id}` : undefined}
        autoComplete="off"
        placeholder="Type to search"
        required
        value={text}
        onFocus={(event) => event.target.select()}
        onChange={(event) => {
          setText(event.target.value);
          setActive(0);
          setOpen(true);
          onChoose(undefined);
        }}
        onBlur={() => {
          setOpen(false);
          // Typing a full name counts as choosing it.
          const exact = catalog.find(
            (item) => query && catalogIngredientLabel(item).toLowerCase() === query,
          );
          if (!chosen && exact) choose(exact);
        }}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Escape" && open) {
            event.preventDefault();
            setOpen(false);
          } else if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            setOpen(true);
          } else if (matches.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            setActive((active + step + matches.length) % matches.length);
          } else if (event.key === "Enter" && open) {
            // Choose, rather than submit a half-written recipe.
            event.preventDefault();
            if (matches[active]) choose(matches[active]);
          }
        }}
      />
      <ul id={`${id}-list`} role="listbox" aria-label="Matching ingredients" hidden={!matches.length}>
        {matches.map((item, index) => (
          <li
            key={item.id}
            id={`${id}-${item.id}`}
            role="option"
            aria-selected={index === active}
            // Keep focus in the field, or its blur would close the list first.
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => choose(item)}
          >
            {catalogIngredientLabel(item)}
          </li>
        ))}
      </ul>
      <p role="status" className={styles.hint}>
        {open && query && !matches.length ? "No match. Try another name." : ""}
      </p>
    </div>
  );
}
