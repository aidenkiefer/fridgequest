import { useEffect, useRef, useState, type SubmitEvent } from "react";
import Image from "next/image";
import { formatLook, parseLook } from "@/components/art/ingredient-families";
import { IngredientTagChips, PairingChips } from "@/components/tags/tag-chips";
import { catalogIngredientLabel, matchesCatalogName } from "@/lib/pantry/catalog-names";
import { resolveIngredientTags } from "@/lib/tags/resolve";
import {
  categories,
  defaultUsage,
  isQuickKind,
  kindLabels,
  quickArt,
  suggestedLeftoverDate,
  units,
  usageForKind,
  type PantryItem,
  type PantryKind,
  type PantryProps,
} from "./inventory";
import { LookPicker } from "./look-picker";
import { IngredientIcon } from "./pixel-art";
import styles from "./pantry.module.css";

type EditorProps = Omit<PantryProps, "items" | "temporary"> & {
  item: PantryItem | null;
  today: string | null;
  defaultKind?: PantryKind;
  onDismiss: (message?: string) => void;
};

export function ItemEditor({
  catalog,
  item,
  today,
  defaultKind = "regular",
  links = [],
  customLooks,
  onAdd,
  onEdit,
  onRemove,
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
  const [unit, setUnit] = useState(item?.unit ?? "count");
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
  const art = custom && !look ? quickArt(kind) : null;
  const [confirming, setConfirming] = useState(false);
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

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const quantity = Number(form.get("quantity"));
    const category = form.get("category") as keyof typeof categories;
    if (!confirming) {
      if (custom && !name) return setError("Enter an item name.");
      if (!custom && !ingredient) return setError("Choose an ingredient.");
      if (!Number.isFinite(quantity) || quantity <= 0) {
        return setError("Enter a quantity greater than zero.");
      }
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
        quantity,
        unit,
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

  function toggleConfirmation(next: boolean) {
    setError("");
    setConfirming(next);
    backButton.current?.focus();
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="editor-title"
      className={styles.dialog}
      onCancel={(event) => {
        event.preventDefault();
        if (busy) return;
        if (confirming) toggleConfirmation(false);
        else onDismiss();
      }}
    >
      <form onSubmit={submit}>
        <h2 id="editor-title" className={styles.title}>
          {confirming ? "Remove item?" : item ? "Edit item" : "Add item"}
        </h2>
        <fieldset disabled={busy || confirming} hidden={confirming}>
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
            {art ? (
              <Image
                src={art}
                alt=""
                width={48}
                height={48}
                unoptimized
                className={styles.art}
              />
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
                  setUnit(catalog.find((entry) => entry.id === id)?.default_unit ?? "count");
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
                defaultValue={item?.quantity ?? 1}
                required
              />
            </label>
            <label>
              Unit
              <select
                value={unit}
                onChange={(event) => setUnit(event.target.value as keyof typeof units)}
              >
                {Object.entries(units).map(([value, label]) => (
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
            onClick={() => (confirming ? toggleConfirmation(false) : onDismiss())}
          >
            {confirming ? "Go back" : "Cancel"}
          </button>
          <button
            type="submit"
            className={styles.button}
            disabled={busy}
            data-tone={confirming ? "danger" : "primary"}
          >
            {busy ? "Working…" : confirming ? "Remove" : item ? "Save changes" : "Add item"}
          </button>
        </div>
        {item && !confirming && (
          <button
            type="button"
            disabled={busy}
            className={styles.remove}
            onClick={() => toggleConfirmation(true)}
          >
            Remove item
          </button>
        )}
      </form>
    </dialog>
  );
}
