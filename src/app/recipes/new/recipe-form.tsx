"use client";

import { useRef, useState, useTransition } from "react";
import { IngredientTagChips } from "@/components/tags/tag-chips";
import { measureGroups, parseAmount, toStored, type MeasureUnit } from "@/lib/recipes/measures";
import { resolveIngredientTags } from "@/lib/tags/resolve";
import { saveRecipe } from "./actions";
import { IngredientPicker } from "./ingredient-picker";
import { maxRows, timerMinutes, type CatalogItem, type PersonalRecipe } from "./recipe";
import styles from "./recipe.module.css";

const unitNames = { count: "pieces", g: "grams", ml: "milliliters" } as const;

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
  inputRef: (element: HTMLInputElement | null) => void;
}) {
  const [chosen, setChosen] = useState(() =>
    catalog.find(({ id }) => id === initial?.ingredient_id),
  );
  const [amount, setAmount] = useState(initial ? String(initial.quantity) : "");
  const [unit, setUnit] = useState<MeasureUnit>(initial?.unit ?? "count");
  const tags = chosen ? resolveIngredientTags(chosen) : null;
  const typed = parseAmount(amount);
  const stored = chosen && typed ? toStored(chosen.id, typed, unit) : null;
  return (
    <div className={styles.measure}>
      <IngredientPicker
        catalog={catalog}
        label={`Ingredient ${index + 1}`}
        chosen={chosen}
        inputRef={inputRef}
        onChoose={(item) => {
          setChosen(item);
          if (item) setUnit(item.default_unit);
        }}
      />
      <label>
        Amount
        <input
          type="text"
          name="quantity"
          required
          autoComplete="off"
          placeholder="1 1/2"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
      </label>
      <label>
        Unit
        <select
          name="unit"
          value={unit}
          onChange={(event) => setUnit(event.target.value as MeasureUnit)}
        >
          {Object.entries(measureGroups).map(([group, units]) => (
            <optgroup key={group} label={group}>
              {units.map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      {chosen && (
        <div className={styles.notes}>
          {tags && <IngredientTagChips tags={tags} compact />}
          {stored && stored.unit !== unit && (
            <p className={styles.hint}>
              Saves as {stored.quantity} {stored.unit}.
            </p>
          )}
          {stored && stored.unit !== chosen.default_unit && (
            <p className={styles.hint}>
              {chosen.name} is usually kept in {unitNames[chosen.default_unit]}. This only matches
              pantry items kept in {unitNames[stored.unit]}.
            </p>
          )}
        </div>
      )}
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
                Timer in minutes (optional)
                <input
                  type="number"
                  inputMode="decimal"
                  min="0.017"
                  step="any"
                  max="9999999"
                  name="minutes"
                  defaultValue={timerMinutes(value?.timer_seconds)}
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
