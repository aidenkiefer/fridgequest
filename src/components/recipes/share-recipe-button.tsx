"use client";

import { useState } from "react";
import { setRecipeShared } from "@/app/recipes/actions";

const button =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border-[3px] border-border px-3 font-bold shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none disabled:cursor-default disabled:opacity-50";

export function ShareRecipeButton({
  recipeId,
  shared,
}: {
  recipeId: string;
  shared: boolean;
}) {
  const [isShared, setIsShared] = useState(shared);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      const result = await setRecipeShared(recipeId, !isShared);
      setIsShared(result.shared);
    } catch {
      setError("Couldn’t update sharing. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-1">
      <button
        type="button"
        className={`${button} ${isShared ? "bg-card" : "bg-[#9be4be]"}`}
        disabled={busy}
        onClick={toggle}
      >
        {busy ? "Saving…" : isShared ? "Shared with friends" : "Share with friends"}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
