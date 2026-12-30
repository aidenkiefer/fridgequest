"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import { KitchenLoader } from "@/components/kitchen-loader";
import { RecipeBrowser, type RecipeSnapshot } from "./recipe-browser";
import { RecipePot } from "./recipe-art";
import { quickMealOptions } from "@/lib/recipes/quick-meals";
import { localCalendarDate, watchLocalCalendarDate } from "@/lib/pantry/local-date";
import type { RecipeKitchen, RecipeLoadFailure } from "@/lib/recipes/snapshot";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const panel =
  "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";
const button = `${pixel.className} flex min-h-12 items-center justify-center gap-2 rounded-xl border-[3px] border-border px-3 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none`;

export function RecipeKitchenView({
  kitchen,
  fixtureToday,
  failure,
}: {
  kitchen?: RecipeKitchen | null;
  fixtureToday?: string;
  failure?: RecipeLoadFailure;
}) {
  const localToday = useSyncExternalStore(
    watchLocalCalendarDate,
    localCalendarDate,
    emptyLocalDate,
  );
  const today = fixtureToday ?? localToday;

  if (failure) return <RecipeNotice failure={failure} />;
  if (!kitchen) return <RecipeBrowser snapshot={null} groceryEnabled={!fixtureToday} />;
  if (!today) {
    return <KitchenLoader label="Checking today’s kitchen date…" />;
  }

  const snapshot: RecipeSnapshot = {
    ...kitchen,
    today,
    quickMeals: quickMealOptions(kitchen.quickMeals, today),
  };
  return <RecipeBrowser snapshot={snapshot} groceryEnabled={!fixtureToday} />;
}

function emptyLocalDate() {
  return "";
}

function RecipeNotice({ failure }: { failure: RecipeLoadFailure }) {
  const copy =
    failure.status === "signed-out"
      ? {
          title: "Sign in to see recipes",
          body: "",
          href: "/login",
          action: "Sign in",
        }
      : failure.status === "unconfigured"
        ? {
            title: "Recipes unavailable",
            body: "Accounts aren’t set up here, so the recipe library can’t load.",
            href: "/pantry",
            action: "View pantry",
          }
        : {
            title: "Recipes didn’t load",
            body: failure.message,
            href: "/recipes",
            action: "Try again",
          };

  return (
    <section
      className={`${panel} flex flex-col items-center gap-3 px-6 py-10 text-center`}
    >
      <RecipePot size={112} />
      <h1 className={`${pixel.className} text-4xl`}>{copy.title}</h1>
      {copy.body ? <p className="max-w-sm">{copy.body}</p> : null}
      <Link href={copy.href} className={`${button} mt-3 bg-[#ffd476]`}>
        {copy.action}
      </Link>
      <Link href="/recipes/new" className={`${button} bg-card`}>
        New recipe
      </Link>
    </section>
  );
}
