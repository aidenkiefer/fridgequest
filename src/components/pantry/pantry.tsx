import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { KitchenDialog, KitchenOptions, quietAction } from "@/components/kitchen-dialog";
import type { Chef } from "@/lib/profile/chef";
import { seasonFor } from "@/lib/pantry/season";
import {
  categories,
  freshnessLabels,
  isQuickKind,
  kindViews,
  localDate,
  visibleItems,
  type PantryItem,
  type PantryKind,
  type PantryProps,
} from "./inventory";
import { IngredientTagChips } from "@/components/tags/tag-chips";
import { resolveIngredientTags } from "@/lib/tags/resolve";
import { ChefNudge } from "./chef-nudge";
import { ItemEditor } from "./item-editor";
import { PixelImage } from "@/components/art/pixel-image";
import { EmptyShelf, IngredientIcon, MealIcon } from "./pixel-art";
import { SeasonMark } from "./season-mark";
import styles from "./pantry.module.css";

function watchDate(refresh: () => void) {
  const clock = window.setInterval(refresh, 60_000);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.clearInterval(clock);
    document.removeEventListener("visibilitychange", refresh);
  };
}

const displayDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const statusArt = { fresh: "fresh", soon: "use-soon", today: "expiring" } as const;

function Freshness({ status }: { status: keyof typeof freshnessLabels }) {
  return (
    <span className={styles.badge} data-state={status}>
      {status === "expired" || status === "undated" ? (
        <svg width="14" height="14" viewBox="0 0 7 7" fill="currentColor" aria-hidden>
          <path d={status === "undated" ? "M1 3h5v1H1z" : "M2 0h3v3H4v1H3V3H2zm1 5h1v2H3z"} />
        </svg>
      ) : (
        <PixelImage src={`/art/status/${statusArt[status]}.png`} width={16} />
      )}
      {freshnessLabels[status]}
    </span>
  );
}

export function Pantry({
  items,
  temporary,
  chef,
  ...actions
}: PantryProps & { chef?: Chef }) {
  const today = useSyncExternalStore(watchDate, localDate, () => null);
  const season = useSyncExternalStore(
    watchDate,
    () => seasonFor(),
    () => "winter" as const,
  );
  const [sort, setSort] = useState("expiry");
  const [filter, setFilter] = useState("");
  const [view, setView] = useState<PantryKind | "">("");
  const [editing, setEditing] = useState<PantryItem | "new" | null>(null);
  const [message, setMessage] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const visible = visibleItems(
    { items, catalog: actions.catalog, links: actions.links },
    today,
    filter,
    sort,
    view,
  );

  function open(item: PantryItem | "new") {
    opener.current = document.activeElement as HTMLElement | null;
    setMessage("");
    setEditing(item);
  }

  const add = (
    <button
      ref={addButton}
      className={`${styles.button} pixel-frame`}
      data-tone="primary"
      onClick={() => open("new")}
    >
      <span aria-hidden>＋</span> Add item
    </button>
  );

  return (
    <section
      className={styles.pantry}
      data-season={season}
      aria-labelledby="pantry-heading"
      suppressHydrationWarning
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className={styles.title} id="pantry-heading">
          <SeasonMark season={season} />
          My pantry
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          {items.length > 0 && add}
          {!temporary && <KitchenOptions label="Pantry options">
            <Link href="/pantry/setup" className={quietAction}>Stock staples</Link>
            <Link href="/grocery" className={quietAction}>Grocery list</Link>
          </KitchenOptions>}
        </div>
      </div>
      {chef ? <ChefNudge chef={chef} items={items} catalog={actions.catalog} /> : null}
      {temporary && (
        <p className={styles.note}>
          <strong>Temporary pantry.</strong> Items aren’t saved and may disappear when you leave
          or refresh.
        </p>
      )}
      {!items.length ? (
        <div className={`${styles.empty} pixel-frame`}>
          <EmptyShelf />
          <h2 className="text-xl font-extrabold">Your shelves are empty</h2>
          {add}
        </div>
      ) : (
        <>
          <div className={styles.views} role="group" aria-label="Pantry groups">
            {[["", "All"], ...Object.entries(kindViews)].map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={view === key}
                onClick={() => setView(key as PantryKind | "")}
              >
                {label}
              </button>
            ))}
          </div>
          <KitchenDialog title="Pantry filters" buttonText={filter || sort !== "expiry" ? "Filters · Active" : "Filters"}>
            <div className={styles.row}>
              <label>
                Sort by
                <select value={sort} onChange={(event) => setSort(event.target.value)}>
                  <option value="expiry">Expiration</option>
                  <option value="category">Category</option>
                  <option value="used">Most used</option>
                </select>
              </label>
              <label>
                Filter
                <select value={filter} onChange={(event) => setFilter(event.target.value)}>
                  <option value="">All items</option>
                  <optgroup label="Category">
                    {Object.entries(categories).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Freshness">
                    {Object.entries(freshnessLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
            </div>
            {(filter || sort !== "expiry") && <button type="button" className={quietAction}
              onClick={() => { setFilter(""); setSort("expiry"); }}>Reset filters and sort</button>}
          </KitchenDialog>
          <p className={styles.note} aria-live="polite">
            {(filter || view) && `${visible.length} of `}
            {items.length} {items.length === 1 ? "item" : "items"}
          </p>
          {visible.length ? (
            <ul className={styles.grid}>
              {visible.map(({ item, name, icon, status, ingredient, links }) => {
                const tags = ingredient
                  ? resolveIngredientTags(ingredient, links)
                  : null;
                return (
                <li key={item.id}>
                  <button className={styles.slot} onClick={() => open(item)}>
                    {!item.ingredient_id && isQuickKind(item.pantry_kind) ? (
                      <MealIcon
                        kind={item.pantry_kind}
                        name={name ?? ""}
                        look={item.custom_look}
                      />
                    ) : (
                      <IngredientIcon
                        id={icon}
                        name={name ?? undefined}
                        look={item.custom_look}
                      />
                    )}
                    <strong>
                      <span className="sr-only">Edit </span>
                      {name}
                    </strong>
                    <span>
                      {item.quantity} {item.unit}
                    </span>
                    {tags ? <IngredientTagChips tags={tags} compact /> : null}
                    {status && <Freshness status={status} />}
                    {item.expires_on && (
                      <time dateTime={item.expires_on}>
                        {displayDate.format(new Date(item.expires_on))}
                      </time>
                    )}
                  </button>
                </li>
                );
              })}
            </ul>
          ) : (
            <div className={styles.empty}>
              <p>No items match this filter.</p>
              <button
                className={styles.button}
                onClick={() => {
                  setFilter("");
                  setView("");
                }}
              >
                Show all items
              </button>
            </div>
          )}
        </>
      )}
      <p role="status" className="sr-only">
        {message}
      </p>
      {editing && (
        <ItemEditor
          {...actions}
          item={editing === "new" ? null : editing}
          today={today}
          defaultKind={view || "regular"}
          onDismiss={(result) => {
            setEditing(null);
            if (result) {
              setMessage(result);
              setFilter("");
              setView("");
            }
            requestAnimationFrame(() => {
              if (document.activeElement !== document.body) return;
              // Back to the slot that was opened; Add item if it is gone.
              const last = opener.current;
              (last?.isConnected ? last : addButton.current)?.focus();
            });
          }}
        />
      )}
    </section>
  );
}
