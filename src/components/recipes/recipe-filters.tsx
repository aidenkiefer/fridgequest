"use client";

import { useState, type ReactNode } from "react";
import { PixelImage } from "@/components/art/pixel-image";
import { IngredientIcon } from "@/components/pantry/pixel-art";
import { KitchenDialog, quietAction } from "@/components/kitchen-dialog";
import {
  emptyView,
  filterCount,
  filterGroups,
  groupKeys,
  toggleFilter,
  toggleIngredient,
  type FilterGroup,
  type PantryChoice,
  type RecipeView,
} from "@/lib/recipes/browse";

const firstChoices = 12;
const options = (group: FilterGroup) => Object.entries(filterGroups[group].options);
const chip = "inline-flex items-center gap-1";

/** Chips in the drawer are tighter than elsewhere, so more fit in half a screen. */
const chips = "filter-chips gap-1.5! text-sm [&_button]:px-2.5!";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 font-bold">{title}</legend>
      {children}
    </fieldset>
  );
}

/** Recipes that use food the cook already has. */
function IngredientChoices({ view, choices, onChange }: {
  view: RecipeView;
  choices: readonly PantryChoice[];
  onChange: (view: RecipeView) => void;
}) {
  const [all, setAll] = useState(false);
  const shown = all
    ? choices
    : choices.filter(({ key }, index) => index < firstChoices || view.includes.includes(key));
  return (
    <Group title="Includes ingredients">
      {choices.length === 0 ? (
        <p className="text-sm text-muted">Food you add to your pantry shows up here.</p>
      ) : (
        <div className="grid gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <div role="group" aria-label="How to combine ingredients"
              className="inline-flex overflow-hidden rounded-xl border-[3px] border-border">
              {(["all", "any"] as const).map((match) => (
                <button key={match} type="button" aria-pressed={view.match === match}
                  onClick={() => onChange({ ...view, match })}
                  className="min-h-11 min-w-14 cursor-pointer px-3 font-bold not-first:border-l-[3px] not-first:border-border focus-visible:outline-offset-[-5px] aria-pressed:bg-[#abebc8] aria-pressed:underline aria-pressed:decoration-[3px] aria-pressed:underline-offset-4">
                  {match === "all" ? "And" : "Or"}
                </button>
              ))}
            </div>
            <p className="text-sm text-muted">
              {view.match === "all" ? "Uses all you pick" : "Uses any you pick"}
            </p>
          </div>
          <div className={chips}>
            {shown.map(({ key, ingredientId, name }) => (
              <button key={key} type="button" className={chip} aria-pressed={view.includes.includes(key)}
                onClick={() => onChange(toggleIngredient(view, key))}>
                <IngredientIcon id={ingredientId ?? undefined} name={name} size={32} />
                <span className="min-w-0 wrap-anywhere">{name}</span>
              </button>
            ))}
          </div>
          {choices.length > firstChoices && (
            <button type="button" className={`${quietAction} justify-self-start underline`} aria-expanded={all}
              onClick={() => setAll(!all)}>
              {all ? "Show fewer" : `Show all ${choices.length} ingredients`}
            </button>
          )}
        </div>
      )}
    </Group>
  );
}

export function RecipeFilters({ view, choices, count, onChange, buttonClass }: {
  view: RecipeView;
  choices: readonly PantryChoice[];
  count: number;
  onChange: (view: RecipeView) => void;
  buttonClass: string;
}) {
  const active = filterCount(view);
  return (
    <KitchenDialog
      from="top"
      title="Filters"
      buttonClass={buttonClass}
      buttonText={<><PixelImage src="/art/ui-kit/actions/filter.png" width={32} />{active ? `Filters · ${active}` : "Filters"}</>}
      footer={
        <>
          <button type="button" className={quietAction} disabled={!active}
            onClick={() => onChange({ ...view, filters: {}, includes: [], match: emptyView.match })}>
            Clear<span className="max-sm:sr-only"> filters</span>
          </button>
          <form method="dialog">
            <button className="min-h-11 cursor-pointer rounded-xl border-[3px] border-border bg-[#abebc8] px-4 font-extrabold shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none">
              Show {count} {count === 1 ? "recipe" : "recipes"}
            </button>
          </form>
        </>
      }
    >
      {groupKeys.map((group) => (
        <div key={group} className="contents">
          <Group title={filterGroups[group].title}>
            <div className={chips}>
              {options(group).map(([value, label]) => (
                <button key={value} type="button" aria-pressed={view.filters[group]?.includes(value) ?? false}
                  onClick={() => onChange(toggleFilter(view, group, value))}>
                  {label}
                </button>
              ))}
            </div>
          </Group>
          {group === "pantry" && <IngredientChoices view={view} choices={choices} onChange={onChange} />}
        </div>
      ))}
    </KitchenDialog>
  );
}

/** What is filtering the list right now. Tapping one takes it off. */
export function ActiveFilters({ view, choices, onChange }: {
  view: RecipeView;
  choices: readonly PantryChoice[];
  onChange: (view: RecipeView) => void;
}) {
  const names = new Map(choices.map(({ key, name }) => [key, name]));
  const chosen = [
    ...groupKeys.flatMap((group) => options(group)
      .filter(([value]) => view.filters[group]?.includes(value))
      .map(([value, label]) => ({ key: `${group}:${value}`, label, off: () => toggleFilter(view, group, value) }))),
    ...view.includes.map((key) => ({
      key,
      // Food that ran out since the link was made has no name here.
      label: names.get(key) ?? key.replace(/^own:/, "").replaceAll("-", " "),
      off: () => toggleIngredient(view, key),
    })),
  ];
  if (!chosen.length) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Active filters">
      {chosen.map(({ key, label, off }) => (
        <li key={key}>
          <button type="button" aria-label={`Remove filter: ${label}`} onClick={() => onChange(off())}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-border bg-[#abebc8] px-3 text-sm font-bold wrap-anywhere">
            {label}
            <span aria-hidden="true">×</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
