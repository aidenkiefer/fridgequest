"use client";

import { useState } from "react";
import { unstable_rethrow } from "next/navigation";
import { copyRecipe } from "@/app/recipes/actions";

const button =
  "inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl border-[3px] border-border px-4 text-lg font-bold shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none disabled:cursor-default disabled:opacity-50";

export function CloneRecipeButton({
  recipeId,
  starter = false,
}: {
  recipeId: string;
  starter?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function clone() {
    setBusy(true);
    setError(null);
    try {
      await copyRecipe(recipeId);
    } catch (error) {
      unstable_rethrow(error);
      setError(
        starter
          ? "Couldn’t save that recipe. Try again."
          : "Couldn’t clone that recipe. Try again.",
      );
      setBusy(false);
    }
  }

  const label = starter ? "Save to My Recipes" : "Clone recipe";
  const busyLabel = starter ? "Saving…" : "Cloning…";

  return (
    <div className="grid gap-2">
      <button
        type="button"
        className={`${button} bg-[#ffd476]`}
        disabled={busy}
        onClick={clone}
      >
        {busy ? busyLabel : label}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
