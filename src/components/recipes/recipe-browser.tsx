"use client";

import { memo, useMemo, useState } from "react";
import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import {
  matchRecipe,
  suggestRecipes,
  type PantryLot,
  type RecipeRequirement,
} from "@/lib/recipes/matching";
import { AddMissingButton } from "@/components/grocery/add-missing";
import {
  DishTagChips,
  IngredientTagChips,
  PairingChips,
} from "@/components/tags/tag-chips";
import {
  costLabel,
  effortLabel,
  flavorLabel,
  kitchenTagLabel,
  topFlavors,
  type DishTags,
  type IngredientTags,
} from "@/lib/tags/types";
import { freshness } from "@/components/pantry/inventory";
import { RecipePot, StatusIcon } from "./recipe-art";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const panel = "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";
const button = `${pixel.className} flex min-h-12 items-center justify-center gap-2 rounded-xl border-[3px] border-border px-3 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none`;

// An underline so the chosen filter does not rely on fill color alone.
const pressed =
  "aria-pressed:underline aria-pressed:decoration-[3px] aria-pressed:underline-offset-4";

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

// The caller supplies only visible recipes, rows in position order, catalog lots
// and the kitchen's local calendar date. No account data crosses this boundary.
export type RecipeSnapshot = {
  recipes: readonly BrowserRecipe[];
  lots: readonly PantryLot[];
  today: string;
  names?: Readonly<Record<string, string>>;
};

export function RecipeBrowser({
  snapshot,
  groceryEnabled = true,
}: {
  snapshot: RecipeSnapshot | null;
  groceryEnabled?: boolean;
}) {
  const recipes = snapshot?.recipes.filter(
    (recipe) => recipe.ingredients.length && recipe.steps.length,
  );
  if (!snapshot || !recipes?.length) {
    return (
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
    );
  }

  return <RecipeList {...snapshot} recipes={recipes} groceryEnabled={groceryEnabled} />;
}

function RecipeList({
  recipes,
  lots,
  today,
  names,
  groceryEnabled,
}: RecipeSnapshot & { groceryEnabled: boolean }) {
  const [cookNow, setCookNow] = useState(false);
  const [query, setQuery] = useState("");
  const suggestions = useMemo(() => suggestRecipes(recipes, lots, today), [recipes, lots, today]);
  const search = query.trim().toLowerCase();
  const results = (cookNow ? suggestions : recipes).filter((recipe) => {
    if (!search) return true;
    if (recipe.title.toLowerCase().includes(search)) return true;
    if (recipe.ingredients.some(({ name }) => name.toLowerCase().includes(search))) {
      return true;
    }
    return dishSearchText(recipe).includes(search);
  });

  return (
    <section className="grid min-w-0 gap-4 pb-2">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <RecipePot />
          <h1 className={`${pixel.className} text-4xl`}>Recipes</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {groceryEnabled && (
            <Link href="/grocery" className={`${button} bg-[#b6e6f7]`}>
              Grocery list
            </Link>
          )}
          <Link href="/recipes/new?library=1" className={`${button} bg-card`}>
            My recipes
          </Link>
          <Link href="/recipes/new" className={`${button} bg-[#ffd476]`}>
            New recipe
          </Link>
        </div>
      </header>
      <input
        type="search"
        aria-label="Search recipes or ingredients"
        placeholder="Search recipes or ingredients"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="min-h-12 w-full rounded-xl border-[3px] border-border bg-card px-4 placeholder:text-muted"
      />
      <div className="grid grid-cols-2 gap-3" role="group" aria-label="Filter recipes">
        <button
          type="button"
          aria-pressed={!cookNow}
          onClick={() => setCookNow(false)}
          className={`${button} ${pressed} bg-card aria-pressed:bg-[#ffd476]`}
        >
          All ({recipes.length})
        </button>
        <button
          type="button"
          aria-pressed={cookNow}
          onClick={() => setCookNow(true)}
          className={`${button} ${pressed} bg-card aria-pressed:bg-[#abebc8]`}
        >
          Cook now ({suggestions.length})
        </button>
      </div>
      <p role="status" className="text-sm font-semibold text-muted">
        {results.length} {results.length === 1 ? "recipe" : "recipes"}
        {cookNow && results.length > 0 && " · Soonest expiry first"}
      </p>
      {results.length === 0 && (
        <div className={`${panel} grid justify-items-center gap-4 p-6 text-center`}>
          {search ? (
            <>
              <p>No recipes match your search in this view.</p>
              <button
                type="button"
                className={`${button} bg-[#ffd476]`}
                onClick={() => setQuery("")}
              >
                Clear search
              </button>
            </>
          ) : (
            <>
              <p>No pantry matches yet. Open any recipe to see what you need.</p>
              <button
                type="button"
                className={`${button} bg-[#ffd476]`}
                onClick={() => setCookNow(false)}
              >
                Browse all
              </button>
            </>
          )}
        </div>
      )}
      {results.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          lots={lots}
          today={today}
          groceryEnabled={groceryEnabled}
          names={names}
        />
      ))}
    </section>
  );
}

const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function dishSearchText(recipe: BrowserRecipe) {
  const tags = recipe.tags;
  if (!tags) return "";
  return [
    costLabel[tags.cost],
    effortLabel[tags.effort],
    ...topFlavors(tags.flavor, 3).map((flavor) => flavorLabel[flavor]),
    ...tags.tags.map((tag) => kitchenTagLabel[tag]),
  ]
    .join(" ")
    .toLowerCase();
}

