import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import { PixelImage } from "@/components/art/pixel-image";
import skin from "@/components/art/pixel-button.module.css";
import { KitchenDialog, KitchenOptions, quietAction } from "@/components/kitchen-dialog";
import type { Chef } from "@/lib/profile/chef";
import { seasonFor } from "@/lib/pantry/season";
import { kitchenTagIds, kitchenTagLabel } from "@/lib/tags/types";
import {
  categories,
  emptyView,
  kindLabels,
  localDate,
  pantryEntries,
  shelfLabels,
  sortLabels,
  viewPantry,
  type PantryItem,
  type PantryProps,
  type PantryView,
  type Shelf,
} from "./inventory";
import { ChefNudge } from "./chef-nudge";
import { ItemDetails } from "./item-details";
import { ItemEditor } from "./item-editor";
import { PantryTile } from "./pantry-tile";
import { EmptyShelf } from "./pixel-art";
import styles from "./pantry.module.css";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });

function watchDate(refresh: () => void) {
  const clock = window.setInterval(refresh, 60_000);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.clearInterval(clock);
    document.removeEventListener("visibilitychange", refresh);
  };
}

type Panel =
  | { show: "details"; id: string }
  | { show: "editor"; item: PantryItem | null; start?: "edit" | "eat" | "remove" };

const keysOf = <T extends string>(labels: Record<T, string>) => Object.keys(labels) as T[];
const toggled = <T,>(list: readonly T[], value: T) =>
  list.includes(value) ? list.filter((one) => one !== value) : [...list, value];

