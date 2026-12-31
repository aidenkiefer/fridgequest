import Link from "next/link";
import { useEffect, useRef } from "react";
import { IngredientTagChips, PairingChips } from "@/components/tags/tag-chips";
import { Measure } from "@/components/units/measure";
import { categories, isQuickKind, kindLabels, shelfText, type PantryEntry } from "./inventory";
import { FoodTile } from "./pantry-tile";
import styles from "./pantry.module.css";

const displayDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const usageLabels = { ingredient: "Yes", addon_only: "Only when a recipe names it", excluded: "No" };

/** Everything the grid leaves out about one item, and what a cook can do with it. */
export function ItemDetails({ entry, names, canLog, onChoose, onClose }: {
  entry: PantryEntry;
  names: ReadonlyMap<string, string>;
  canLog: boolean;
  onChoose: (start: "edit" | "eat" | "remove") => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { item, name, category, ingredient, tags, shelf, days } = entry;

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="details-title"
      className={styles.dialog}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className={styles.details}>
        <div className="flex items-center gap-4">
          <FoodTile entry={entry} size={64} tag={false} className={`${styles.big} shrink-0`} />
          <div className="grid min-w-0 flex-1 justify-items-start gap-1.5">
            <h2 id="details-title" className={styles.title}>{name}</h2>
            {shelf && <span className={styles.badge} data-state={shelf}>{shelfText(days)}</span>}
            {item.expires_on && (
              <time dateTime={item.expires_on} className={styles.note}>
                {displayDate.format(new Date(item.expires_on))}
              </time>
            )}
          </div>
        </div>
        <dl className={styles.facts}>
          <dt>Amount</dt>
          <dd>
            {item.unit === "count" ? item.quantity : (
              <Measure quantity={item.quantity} unit={item.unit} ingredientId={item.ingredient_id} />
            )}
          </dd>
          <dt>Type</dt>
          <dd>{kindLabels[item.pantry_kind]}</dd>
          <dt>Category</dt>
          <dd>{categories[category]}</dd>
          <dt>Used</dt>
          <dd>{item.use_count === 1 ? "Once" : item.use_count ? `${item.use_count} times` : "Not yet"}</dd>
          <dt>In recipes</dt>
          <dd>{usageLabels[item.recipe_usage]}</dd>
        </dl>
        {tags && (
          <div className="grid gap-2">
            <IngredientTagChips tags={tags} />
            {tags.pairs.length > 0 && (
              <div className="grid gap-1">
                <h3 className={styles.note}>Goes well with</h3>
                <PairingChips pairs={tags.pairs} swaps={[]} names={names} />
              </div>
            )}
            {tags.swaps.length > 0 && (
              <div className="grid gap-1">
                <h3 className={styles.note}>Can swap for</h3>
                <PairingChips pairs={[]} swaps={tags.swaps} names={names} />
              </div>
            )}
          </div>
        )}
        <div className={styles.row}>
          <button type="button" className={styles.button} onClick={onClose}>Close</button>
          <button type="button" className={styles.button} data-tone="primary" onClick={() => onChoose("edit")}>
            Edit item
          </button>
        </div>
        {canLog && isQuickKind(item.pantry_kind) && shelf !== "expired" && (
          <button type="button" className={styles.button} onClick={() => onChoose("eat")}>Log as eaten</button>
        )}
        {ingredient && item.recipe_usage !== "excluded" && (
          <Link href={`/recipes?q=${encodeURIComponent(name)}`} className={styles.button}>Find recipes</Link>
        )}
        <button type="button" className={`${styles.remove} justify-self-center`} onClick={() => onChoose("remove")}>
          Remove item
        </button>
      </div>
    </dialog>
  );
}
