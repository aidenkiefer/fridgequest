"use client";

import { memo, useDeferredValue, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import skin from "@/components/art/pixel-button.module.css";
import { PixelImage } from "@/components/art/pixel-image";
import { freshness } from "@/components/pantry/inventory";
import { KitchenOptions, quietAction } from "@/components/kitchen-dialog";
import { DishPlaceholder } from "@/components/profile/dish-art";
import { useSearchParams } from "next/navigation";
import { Pixelify_Sans } from "next/font/google";
import {
  browseRecipes,
  emptyView,
  filterCount,
  pantryChoices,
  readView,
  recipeEntries,
  sortLabels,
  toggleFilter,
  writeView,
  type RecipeEntry,
  type RecipeSort,
  type RecipeView,
} from "@/lib/recipes/browse";
import type { PantryLot, RecipeRequirement } from "@/lib/recipes/matching";
import type { QuickMealOption } from "@/lib/recipes/quick-meals";
import type { DishTags, IngredientTags } from "@/lib/tags/types";
import { MealPicker, mealLooks } from "./meal-picker";
import { QuickMealsList } from "./quick-meals-list";
import { RecipePot, StatusIcon } from "./recipe-art";
import { ActiveFilters, RecipeFilters } from "./recipe-filters";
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
  const address = params.toString();
  const [view, setView] = useState<RecipeView>(() => readView(params));
  const [seen, setSeen] = useState(address);
  const [written, setWritten] = useState(address);
  if (address !== seen) {
    // Back, Forward and the Recipes tab change the address under us. Our own
    // writes come back here too, and must not undo typing that followed them.
    setSeen(address);
    if (address !== written) {
      setWritten(address);
      setView(readView(params));
    }
  }

  // Typing paints first. The list catches up a moment later on a slow phone.
  const shown = useDeferredValue(view);
  const entries = useMemo(() => recipeEntries(recipes, lots, today), [recipes, lots, today]);
  const results = useMemo(() => browseRecipes(entries, shown), [entries, shown]);
  const choices = useMemo(() => pantryChoices(entries, lots, today), [entries, lots, today]);
  const { meal } = view;
  const inMeal = useMemo(
    () => browseRecipes(entries, { ...emptyView, meal }).length,
    [entries, meal],
  );
  const narrowed = Boolean(view.query.trim()) || filterCount(view) > 0;
  const showAll = () => setView({ ...emptyView, meal, sort: view.sort });

  // Keep the view in the URL for refresh and Back. Waiting for a pause in typing
  // avoids Safari's limit on how often a page may rewrite its address.
  const search = writeView(view);
  useEffect(() => {
    const timer = setTimeout(() => {
      rememberRecipeView(search);
      if (window.location.search.slice(1) === search) return;
      setWritten(search);
      window.history.replaceState(null, "", search ? `/recipes?${search}` : "/recipes");
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  /** Moving between the picker and a list is a page to come Back from. */
  function go(next: RecipeView) {
    const to = writeView(next);
    setView(next);
    setWritten(to);
    rememberRecipeView(to);
    window.history.pushState(null, "", to ? `/recipes?${to}` : "/recipes");
    window.scrollTo(0, 0);
  }

  return (
    <section className="grid min-w-0 gap-4 pb-2">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {meal ? (
            <button type="button" aria-label="Back to meals" onClick={() => go(emptyView)}
              className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-xl border-[3px] border-border bg-card shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none">
              <Chevron className="w-3 rotate-180" />
            </button>
          ) : (
            <RecipePot size={48} />
          )}
          <h1 className={`${pixel.className} text-[clamp(1.5rem,8vw,2.25rem)] leading-none`}>
            {meal ? mealLooks[meal].label : "Recipes"}
          </h1>
        </div>
        <KitchenOptions label="Recipe library options">
          <Link href="/recipes/new" className={quietAction}>New recipe</Link>
          {groceryEnabled && <Link href="/grocery" className={quietAction}>Grocery list</Link>}
        </KitchenOptions>
      </header>
      <input
        type="search"
        aria-label="Search recipes or ingredients"
        placeholder={meal && meal !== "all" ? `Search ${mealLooks[meal].label.toLowerCase()}` : "Search recipes or ingredients"}
        enterKeyHint="search"
        autoComplete="off"
        value={view.query}
        onChange={(event) => {
          const next = { ...view, query: event.target.value };
          // Searching from the picker looks through everything.
          if (meal) setView(next);
          else go({ ...next, meal: "all" });
        }}
        className="min-h-12 w-full rounded-xl border-[3px] border-border bg-card px-4 text-base placeholder:text-muted"
      />
      {!meal ? (
        <>
          <h2 className={`${pixel.className} text-2xl`}>What are you cooking?</h2>
          <MealPicker entries={entries} onPick={(next) => go({ ...emptyView, meal: next })} />
          {quickMeals?.length ? <QuickMealsList meals={quickMeals} /> : null}
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <RecipeFilters view={view} choices={choices} count={results.length} onChange={setView}
              buttonClass={`${skin.button} font-extrabold`} />
            <div className="filter-chips">
              <button type="button" aria-pressed={view.filters.pantry?.[0] === "ready"} className="min-h-12!"
                onClick={() => setView(toggleFilter(view, "pantry", "ready"))}>Ready now</button>
            </div>
            <select aria-label="Sort by" value={view.sort}
              onChange={(event) => setView({ ...view, sort: event.target.value as RecipeSort })}
              className="min-h-12 min-w-0 flex-1 basis-24 rounded-xl border-[3px] border-border bg-card px-1 text-base font-semibold sm:max-w-44 sm:px-2">
              {Object.entries(sortLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <ActiveFilters view={view} choices={choices} onChange={setView} />
          <div className="flex min-h-6 flex-wrap items-center gap-x-3 text-sm font-semibold">
            <p role="status" className="text-muted">
              {results.length === inMeal
                ? `${inMeal} ${inMeal === 1 ? "recipe" : "recipes"}`
                : `${results.length} of ${inMeal} recipes`}
            </p>
            {narrowed && results.length > 0 && (
              <button type="button" className="min-h-11 cursor-pointer px-1 underline underline-offset-4" onClick={showAll}>
                Clear all
              </button>
            )}
          </div>
          {results.length === 0 ? (
            <div className={`${panel} grid justify-items-center gap-4 p-6 text-center`}>
              {shown.filters.pantry?.[0] === "ready" && <PixelImage src="/art/ui-kit/empty/empty-ready-recipes.png" width={128} />}
              <p>
                {!narrowed
                  ? "No recipes for this meal yet."
                  : shown.filters.pantry?.[0] === "ready" && !shown.query.trim()
                    ? "Nothing is ready to cook with these filters. Open any recipe to see what you need."
                    : "No recipes match. Try fewer words or filters."}
              </p>
              {narrowed && (
                <button type="button" className={`${button} cursor-pointer bg-[#ffd476]`} onClick={showAll}>
                  {meal === "all" ? "Show all recipes" : `Show all ${mealLooks[meal].label.toLowerCase()}`}
                </button>
              )}
              {meal !== "all" && (
                <button type="button" className={`${button} cursor-pointer bg-card`} onClick={() => setView({ ...view, meal: "all" })}>
                  Look in every meal
                </button>
              )}
            </div>
          ) : (
            <ul className="recipe-results">
              {results.map((entry) => (
                <RecipeRow key={entry.recipe.id} entry={entry} today={today} />
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

function Chevron({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 6 10" className={`shrink-0 ${className}`} fill="currentColor" shapeRendering="crispEdges">
      <path d="M0 0h2v2h2v2h2v2H4v2H2v2H0V8h2V6h2V4H2V2H0z" />
    </svg>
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
        className={`${panel} flex h-full items-center gap-3 p-3 wrap-anywhere active:bg-[#ffe6ad]`}
      >
        <span className="grid size-[76px] shrink-0 place-items-center rounded-xl border-2 border-border bg-[#ffedc9]">
          <DishPlaceholder size={64} title={recipe.title} />
        </span>
        <span className="grid min-w-0 flex-1 gap-1">
          <span className={`${pixel.className} text-xl leading-tight sm:text-2xl`}>{recipe.title}</span>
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
        <Chevron className="w-3" />
      </Link>
    </li>
  );
});
