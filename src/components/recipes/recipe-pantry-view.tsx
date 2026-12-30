"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { KitchenOptions, quietAction } from "@/components/kitchen-dialog";
import { Pixelify_Sans } from "next/font/google";
import { KitchenLoader } from "@/components/kitchen-loader";
import { ingredientChecklist } from "@/lib/recipes/matching";
import { localCalendarDate, watchLocalCalendarDate } from "@/lib/pantry/local-date";
import { AddMissingButton } from "@/components/grocery/add-missing";
import { DishTagChips } from "@/components/tags/tag-chips";
import type { PantryLot } from "@/lib/recipes/matching";
import type { BrowserRecipe } from "./recipe-browser";
import { CloneRecipeButton } from "./clone-recipe-button";
import { IngredientChecklist, type AddedLots } from "./ingredient-checklist";
import { ShareRecipeButton } from "./share-recipe-button";
import { RecipePot } from "./recipe-art";
import { rememberedRecipesHref } from "./recipe-view-memory";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const panel =
  "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";
const button = `${pixel.className} flex min-h-12 items-center justify-center gap-2 rounded-xl border-[3px] border-border px-3 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none`;

function emptyLocalDate() {
  return "";
}

const noChanges = () => () => {};
const plainRecipesHref = () => "/recipes";

/** The recipe a clone or version came from. `cook` is null when the viewer wrote it. */
export type RecipeOrigin = { id: string; title: string; cook: string | null };

export function RecipePantryView({
  recipe,
  lots,
  names,
  ownerName,
  basedOn = null,
  mine,
  shared,
  canClone,
  fixtureToday,
}: {
  recipe: BrowserRecipe;
  lots: readonly PantryLot[];
  /** Catalog names for the pairings and swaps. */
  names: Readonly<Record<string, string>>;
  ownerName: string | null;
  basedOn?: RecipeOrigin | null;
  mine: boolean;
  shared: boolean;
  canClone: boolean;
  fixtureToday?: string;
}) {
  const localToday = useSyncExternalStore(
    watchLocalCalendarDate,
    localCalendarDate,
    emptyLocalDate,
  );
  const today = fixtureToday ?? localToday;
  const recipesHref = useSyncExternalStore(noChanges, rememberedRecipesHref, plainRecipesHref);
  const [added, setAdded] = useState<AddedLots>({});
  if (!today) return <KitchenLoader label="Checking today’s kitchen date…" />;

  // Saved lots come back from the server. The fixture page has only these.
  const stock = fixtureToday ? [...lots, ...Object.values(added).map(({ lot }) => lot)] : lots;
  const lines = ingredientChecklist(recipe.ingredients, stock, today);
  const missing = lines.some((line) => line.missing > 0);
  const canCook = lines.length > 0 && !missing;
  // Only starters and the cook's own recipes can be cooked or shopped for.
  const usable = mine || recipe.source !== "personal";

  const sourceUrl =
    recipe.source_url && /^https?:\/\//i.test(recipe.source_url) ? recipe.source_url : null;
  return (
    <article className="mx-auto grid w-full max-w-3xl gap-4 pb-2">
      <header className={`${panel} bg-[#ffe9a0] p-4 sm:p-5`}>
        <div className="flex items-center gap-3">
          <RecipePot />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-muted">
              {mine
                ? "Your recipe"
                : ownerName
                  ? `${ownerName}’s recipe`
                  : recipe.source === "themealdb"
                    ? "Starter recipe from TheMealDB"
                    : "Starter recipe"}
            </p>
            <h1 className={`${pixel.className} text-4xl leading-none sm:text-5xl`}>
              {recipe.title}
            </h1>
            {basedOn && (
              <p className="mt-2 text-sm font-semibold break-words text-muted">
                Based on {basedOn.cook ? `${basedOn.cook}’s` : "your"}{" "}
                <Link className="text-foreground underline" href={`/recipes/${basedOn.id}`}>
                  {basedOn.title}
                </Link>
              </p>
            )}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {usable && canCook && (
            <Link className={`${button} bg-[#abebc8]`} href={{ pathname: "/cooking", query: { recipe: recipe.id } }}>
              Start cooking
            </Link>
          )}
          <KitchenOptions label="Recipe options">
            {mine && <Link className={quietAction} href={`/recipes/new?edit=${recipe.id}`}>Edit recipe</Link>}
            <Link className={quietAction} href={`/recipes/new?from=${recipe.id}`}>Make my own version</Link>
            {canClone && <CloneRecipeButton recipeId={recipe.id} starter={recipe.source !== "personal"} />}
            {mine && recipe.source === "personal" && <ShareRecipeButton recipeId={recipe.id} shared={shared} />}
          </KitchenOptions>
        </div>
        {recipe.tags && (
          <div className="mt-3 grid gap-2">
            <DishTagChips tags={recipe.tags} />
            <p className="text-sm font-semibold text-muted">About {recipe.tags.minutes} min</p>
          </div>
        )}
      </header>

      <section className={`${panel} grid gap-3 p-4`}>
        <h2 className={`${pixel.className} text-2xl`}>Ingredients</h2>
        <IngredientChecklist
          lines={lines}
          names={names}
          added={added}
          onAdded={setAdded}
          fixture={Boolean(fixtureToday)}
        />
        {!fixtureToday && usable && missing && <AddMissingButton recipeId={recipe.id} />}
      </section>

      <section className={`${panel} grid gap-3 p-4`}>
        <h2 className={`${pixel.className} text-2xl`}>Steps</h2>
        <ol className="grid list-decimal gap-2 pl-6 marker:font-bold">
          {recipe.steps.map((step, index) => (
            <li key={index}>{step.instruction}</li>
          ))}
        </ol>
      </section>

      {(recipe.attribution || sourceUrl) && (
        <p className="text-sm text-muted">
          {recipe.attribution}{" "}
          {sourceUrl && <a className="underline" href={sourceUrl}>Recipe source</a>}
        </p>
      )}
      <Link href={usable ? recipesHref : "/friends"} className={`${button} bg-card`}>
        {usable ? "Back to recipes" : "Back to feed"}
      </Link>
    </article>
  );
}
