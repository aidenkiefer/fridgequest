import { IngredientIcon, MealIcon } from "./pixel-art";
import { isQuickKind, shelfText, type PantryEntry } from "./inventory";
import styles from "./pantry.module.css";

const dueTag = ({ shelf, days }: PantryEntry) =>
  shelf === "expired" ? "Expired" : shelf === "today" ? "Today" : shelf === "soon" || shelf === "week" ? `${days}d` : null;

/** The sprite in a frame whose color says how long the food has left. */
export function FoodTile({ entry, size = 48, tag = true, className = "" }: {
  entry: PantryEntry;
  size?: number;
  tag?: boolean;
  className?: string;
}) {
  const { item, name, ingredient, shelf } = entry;
  const due = tag && dueTag(entry);
  return (
    <span className={`${styles.tile} ${className}`} data-shelf={shelf ?? undefined}>
      {!item.ingredient_id && isQuickKind(item.pantry_kind) ? (
        <MealIcon kind={item.pantry_kind} name={name} look={item.custom_look} size={size} />
      ) : (
        <IngredientIcon id={ingredient?.icon_key} name={name} look={item.custom_look} size={size} />
      )}
      {due && <span className={styles.due}>{due}</span>}
    </span>
  );
}

export function PantryTile({ entry, onOpen }: { entry: PantryEntry; onOpen: () => void }) {
  const { item, name, shelf, days } = entry;
  return (
    <button
      type="button"
      className={styles.slot}
      aria-haspopup="dialog"
      aria-label={shelf && shelf !== "undated" ? `${name}, ${shelfText(days).toLowerCase()}` : name}
      onClick={onOpen}
      data-item={item.id}
    >
      <FoodTile entry={entry} />
      <strong lang="en">{name}</strong>
    </button>
  );
}
