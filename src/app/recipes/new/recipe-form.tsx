"use client";

import { useRef, useState, useTransition } from "react";
import { IngredientTagChips } from "@/components/tags/tag-chips";
import { catalogIngredientLabel } from "@/lib/pantry/catalog-names";
import { resolveIngredientTags } from "@/lib/tags/resolve";
import { saveRecipe } from "./actions";
import { maxRows, type CatalogItem, type PersonalRecipe } from "./recipe";
import styles from "./recipe.module.css";

type Props = {
  owner: string;
  catalog: CatalogItem[];
  recipe: PersonalRecipe | null;
  /** The recipe a new version starts from, so its credit carries over. */
  from?: string;
};

function useRows<T>(initial?: T[]) {
  const [rows, setRows] = useState<{ key: number; value: T | null }[]>(() =>
    initial?.length ? initial.map((value, key) => ({ key, value })) : [{ key: 0, value: null }],
  );
  const next = useRef(rows.length);
  const focus = useRef<number | null>(null);
  function add() {
    focus.current = next.current++;
    setRows([...rows, { key: focus.current, value: null }]);
  }
  function remove(index: number) {
    focus.current = (rows[index + 1] ?? rows[index - 1]).key;
    setRows(rows.filter((_, i) => i !== index));
  }
  function moveUp(index: number) {
    const reordered = [...rows];
    [reordered[index - 1], reordered[index]] = [rows[index], rows[index - 1]];
    focus.current = rows[index].key;
    setRows(reordered);
  }
  function focusRow(key: number, element: HTMLElement | null) {
    if (element && focus.current === key) {
      element.focus();
      focus.current = null;
    }
  }
  return { rows, add, remove, moveUp, focusRow };
}

function IngredientFields({
  catalog,
  initial,
  index,
  inputRef,
}: {
  catalog: CatalogItem[];
  initial: PersonalRecipe["recipe_ingredients"][number] | null;
  index: number;
  inputRef: (element: HTMLSelectElement | null) => void;
}) {
  const unit = useRef<HTMLSelectElement>(null);
  const [selected, setSelected] = useState(initial?.ingredient_id ?? "");
  const chosen = catalog.find(({ id }) => id === selected);
  const tags = chosen ? resolveIngredientTags(chosen) : null;
  return (
    <div className={styles.measure}>
      <label>
        Ingredient {index + 1}
        <select
          ref={inputRef}
          name="ingredient"
          required
          defaultValue={initial?.ingredient_id ?? ""}
          onChange={(event) => {
            const item = catalog.find(({ id }) => id === event.target.value);
            setSelected(event.target.value);
            if (unit.current && item) unit.current.value = item.default_unit;
          }}
        >
          <option value="" disabled>
            Choose an ingredient
          </option>
          {catalog.map(({ id, name }) => (
            <option key={id} value={id}>
              {catalogIngredientLabel({ id, name })}
            </option>
          ))}
        </select>
      </label>
      {tags ? <IngredientTagChips tags={tags} compact /> : null}
      <label>
        Amount
        <input
          type="number"
          inputMode="decimal"
          min="0.0001"
          max="9999999999.9999"
          step="0.0001"
          name="quantity"
          required
          defaultValue={initial?.quantity}
        />
      </label>
      <label>
        Unit
        <select ref={unit} name="unit" defaultValue={initial?.unit ?? "count"}>
          <option value="count">Count</option>
          <option value="g">Grams (g)</option>
          <option value="ml">Milliliters (ml)</option>
        </select>
      </label>
    </div>
  );
}

export function RecipeForm({ owner, catalog, recipe, from }: Props) {
  const ingredients = useRows(recipe?.recipe_ingredients);
  const steps = useRows(recipe?.recipe_steps);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <form
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        // Keep the uncontrolled fields intact if the server rejects this draft.
        const form = new FormData(event.currentTarget);
        setError("");
        startTransition(async () => {
          setError(await saveRecipe(owner, recipe?.id ?? null, form, from));
        });
      }}
    >
      <fieldset className={styles.editor} disabled={pending}>
        <label className={styles.card}>
          Recipe name
          <input required name="title" defaultValue={recipe?.title} />
        </label>
        <section className={styles.card}>
          <h2>Ingredients</h2>
          {ingredients.rows.map(({ key, value }, index) => (
            <fieldset className={styles.row} key={key}>
              <legend className="sr-only">Ingredient {index + 1}</legend>
              <IngredientFields
                catalog={catalog}
                initial={value}
                index={index}
                inputRef={(element) => ingredients.focusRow(key, element)}
              />
              {ingredients.rows.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove ingredient ${index + 1}`}
                  onClick={() => ingredients.remove(index)}
                >
                  Remove
                </button>
              )}
            </fieldset>
          ))}
          <button
            className={styles.add}
            type="button"
            onClick={ingredients.add}
            disabled={ingredients.rows.length >= maxRows}
          >
            + Add ingredient
          </button>
        </section>
        <section className={styles.card}>
          <h2>Cooking steps</h2>
          {steps.rows.map(({ key, value }, index) => (
            <fieldset className={styles.row} key={key}>
              <legend className="sr-only">Step {index + 1}</legend>
              <label>
                Step {index + 1}
                <textarea
                  ref={(element) => steps.focusRow(key, element)}
                  name="instruction"
                  rows={2}
                  required
                  defaultValue={value?.instruction}
                />
              </label>
              <label className={styles.timer}>
                Timer in seconds (optional)
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="2147483647"
                  name="timer"
                  defaultValue={value?.timer_seconds ?? ""}
                />
              </label>
              {index > 0 && (
                <button
                  type="button"
                  aria-label={`Move step ${index + 1} up`}
                  onClick={() => steps.moveUp(index)}
                >
                  Move up
                </button>
              )}
              {steps.rows.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove step ${index + 1}`}
                  onClick={() => steps.remove(index)}
                >
                  Remove
                </button>
              )}
            </fieldset>
          ))}
          <button
            className={styles.add}
            type="button"
            onClick={steps.add}
            disabled={steps.rows.length >= maxRows}
          >
            + Add step
          </button>
        </section>
        {error && (
          <p className={styles.card} role="alert">
            {error}
          </p>
        )}
        <button className={`${styles.primary} pixel-frame`} type="submit">
          {pending ? "Saving…" : recipe?.id ? "Save changes" : from ? "Save my version" : "Save recipe"}
        </button>
      </fieldset>
    </form>
  );
}
