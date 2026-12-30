"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { getActiveCookingRecipe, noCookingRecipe, watchCookingProgress } from "@/lib/cooking/cooking-progress";

export function ResumeCooking({ children }: { children?: ReactNode }) {
  const recipe = useSyncExternalStore(watchCookingProgress, getActiveCookingRecipe, noCookingRecipe);
  return (
    <Link href={recipe ? `/cooking?recipe=${encodeURIComponent(recipe)}` : "/recipes"} className="kitchen-button pixel-frame">
      {recipe ? "Resume cooking" : "Find a recipe"} {children}
    </Link>
  );
}