// Same static exclamation shape as the pantry freshness badge.
function ExpiryIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 7 7" fill="currentColor">
      <path d="M2 0h3v3H4v1H3V3H2zm1 5h1v2H3z" />
    </svg>
  );
}

const RecipeCard = memo(function RecipeCard({
  recipe,
  lots,
  today,
  names,
  groceryEnabled,
}: { recipe: BrowserRecipe; groceryEnabled: boolean } & Pick<RecipeSnapshot, "lots" | "today" | "names">) {
  const pairNames = new Map([
    ...Object.entries(names ?? {}),
    ...recipe.ingredients.map((item) => [item.ingredientId, item.name] as const),
  ]);
  const { canCook, earliestExpiry, missing } = matchRecipe(recipe.ingredients, lots, today);
  const sourceUrl =
    recipe.source_url && /^https?:\/\//i.test(recipe.source_url) ? recipe.source_url : null;
  const credit = recipe.attribution?.trim();
  const showProvider =
    recipe.source === "themealdb" && !credit?.toLowerCase().includes("themealdb");

  return (
    <details
      className={`${panel} group scroll-mt-4 wrap-anywhere`}
      name="recipes"
      onToggle={({ currentTarget }) => {
        if (currentTarget.open) currentTarget.scrollIntoView({ block: "start" });
      }}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-xl p-4 active:bg-[#ffe6ad] [&::-webkit-details-marker]:hidden">
        <span className="grid gap-1">
          <span className="text-sm font-semibold text-muted">
            {recipe.source === "personal"
              ? "Personal"
              : recipe.source === "themealdb"
                ? "TheMealDB"
                : "Starter"}{" "}
            · {recipe.steps.length}{" "}
            {recipe.steps.length === 1 ? "step" : "steps"}
          </span>
          <span className={`${pixel.className} text-2xl leading-tight`}>{recipe.title}</span>
          {recipe.tags ? <DishTagChips tags={recipe.tags} compact /> : null}
          <span className="flex items-center gap-2 text-sm font-semibold">
            <StatusIcon ready={canCook} />
            {canCook
              ? "Ready"
              : missing.length
                ? `Missing ${missing.length} ${missing.length === 1 ? "ingredient" : "ingredients"}`
                : "Check measurements"}
            {canCook && earliestExpiry && (
              <span
                className={`flex items-center gap-1 ${earliestExpiry === today ? "text-[#a62b3c]" : "text-muted"}`}
              >
                ·{" "}
                {freshness(earliestExpiry, today) !== "fresh" && <ExpiryIcon />}
                {earliestExpiry === today
                  ? "Use today"
                  : `Use by ${shortDate.format(new Date(earliestExpiry))}`}
              </span>
            )}
          </span>
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 10 6"
          className="recipe-chevron w-5 shrink-0 group-open:rotate-180"
          fill="currentColor"
          shapeRendering="crispEdges"
        >
          <path d="M0 0h2v2h2v2h2V2h2V0h2v2H8v2H6v2H4V4H2V2H0z" />
        </svg>
      </summary>
      <div className="grid gap-3 border-t-2 border-dashed border-[#c69b82] p-4">
        {recipe.tags ? <DishTagChips tags={recipe.tags} /> : null}
        <h2 className={`${pixel.className} text-xl`}>Ingredients</h2>
        <ul className="grid gap-2">
          {recipe.ingredients.map(({ name, quantity, unit, tags }, index) => (
            <li className="grid gap-1" key={index}>
              <span className="flex justify-between gap-4">
                <span>{name}</span>
                <strong>
                  {quantity} {unit}
                </strong>
              </span>
              {tags ? <IngredientTagChips tags={tags} compact /> : null}
              {tags && (tags.pairs.length > 0 || tags.swaps.length > 0) ? (
                <PairingChips
                  pairs={tags.pairs}
                  swaps={tags.swaps}
                  names={pairNames}
                />
              ) : null}
            </li>
          ))}
        </ul>
        {missing.length > 0 && (
          <div className="rounded-lg bg-[#ffe2bb] px-3 py-2">
            <strong>Still needed</strong>
            <ul>
              {missing.map(({ ingredientId, missing, unit }) => (
                <li key={`${ingredientId}:${unit}`}>
                  {recipe.ingredients.find((item) => item.ingredientId === ingredientId)?.name}:{" "}
                  {missing} {unit}
                </li>
              ))}
            </ul>
          </div>
        )}
        {groceryEnabled && missing.length > 0 && <AddMissingButton recipeId={recipe.id} />}
        <h2 className={`${pixel.className} text-xl`}>Steps</h2>
        <ol className="grid list-decimal gap-2 pl-6 marker:font-bold">
          {recipe.steps.map(({ instruction }, index) => (
            <li key={index}>{instruction}</li>
          ))}
        </ol>
        {(credit || sourceUrl || showProvider) && (
          <p className="text-sm text-muted">
            {credit}{" "}
            {sourceUrl ? (
              <a className="underline" href={sourceUrl}>
                {showProvider ? "TheMealDB" : "Recipe source"}
              </a>
            ) : (
              showProvider && "TheMealDB"
            )}
          </p>
        )}
        <Link className={`${button} bg-card`} href={`/recipes/${recipe.id}`}>
          Pantry check
        </Link>
        {recipe.source === "personal" && (
          <Link
            className={`${button} bg-[#ffd476]`}
            href={`/recipes/new?edit=${recipe.id}`}
          >
            Edit recipe
          </Link>
        )}
        {canCook && (
          <Link
            className={`${button} bg-[#abebc8]`}
            href={{ pathname: "/cooking", query: { recipe: recipe.id } }}
          >
            Start cooking
          </Link>
        )}
      </div>
    </details>
  );
});
