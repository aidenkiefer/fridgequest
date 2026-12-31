"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { BrowserRecipe } from "@/components/recipes/recipe-browser";
import { KitchenOptions, quietAction } from "@/components/kitchen-dialog";
import { clearCookingProgress, getCookingProgress, saveCookingProgress } from "@/lib/cooking/cooking-progress";
import { RecipePot } from "@/components/recipes/recipe-art";
import type { CookAlongFriend } from "@/lib/cooking/cook-along";
import type { Chef } from "@/lib/profile/chef";
import { MealConfirmation, type CompleteMeal } from "./meal-confirmation";
import { resetCookingTimers, StepTimers } from "./step-timers";
import stepCheck from "./step-check.module.css";
import { button, card, pixel, primaryLink } from "./styles";

export function CookingGuide({
  recipe,
  completeMealAction,
  chef,
  friends = [],
}: {
  recipe: BrowserRecipe;
  completeMealAction?: CompleteMeal;
  chef?: Chef;
  friends?: CookAlongFriend[];
}) {
  const { steps } = recipe;
  const [index, setIndex] = useState(() => Math.min(getCookingProgress(recipe.id)?.step ?? 0, steps.length - 1));
  const [checked, setChecked] = useState(() => steps.map((_, i) => getCookingProgress(recipe.id)?.checked[i] ?? false));
  // Only a fresh tick snaps, not one seen again later.
  const [snapping, setSnapping] = useState(false);
  const [restartCount, setRestartCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const step = steps[index];
  const done = checked.filter(Boolean).length;
  const allChecked = done === steps.length;
  const last = index === steps.length - 1;

  function goTo(next: number) {
    setSnapping(false);
    setIndex(next);
    if (!saved) saveCookingProgress(recipe.id, { step: next, checked });
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }

  return (
    <section className="mx-auto w-full max-w-xl space-y-5 [overflow-wrap:anywhere]">
      <header className="flex items-center gap-4">
        <RecipePot />
        <div className="min-w-0">
          <p className="font-mono text-sm font-bold tracking-widest text-muted uppercase">
            Cooking mode
          </p>
          <h1 className={`${pixel.className} text-3xl sm:text-4xl`}>
            {recipe.title}
          </h1>
        </div>
        <div className="ml-auto shrink-0">
          <KitchenOptions label="Cooking options">
            <Link href={`/recipes/${recipe.id}`} className={quietAction}>Recipe details</Link>
            <details>
              <summary className={quietAction}>Restart cooking</summary>
              <p className="text-sm text-muted">This clears the checked steps and timers for this recipe.</p>
              <form method="dialog">
                <button type="submit" className={quietAction} disabled={saving} onClick={() => {
                  const reset = steps.map(() => false);
                  resetCookingTimers(recipe.id);
                  setIndex(0);
                  setChecked(reset);
                  setRestartCount(restartCount + 1);
                  setSaved(false);
                  saveCookingProgress(recipe.id, { step: 0, checked: reset });
                }}>Confirm restart</button>
              </form>
            </details>
          </KitchenOptions>
        </div>
      </header>

      <article className={`${card} overflow-hidden`}>
        <header className="space-y-2 border-b-[3px] border-border bg-[#ffe098] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <h2
              className={`${pixel.className} scroll-mt-5 text-2xl`}
              ref={heading}
              tabIndex={-1}
              aria-live="polite"
            >
              Step {index + 1} of {steps.length}
            </h2>
            <span className="text-sm font-semibold" role="status">
              {allChecked ? "All steps checked!" : `${done} checked`}
            </span>
          </div>
          <div
            className="h-3 overflow-hidden rounded-full border-2 border-border bg-card"
            aria-hidden="true"
          >
            <div
              className="h-full bg-[#4fb781]"
              style={{ width: `${(done / steps.length) * 100}%` }}
            />
          </div>
        </header>

        <div className="flex flex-col gap-5 px-4 py-5 sm:p-6">
          <p className="min-h-24 text-xl leading-relaxed whitespace-pre-line sm:text-2xl">
            {step.instruction}
          </p>
          <StepTimers
            step={index}
            seconds={step.timer_seconds}
            goTo={goTo}
            recipeTitle={recipe.title}
            onTimerActivity={() => {
              if (!saved) saveCookingProgress(recipe.id, { step: index, checked });
            }}
          />
          <button
            type="button"
            aria-pressed={checked[index]}
            disabled={saving || saved}
            aria-label={`Mark step ${index + 1} done`}
            className={`${button} bg-card aria-pressed:bg-[#9be4be]`}
            onClick={() => {
              const next = checked.map((value, i) => (i === index ? !value : value));
              setChecked(next);
              setSnapping(true);
              saveCookingProgress(recipe.id, { step: index, checked: next });
            }}
          >
            {checked[index] ? (
              <span aria-hidden="true" className={`${stepCheck.tick} ${snapping ? stepCheck.snap : ""}`} />
            ) : (
              <span aria-hidden="true" className="m-1 size-6 border-2 border-border bg-card" />
            )}
            {checked[index] ? "Step done" : "Mark step done"}
          </button>
          <div className="grid grid-cols-[2fr_3fr] gap-3 pb-1">
            <button
              type="button"
              className={`${button} bg-card`}
              disabled={index === 0}
              onClick={() => goTo(index - 1)}
            >
              Back
            </button>
            {!last ? (
              <button
                type="button"
                className={`${button} bg-[#ffbf69]`}
                onClick={() => goTo(index + 1)}
              >
                Next step
              </button>
            ) : !allChecked && checked[index] ? (
              <button
                type="button"
                className={`${button} bg-[#ffbf69]`}
                onClick={() => goTo(checked.indexOf(false))}
              >
                Unchecked step
              </button>
            ) : (
              <Link className={primaryLink} href="/recipes">
                Recipes
              </Link>
            )}
          </div>
          {completeMealAction && chef && (
            <MealConfirmation
              key={restartCount}
              onPendingChange={setSaving}
              onSaved={() => {
                setSaved(true);
                clearCookingProgress(recipe.id);
                resetCookingTimers(recipe.id);
              }}
              recipe={recipe}
              complete={completeMealAction}
              ready={allChecked}
              chef={chef}
              friends={friends}
            />
          )}
        </div>
      </article>
      <footer className="space-y-2 text-center text-sm text-muted">
        {recipe.attribution && <p>{recipe.attribution}</p>}
        {recipe.source === "themealdb" &&
          !recipe.attribution?.toLowerCase().includes("themealdb") && (
            <p>Recipe data: TheMealDB</p>
          )}
        {recipe.source_url && /^https?:\/\//i.test(recipe.source_url) && (
          <p>
            <a className="underline" href={recipe.source_url}>Recipe source</a>
          </p>
        )}
      </footer>
    </section>
  );
}
