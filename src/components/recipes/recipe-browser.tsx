"use client";

import { memo, useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { freshness } from "@/components/pantry/inventory";
import { KitchenDialog, KitchenOptions, quietAction } from "@/components/kitchen-dialog";
import { useSearchParams } from "next/navigation";
import { Pixelify_Sans } from "next/font/google";
import {
  browseRecipes,
  emptyView,
  filterGroups,
  readView,
  recipeEntries,
  sortLabels,
  writeView,
  type FilterGroup,
  type RecipeEntry,
  type RecipeSort,
  type RecipeView,
} from "@/lib/recipes/browse";
import type { PantryLot, RecipeRequirement } from "@/lib/recipes/matching";
import type { QuickMealOption } from "@/lib/recipes/quick-meals";
import type { DishTags, IngredientTags } from "@/lib/tags/types";
import { QuickMealsList } from "./quick-meals-list";
import { RecipePot, StatusIcon } from "./recipe-art";
import { rememberRecipeView } from "./recipe-view-memory";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const panel = "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";
const button = `${pixel.className} flex min-h-12 items-center justify-center gap-2 rounded-xl border-[3px] border-border px-3 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none`;

export type BrowserRecipe = {
  id: string;
  title: string;
  source: "personal" | "original" | "themealdb";
  source_url?: string | null;
  attribution?: string | null;
  image_url?: string | null;
  ingredients: readonly (RecipeRequirement & {
    name: string;
    tags?: IngredientTags | null;
  })[];
  steps: readonly { instruction: string; timer_seconds: number | null }[];
  tags?: DishTags | null;
};

/** What a list row, search and filters need. Steps and credits stay on the recipe page. */
export type BrowseRecipe = Pick<BrowserRecipe, "id" | "title" | "source" | "tags"> & {
  ingredients: readonly (RecipeRequirement & { name: string })[];
};

// The caller supplies only visible, complete recipes, catalog lots and the
// kitchen's local calendar date. No account data crosses this boundary.
export type RecipeSnapshot = {
  recipes: readonly BrowseRecipe[];
  lots: readonly PantryLot[];
  today: string;
  quickMeals?: readonly QuickMealOption[];
};

export function RecipeBrowser({
  snapshot,
  groceryEnabled = true,
}: {
  snapshot: RecipeSnapshot | null;
  groceryEnabled?: boolean;
}) {
  if (!snapshot?.recipes.length) {
    return (
      <div className="grid gap-4">
      {snapshot?.quickMeals && <QuickMealsList meals={snapshot.quickMeals} />}
      <section className={`${panel} flex flex-col items-center gap-3 px-6 py-10 text-center`}>
        <RecipePot size={112} />
        <h1 className={`${pixel.className} text-4xl`}>Recipes</h1>
        <p className="max-w-sm">
          {snapshot ? "Your recipe book is empty." : "The recipe library isn’t connected yet."}
        </p>
        <Link href="/recipes/new" className={`${button} mt-3 bg-[#ffd476]`}>
          New recipe
        </Link>
        <Link href="/pantry" className={`${button} bg-[#abebc8]`}>
          View pantry
        </Link>
      </section>
      </div>
    );
  }

  return <RecipeList {...snapshot} groceryEnabled={groceryEnabled} />;
}

function RecipeList({
  recipes,
  lots,
  today,
  quickMeals,
  groceryEnabled,
}: RecipeSnapshot & { groceryEnabled: boolean }) {
  const params = useSearchParams();
  const [view, setView] = useState<RecipeView>(() => readView(params));
  // Typing paints first. The list catches up a moment later on a slow phone.
  const shown = useDeferredValue(view);
  const entries = useMemo(() => recipeEntries(recipes, lots, today), [recipes, lots, today]);
  const results = useMemo(() => browseRecipes(entries, shown), [entries, shown]);
  const narrowed = Boolean(view.query.trim()) || Object.keys(view.filters).length > 0;

  // Keep the view in the URL for refresh and Back. Waiting for a pause in typing
  // avoids Safari's limit on how often a page may rewrite its address.
  const search = writeView(view);
  useEffect(() => {
    const timer = setTimeout(() => {
      rememberRecipeView(search);
      if (window.location.search.slice(1) === search) return;
      window.history.replaceState(null, "", search ? `/recipes?${search}` : "/recipes");
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  function toggle(group: FilterGroup, value: string) {
    const filters = { ...view.filters };
    if (filters[group] === value) delete filters[group];
    else filters[group] = value;
    setView({ ...view, filters });
  }

  return (
    <section className="grid min-w-0 gap-4 pb-2">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <RecipePot />
          <h1 className={`${pixel.className} text-4xl`}>Recipes</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <KitchenOptions label="Recipe library options">
            <Link href="/recipes/new" className={quietAction}>New recipe</Link>
            {groceryEnabled && <Link href="/grocery" className={quietAction}>Grocery list</Link>}
          </KitchenOptions>
        </div>
      </header>
      <input
        type="search"
        aria-label="Search recipes or ingredients"
        placeholder="Search recipes or ingredients"
        enterKeyHint="search"
        autoComplete="off"
        value={view.query}
        onChange={(event) => setView({ ...view, query: event.target.value })}
        className="min-h-12 w-full rounded-xl border-[3px] border-border bg-card px-4 text-base placeholder:text-muted"
      />
      <div className="flex flex-wrap items-center gap-2">
        <div className="recipe-filters" role="group" aria-label="Quick recipe filters">
          <button type="button" aria-pressed={view.filters.pantry === "ready"}
            onClick={() => toggle("pantry", "ready")}>Ready now</button>
        </div>
        <KitchenDialog title="Recipe filters" buttonText={
          Object.entries(view.filters).some(([group, value]) => group !== "pantry" || value !== "ready") || view.sort !== emptyView.sort
            ? "Filters · Active"
            : "Filters"
        }>
          <div className="recipe-filters" role="group" aria-label="Filter recipes">
            {(Object.keys(filterGroups) as FilterGroup[]).flatMap((group) =>
              Object.entries(filterGroups[group])
                .filter(([value]) => group !== "pantry" || value !== "ready")
                .map(([value, label]) => (
                  <button key={`${group}:${value}`} type="button"
                    aria-pressed={view.filters[group] === value}
                    onClick={() => toggle(group, value)}>{label}</button>
                )),
            )}
          </div>
          <label className="flex items-center gap-2">
            Sort
            <select value={view.sort} onChange={(event) => setView({ ...view, sort: event.target.value as RecipeSort })}
              className="min-h-11 rounded-xl border-[3px] border-border bg-card px-2 text-base">
              {Object.entries(sortLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <button type="button" className={quietAction} onClick={() => setView({ ...emptyView, query: view.query })}>Reset filters and sort</button>
        </KitchenDialog>
      </div>
      {!narrowed && quickMeals?.length ? <QuickMealsList meals={quickMeals} /> : null}
      <div className="grid gap-1">
        <h2 className={`${pixel.className} text-2xl`}>Recipes to Cook</h2>
        <div className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
          <p role="status" className="text-muted">
            {results.length === recipes.length
              ? `${recipes.length} ${recipes.length === 1 ? "recipe" : "recipes"}`
              : `${results.length} of ${recipes.length} recipes`}
          </p>
          {narrowed && results.length > 0 && (
            <button
              type="button"
              className="min-h-11 px-1 underline underline-offset-4"
              onClick={() => setView({ ...emptyView, sort: view.sort })}
            >
              Clear all
            </button>
          )}
        </div>
      </div>
      {results.length === 0 ? (
        <div className={`${panel} grid justify-items-center gap-4 p-6 text-center`}>
          <p>
            {shown.filters.pantry === "ready" && !shown.query.trim()
              ? "Nothing is ready to cook with these filters. Open any recipe to see what you need."
              : "No recipes match. Try fewer words or filters."}
          </p>
          <button
            type="button"
            className={`${button} bg-[#ffd476]`}
            onClick={() => setView({ ...emptyView, sort: view.sort })}
          >
            Show all recipes
          </button>
        </div>
      ) : (
        <ul className="recipe-results">
          {results.map((entry) => (
            <RecipeRow key={entry.recipe.id} entry={entry} today={today} />
          ))}
        </ul>
      )}
    </section>
  );
}

const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const RecipeRow = memo(function RecipeRow({ entry, today }: { entry: RecipeEntry; today: string }) {
  const { recipe, match, minutes } = entry;
  const { canCook, earliestExpiry, missing } = match;
  return (
    <li>
      <Link
        href={`/recipes/${recipe.id}`}
        className={`${panel} flex h-full items-center justify-between gap-3 p-4 wrap-anywhere active:bg-[#ffe6ad]`}
      >
        <span className="grid min-w-0 gap-1">
          <span className={`${pixel.className} text-2xl leading-tight`}>{recipe.title}</span>
          <span className="flex flex-wrap items-center gap-x-2 text-sm font-semibold">
            <StatusIcon ready={canCook} />
            {canCook ? "Ready" : missing.length ? `Missing ${missing.length}` : "Check measurements"}
            {canCook && earliestExpiry && (
              <span className={earliestExpiry === today ? "text-[#a62b3c]" : "text-muted"}>
                ·{" "}
                {freshness(earliestExpiry, today) !== "fresh" && (
                  <span aria-hidden="true" className="mr-1 font-bold">!</span>
                )}
                {earliestExpiry === today
                  ? "Use today"
                  : `Use by ${shortDate.format(new Date(earliestExpiry))}`}
              </span>
            )}
            {minutes !== null && <span className="text-muted">· ~{minutes} min</span>}
          </span>
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 6 10"
          className="w-3 shrink-0"
          fill="currentColor"
          shapeRendering="crispEdges"
        >
          <path d="M0 0h2v2h2v2h2v2H4v2H2v2H0V8h2V6h2V4H2V2H0z" />
        </svg>
      </Link>
    </li>
  );
});