function FilterGroup<T extends string>({ title, options, labels, chosen, onToggle }: {
  title: string;
  options: readonly T[];
  labels: Record<T, string>;
  chosen: readonly T[];
  onToggle: (value: T) => void;
}) {
  if (!options.length) return null;
  return (
    <fieldset>
      <legend className="mb-1 font-bold">{title}</legend>
      <div className={styles.views}>
        {options.map((value) => (
          <button key={value} type="button" aria-pressed={chosen.includes(value)} onClick={() => onToggle(value)}>
            {labels[value]}
          </button>
        ))}
      </div>
    </fieldset>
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
  const [view, setView] = useState<PantryView>(emptyView);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [message, setMessage] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const entries = pantryEntries({ items, catalog: actions.catalog, links: actions.links }, today);
  const visible = viewPantry(entries, view);
  // Counts answer "how many would this show", so they ignore the shelf choice itself.
  const countable = viewPantry(entries, { ...view, shelves: [] });
  const shelfCount = (shelf: Shelf) => countable.filter((entry) => entry.shelf === shelf).length;
  const shelves = keysOf(shelfLabels).filter((shelf) => shelfCount(shelf) || view.shelves.includes(shelf));
  const filterCount = view.kinds.length + view.categories.length + view.tags.length;
  const narrowed = filterCount > 0 || view.shelves.length > 0 || view.query.trim() !== "";
  const showAll = () => setView({ ...emptyView, sort: view.sort });
  const groups = view.sort === "category"
    ? keysOf(categories).map((key) => ({ title: categories[key], food: visible.filter((entry) => entry.category === key) }))
    : [{ title: null, food: visible }];
  const detailed = panel?.show === "details" ? entries.find(({ item }) => item.id === panel.id) : undefined;

  function open(next: Panel) {
    opener.current = document.activeElement as HTMLElement | null;
    setMessage("");
    setPanel(next);
  }

  function close() {
    setPanel(null);
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body) return;
      // Back to the tile that was opened; Add item if it is gone.
      const last = opener.current;
      (last?.isConnected ? last : addButton.current)?.focus();
    });
  }

  const add = (
    <button
      ref={addButton}
      className={`${styles.button} pixel-frame`}
      data-tone="primary"
      onClick={() => open({ show: "editor", item: null })}
    >
      <span aria-hidden>+</span> Add
      {/* In the heading row on a phone, the title needs the space. */}
      <span className={items.length ? "sr-only sm:not-sr-only" : ""}> item</span>
    </button>
  );

  return (
    <section
      className={styles.pantry}
      data-season={season}
      aria-labelledby="pantry-heading"
      suppressHydrationWarning
    >
      <div className={styles.heading}>
        <h1 className={pixel.className} id="pantry-heading">
          <PixelImage src="/art/brand/mark-fridge.png" width={64} className={styles.mark} />
          My pantry
        </h1>
        <div className="-mr-2 flex shrink-0 items-center">
          {items.length > 0 && add}
          {!temporary && <KitchenOptions label="Pantry options" iconOnly>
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
          <div className={styles.tools}>
            <input
              type="search"
              aria-label="Search your pantry"
              placeholder="Search your pantry"
              autoComplete="off"
              enterKeyHint="search"
              value={view.query}
              onChange={(event) => setView({ ...view, query: event.target.value })}
            />
            {today && (
              <div className="recipe-filters" role="group" aria-label="Filter by time left">
                {shelves.map((shelf) => (
                  <button
                    key={shelf}
                    type="button"
                    className={styles.chip}
                    aria-pressed={view.shelves.includes(shelf)}
                    onClick={() => setView({ ...view, shelves: toggled(view.shelves, shelf) })}
                  >
                    <span className={styles.key} data-shelf={shelf} aria-hidden="true" />
                    {shelfLabels[shelf]} <span className="text-muted">{shelfCount(shelf)}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Sort by"
                className="min-w-0 max-w-44 flex-1 basis-32"
                value={view.sort}
                onChange={(event) => setView({ ...view, sort: event.target.value as PantryView["sort"] })}
              >
                {keysOf(sortLabels).map((key) => <option key={key} value={key}>{sortLabels[key]}</option>)}
              </select>
              <KitchenDialog title="Pantry filters" buttonClass={`${skin.button} font-extrabold`}
                buttonText={<><PixelImage src="/art/ui-kit/actions/filter.png" width={32} />{filterCount ? `Filters · ${filterCount}` : "Filters"}</>}>
                <FilterGroup title="Type" labels={kindLabels} chosen={view.kinds}
                  options={keysOf(kindLabels).filter((kind) => items.some((item) => item.pantry_kind === kind))}
                  onToggle={(kind) => setView({ ...view, kinds: toggled(view.kinds, kind) })} />
                <FilterGroup title="Category" labels={categories} chosen={view.categories}
                  options={keysOf(categories).filter((key) => entries.some(({ category }) => category === key))}
                  onToggle={(key) => setView({ ...view, categories: toggled(view.categories, key) })} />
                <FilterGroup title="Tags" labels={kitchenTagLabel} chosen={view.tags}
                  options={kitchenTagIds.filter((tag) => entries.some(({ tags }) => tags?.tags.includes(tag)))}
                  onToggle={(tag) => setView({ ...view, tags: toggled(view.tags, tag) })} />
                <p className={styles.note} role="status">Showing {visible.length} of {items.length}</p>
                {filterCount > 0 && (
                  <button type="button" className={quietAction}
                    onClick={() => setView({ ...view, kinds: [], categories: [], tags: [] })}>
                    Clear filters
                  </button>
                )}
              </KitchenDialog>
              <p className="sr-only" aria-live="polite">
                {narrowed && `${visible.length} of `}
                {items.length} {items.length === 1 ? "item" : "items"}
              </p>
            </div>
          </div>
          {visible.length ? (
            <div className={styles.grid}>
              {groups.filter(({ food }) => food.length).map(({ title, food }) => (
                <div key={title ?? "all"}>
                  {title && <h2>{title}</h2>}
                  <ul className={styles.tiles} aria-label={title ?? "Pantry items"}>
                    {food.map((entry) => (
                      <li key={entry.item.id}>
                        <PantryTile entry={entry} onOpen={() => open({ show: "details", id: entry.item.id })} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <p>Nothing in your pantry matches.</p>
              <button type="button" className={styles.button} onClick={showAll}>Show all items</button>
            </div>
          )}
        </>
      )}
      <p role="status" className="sr-only">
        {message}
      </p>
      {detailed && (
        <ItemDetails
          entry={detailed}
          names={new Map(actions.catalog.map(({ id, name }) => [id, name]))}
          canLog={Boolean(actions.onLogMeal)}
          onChoose={(start) => setPanel({ show: "editor", item: detailed.item, start })}
          onClose={close}
        />
      )}
      {panel?.show === "editor" && (
        <ItemEditor
          {...actions}
          item={panel.item}
          start={panel.start}
          today={today}
          defaultKind={view.kinds.length === 1 ? view.kinds[0] : "regular"}
          onDismiss={(result) => {
            // Backing out of a change returns to the item it was about.
            if (!result && panel.item) return setPanel({ show: "details", id: panel.item.id });
            if (result) setMessage(result);
            // A new item must not land behind a filter.
            if (result && !panel.item) showAll();
            close();
          }}
        />
      )}
    </section>
  );
}
