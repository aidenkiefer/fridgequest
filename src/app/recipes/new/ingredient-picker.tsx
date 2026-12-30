"use client";

import { useEffect, useId, useRef, useState } from "react";
import { catalogIngredientLabel, matchesCatalogName } from "@/lib/pantry/catalog-names";
import { cleanName, maxNameLength, type CatalogItem, type OwnIngredient } from "./recipe";
import styles from "./recipe.module.css";

const shown = 8;

/** A catalog item, or the name of the cook's own ingredient. */
export type Choice = { item: CatalogItem; custom?: undefined } | { item?: undefined; custom: string };

const labelOf = ({ item, custom }: Choice) => (item ? catalogIngredientLabel(item) : custom);

/**
 * Type to search the catalog and the cook's own pantry items, or add a new name.
 * A catalog id is submitted as "ingredient" and any other name as "custom".
 */
export function IngredientPicker({
  catalog,
  own,
  label,
  chosen,
  onChoose,
  inputRef,
}: {
  catalog: CatalogItem[];
  own: OwnIngredient[];
  label: string;
  chosen: Choice | undefined;
  onChoose: (choice: Choice | undefined) => void;
  inputRef: (element: HTMLInputElement | null) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(chosen ? labelOf(chosen) : "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const typed = cleanName(text);
  const query = typed.toLowerCase();
  const starts = (item: CatalogItem) =>
    catalogIngredientLabel(item).toLowerCase().startsWith(query) ? 0 : 1;
  // Typing a full name counts as choosing it.
  const exactItem = catalog.find((item) => catalogIngredientLabel(item).toLowerCase() === query);
  const exactOwn = own.find(({ key }) => key === query);
  const matches: (Choice & { hint?: string })[] =
    open && query
      ? [
          ...catalog
            .filter((item) => matchesCatalogName(item, query))
            .sort((a, b) => starts(a) - starts(b))
            .slice(0, shown)
            .map((item) => ({ item })),
          ...own
            .filter(({ key }) => key.includes(query))
            .slice(0, shown)
            .map(({ name }) => ({ custom: name, hint: "in your pantry" })),
          ...(exactItem || exactOwn ? [] : [{ custom: typed, hint: "add as your own" }]),
        ]
      : [];

  useEffect(() => {
    input.current?.setCustomValidity(chosen ? "" : "Choose an ingredient from the list, or add your own.");
  }, [chosen]);

  function choose({ item, custom }: Choice) {
    const choice = item ? { item } : { custom };
    setText(labelOf(choice));
    setOpen(false);
    onChoose(choice);
  }

  return (
    <div className={styles.picker}>
      <label htmlFor={id}>{label}</label>
      <input type="hidden" name="ingredient" value={chosen?.item?.id ?? ""} />
      <input type="hidden" name="custom" value={chosen?.custom ?? ""} />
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
        aria-activedescendant={matches[active] ? `${id}-${active}` : undefined}
        autoComplete="off"
        placeholder="Type to search"
        required
        maxLength={maxNameLength}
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
          if (chosen) return;
          if (exactItem) choose({ item: exactItem });
          else if (exactOwn) choose({ custom: exactOwn.name });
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
        {matches.map((match, index) => (
          <li
            key={match.item?.id ?? `${match.hint}:${match.custom}`}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === active}
            // Keep focus in the field, or its blur would close the list first.
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => choose(match)}
          >
            <span>
              {labelOf(match)}
              {match.hint && <span className={styles.hint}> ({match.hint})</span>}
            </span>
          </li>
        ))}
      </ul>
      <p role="status" className={styles.hint}>
        {matches.length === 1 && !matches[0].item && !exactOwn
          ? "Not in the catalog. You can add it as your own ingredient."
          : ""}
      </p>
    </div>
  );
}
