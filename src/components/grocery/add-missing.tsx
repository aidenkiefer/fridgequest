"use client";

import { useState } from "react";
import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import { PixelImage } from "@/components/art/pixel-image";
import { addMissingFromRecipe } from "@/app/grocery/actions";
import { kitchenLocalDate } from "@/lib/recipes/snapshot-map";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const button = `${pixel.className} flex min-h-12 items-center justify-center gap-2 rounded-xl border-[3px] border-border px-3 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none`;

export function AddMissingButton({ recipeId }: { recipeId: string }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  return (
    <div className="grid gap-2">
      <button
        type="button"
        disabled={pending || added}
        className={`${button} bg-[#b6e6f7] disabled:opacity-70`}
        onClick={async () => {
          setPending(true);
          setMessage(null);
          const result = await addMissingFromRecipe(recipeId, kitchenLocalDate());
          setPending(false);
          if ("error" in result) {
            setMessage(result.error);
            if (result.error.includes("already on your grocery list")) setAdded(true);
            return;
          }
          setAdded(true);
        }}
      >
        <PixelImage src={`/art/ui-kit/actions/${added ? "step-check" : "add-to-list"}.png`} width={32} />
        {added ? "On grocery list" : pending ? "Adding…" : "Add missing to list"}
      </button>
      {added && (
        <Link href="/grocery" className={`${button} bg-[#ffd476]`}>
          Open grocery list
        </Link>
      )}
      {message && (
        <p role="alert" className="text-sm font-semibold text-accent">
          {message}
        </p>
      )}
    </div>
  );
}
