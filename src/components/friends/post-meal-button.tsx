"use client";

import { useState } from "react";
import { postMeal, unpostMeal } from "@/app/friends/actions";
import { button } from "./styles";

export function PostMealButton({
  mealId,
  posted,
}: {
  mealId: string;
  posted: boolean;
}) {
  const [isPosted, setIsPosted] = useState(posted);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      if (isPosted) {
        await unpostMeal(mealId);
        setIsPosted(false);
      } else {
        await postMeal(mealId);
        setIsPosted(true);
      }
    } catch {
      setError("Couldn’t update that post. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-2">
      <button
        type="button"
        className={`${button} w-full ${isPosted ? "bg-card" : "bg-[#9be4be]"}`}
        disabled={busy}
        onClick={toggle}
      >
        {busy ? "Saving…" : isPosted ? "Posted to friends" : "Post to friends"}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
