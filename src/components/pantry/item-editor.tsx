import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { formatLook, parseLook } from "@/components/art/ingredient-families";
import { IngredientTagChips, PairingChips } from "@/components/tags/tag-chips";
import { catalogIngredientLabel, matchesCatalogName } from "@/lib/pantry/catalog-names";
import { useUnitSystem } from "@/components/units/measure";
import { fromStored, toStored, unitChoices, usualUnit, type MeasureUnit } from "@/lib/recipes/measures";
import { resolveIngredientTags } from "@/lib/tags/resolve";
import {
  categories,
  defaultUsage,
  isQuickKind,
  kindLabels,
  suggestedLeftoverDate,
  usageForKind,
  type PantryItem,
  type PantryKind,
  type PantryProps,
} from "./inventory";
import { LookPicker } from "./look-picker";
import { IngredientIcon, MealIcon } from "./pixel-art";
import styles from "./pantry.module.css";

type EditorProps = Omit<PantryProps, "items" | "temporary"> & {
  item: PantryItem | null;
  today: string | null;
  defaultKind?: PantryKind;
  /** Edit the item, or answer one question about it. */
  start?: "edit" | "eat" | "remove";
  onDismiss: (message?: string) => void;
};

export function ItemEditor({
  catalog,
  item,
  today,
  defaultKind = "regular",
  start = "edit",
  links = [],
  customLooks,
  onAdd,
  onEdit,
  onRemove,
  onLogMeal,
  onDismiss,
}: EditorProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const [custom, setCustom] = useState(item ? !item.ingredient_id : !catalog.length);
  const [typedName, setTypedName] = useState(item?.custom_name ?? "");
  const [look, setLook] = useState(() => parseLook(item?.custom_look));
  const [ingredientId, setIngredientId] = useState(item?.ingredient_id ?? "");
  const [search, setSearch] = useState("");
  const ingredient = catalog.find((entry) => entry.id === ingredientId);
  const ingredientTags =
    !custom && ingredient ? resolveIngredientTags(ingredient, links) : null;
  const catalogNames = new Map(catalog.map((entry) => [entry.id, entry.name]));
  const system = useUnitSystem();
  const saved = item && fromStored(item.quantity, item.unit, system, item.ingredient_id);
  const [unit, setUnit] = useState<MeasureUnit>(saved?.unit ?? "count");
  const offered = unitChoices(system, custom ? undefined : ingredient);
  // An item may already be kept in a unit that isn't offered for it.
  const choices = offered.some(([value]) => value === unit) ? offered : [...offered, [unit, unit] as const];
  const [kind, setKind] = useState<PantryKind>(item?.pantry_kind ?? defaultKind);
  const [usage, setUsage] = useState(item?.recipe_usage ?? defaultUsage(defaultKind));
  // null until the cook touches the date, so a cleared date stays cleared.
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const expires =
    chosenDate ??
    (item
      ? (item.expires_on ?? "")
      : kind === "leftover" && today
        ? suggestedLeftoverDate(today)
        : "");
  const confirming = start === "remove";
  const loggingMeal = start === "eat";
  const mealAttempt = useRef<{ quantity: number; id: string } | null>(null);
  const mealInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const originalName =
    item?.custom_name ??
    catalog.find((entry) => entry.id === item?.ingredient_id)?.name ??
    item?.ingredient_id;

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  useEffect(() => {
    if (loggingMeal) mealInput.current?.focus();
  }, [loggingMeal]);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const quantity = Number(form.get("quantity"));
    const category = form.get("category") as keyof typeof categories;
    if (loggingMeal && item && onLogMeal) {
      const eaten = Number(form.get("portion"));
      const portion = eaten === saved?.amount
        ? item.quantity
        : Math.round((eaten / saved!.amount) * item.quantity * 10_000) / 10_000;
      if (!Number.isFinite(portion) || portion <= 0 || portion > item.quantity) {
        return setError("Enter an amount from this pantry item.");
      }
      const attempt = mealAttempt.current?.quantity === portion
        ? mealAttempt.current
        : { quantity: portion, id: crypto.randomUUID() };
      mealAttempt.current = attempt;
      setBusy(true);
      setError("");
      try {
        await onLogMeal(item.id, portion, attempt.id);
        onDismiss(`Logged ${originalName} in your cooking log.`);
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : "Couldn’t log the meal. Try again.");
        setBusy(false);
      }
      return;
    }
    // An amount left alone keeps its exact value, not one rounded for showing.
    const stored =
      item && quantity === saved?.amount && unit === saved.unit && ingredientId === (item.ingredient_id ?? "")
        ? { quantity: item.quantity, unit: item.unit }
        : toStored(custom ? "" : ingredientId, quantity, unit);
    if (!confirming) {
      if (custom && !name) return setError("Enter an item name.");
      if (!custom && !ingredient) return setError("Choose an ingredient.");
      if (!Number.isFinite(quantity) || quantity <= 0) {
        return setError("Enter a quantity greater than zero.");
      }
      if (!stored) return setError("Enter a smaller quantity.");
    }
    setBusy(true);
    setError("");
    try {
      if (confirming && item) {
        await onRemove(item.id);
        onDismiss(`Removed ${originalName}.`);
        return;
      }
      const draft = {
        ...(custom
          ? {
              custom_name: name,
              ingredient_id: null,
              custom_category: category,
              ...(customLooks ? { custom_look: look && formatLook(look) } : {}),
            }
          : {
              custom_name: null,
              ingredient_id: ingredientId,
              custom_category: null,
              ...(customLooks ? { custom_look: null } : {}),
            }),
        ...stored!,
        expires_on: expires || null,
        pantry_kind: kind,
        recipe_usage: usage,
      };
      if (item) await onEdit(item.id, draft);
      else await onAdd(draft);
      onDismiss(`${item ? "Updated" : "Added"} ${custom ? name : ingredient?.name}.`);
    } catch {
      setError("Couldn’t update the pantry. Please try again.");
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="editor-title"
      className={styles.dialog}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onDismiss();
      }}
    >
      <form onSubmit={submit}>
        <h2 id="editor-title" className={styles.title}>
          {loggingMeal ? "Log this meal" : confirming ? "Remove item?" : item ? "Edit item" : "Add item"}
        </h2>
        <fieldset disabled={busy || confirming || loggingMeal} hidden={confirming || loggingMeal}>
          <label>
            Kind
            <select
              value={kind}
              onChange={(event) => {
                const next = event.target.value as PantryKind;
                setKind(next);
                setUsage(usageForKind(item, next));
              }}
            >
              {Object.entries(kindLabels).map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {catalog.length ? (
            <div className={styles.segment}>
              <button
                type="button"
                aria-pressed={!custom}
                onClick={() => {
                  setCustom(false);
                  setError("");
                }}
              >
                Catalog
              </button>
              <button
                type="button"
                aria-pressed={custom}
                onClick={() => {
                  setCustom(true);
                  setError("");
                }}
              >
                Custom
              </button>
            </div>
          ) : (
            <p className={styles.note}>Catalog unavailable. Enter a custom item.</p>
          )}
          <label hidden={custom}>
            Search ingredients
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              disabled={custom}
            />
          </label>
          <div className={styles.picker}>
            {custom && isQuickKind(kind) ? (
              <MealIcon kind={kind} name={typedName} look={look && formatLook(look)} />
            ) : (
              <IngredientIcon
                id={custom ? undefined : ingredient?.icon_key}
                name={custom ? typedName : ingredient?.name}
                look={custom && look ? formatLook(look) : null}
              />
            )}
            <label hidden={!custom}>
              Item name
              <input
                name="name"
                required
                disabled={!custom}
                maxLength={100}
                defaultValue={item?.custom_name ?? ""}
                onChange={(event) => setTypedName(event.target.value)}
                autoComplete="off"
              />
            </label>
            <label hidden={custom}>
              Ingredient
              <select
                required
                disabled={custom}
                value={ingredientId}
                onChange={(event) => {
                  const id = event.target.value;
                  setIngredientId(id);
                  setUnit(usualUnit(system, catalog.find((entry) => entry.id === id)?.default_unit ?? "count"));
                }}
              >
                <option value="" disabled>
                  Choose ingredient
                </option>
                {Object.entries(categories).map(([key, label]) => (
                  <optgroup label={label} key={key}>
                    {catalog
                      .filter(
                        (entry) =>
                          entry.category === key &&
                          (entry.id === ingredientId || matchesCatalogName(entry, search)),
                      )
                      .map((entry) => (
                        <option value={entry.id} key={entry.id}>
                          {catalogIngredientLabel(entry)}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
          </div>
          {custom && customLooks ? (
            <LookPicker look={look} name={typedName} onChange={setLook} />
          ) : null}
          {ingredientTags ? (
            <div className="grid gap-2">
              <IngredientTagChips tags={ingredientTags} />
              <PairingChips
                pairs={ingredientTags.pairs}
                swaps={ingredientTags.swaps}
                names={catalogNames}
              />
            </div>
          ) : null}
          <label hidden={!custom}>
            Category
            <select name="category" defaultValue={item?.custom_category ?? "other"}>
              {Object.entries(categories).map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <div className={styles.row}>
            <label>
              Quantity
              <input
                name="quantity"
                type="number"
                inputMode="decimal"
                min="0.0001"
                step="0.0001"
                max="9999999999.9999"
                defaultValue={saved?.amount ?? 1}
                required
              />
            </label>
            <label>
              Unit
              <select
                value={unit}
                onChange={(event) => setUnit(event.target.value as MeasureUnit)}
              >
                {choices.map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Expiration date (optional)
            <input
              type="date"
              max="9999-12-31"
              value={expires}
              onChange={(event) => setChosenDate(event.target.value)}
            />
          </label>
          {isQuickKind(kind) && (
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={usage !== "excluded"}
                onChange={(event) => setUsage(event.target.checked ? "addon_only" : "excluded")}
                aria-describedby="usage-note"
              />
              Can also be used in recipes
            </label>
          )}
          <p id="usage-note" className={styles.note}>
            {usage === "ingredient"
              ? "Counts toward recipes like any ingredient."
              : usage === "addon_only"
                ? "Only a recipe that calls for this exact item can use it."
                : "Stays out of recipe matching."}
            {custom && usage !== "excluded" &&
              " A custom item has no catalog match, so no recipe can call for it yet."}
          </p>
        </fieldset>
        {loggingMeal && item && (
          <label>
            Amount eaten ({saved?.unit})
            <input
              ref={mealInput}
              name="portion"
              type="number"
              inputMode="decimal"
              min="0.0001"
              max={saved?.amount}
              step="0.0001"
              defaultValue={item.unit === "count" ? Math.min(item.quantity, 1) : saved?.amount}
              disabled={busy}
              required
            />
          </label>
        )}
        {confirming && (
          <p role="alert">
            Remove <strong>{originalName}</strong> from your pantry?
          </p>
        )}
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
        <div className={styles.row}>
          <button
            ref={backButton}
            type="button"
            className={styles.button}
            disabled={busy}
            onClick={() => onDismiss()}
          >
            {confirming || loggingMeal ? "Go back" : "Cancel"}
          </button>
          <button
            type="submit"
            className={styles.button}
            disabled={busy}
            data-tone={confirming ? "danger" : "primary"}
          >
            {busy ? "Working…" : loggingMeal ? "Log meal" : confirming ? "Remove" : item ? "Save changes" : "Add item"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
