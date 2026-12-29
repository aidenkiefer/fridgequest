"use client";

import { useState } from "react";
import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import {
  removeGroceryItem,
  shareGroceryList,
  stockGroceryItem,
} from "@/app/grocery/actions";
import { IngredientIcon } from "@/components/pantry/pixel-art";
import { groceryListText, type GroceryLine } from "@/lib/grocery/list";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const panel = "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";
const button = `${pixel.className} flex min-h-12 items-center justify-center gap-2 rounded-xl border-[3px] border-border px-3 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none`;

export function GroceryList({
  items,
  shareToken,
}: {
  items: readonly GroceryLine[];
  shareToken: string | null;
}) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [token, setToken] = useState(shareToken);

  async function copy(text: string, ok: string) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(ok);
    } catch {
      setNotice("Copy failed. Select the list and copy it yourself.");
    }
  }

  return (
    <section className="grid gap-4 pb-2">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={`${pixel.className} text-4xl`}>Grocery list</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/recipes" className={`${button} bg-card`}>
            Recipes
          </Link>
          <Link href="/pantry" className={`${button} bg-[#abebc8]`}>
            Pantry
          </Link>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={`${button} bg-[#ffd476]`}
          onClick={() => copy(groceryListText(items), "List copied.")}
        >
          Copy list
        </button>
        <button
          type="button"
          className={`${button} bg-[#b6e6f7]`}
          onClick={async () => {
            const result = token
              ? { ok: true as const, token }
              : await shareGroceryList();
            if ("error" in result) {
              setNotice(result.error);
              return;
            }
            const next = result.token ?? token;
            if (!next) {
              setNotice("We couldn’t make a share link. Please try again.");
              return;
            }
            setToken(next);
            const url = `${window.location.origin}/grocery/share/${next}`;
            await copy(url, "Share link copied.");
          }}
        >
          Copy share link
        </button>
      </div>
      {notice && (
        <p role="status" className="text-sm font-semibold">
          {notice}
        </p>
      )}

      {items.length === 0 ? (
        <div className={`${panel} grid justify-items-center gap-3 px-6 py-10 text-center`}>
          <p>Your grocery list is empty.</p>
          <Link href="/recipes" className={`${button} bg-[#ffd476]`}>
            Find a recipe
          </Link>
        </div>
      ) : (
        <ul className="tablet-grocery-items grid gap-3">
          {items.map((item) => (
            <li key={item.id} className={`${panel} flex items-center gap-3 p-3`}>
              <label className="flex min-h-12 min-w-12 items-center justify-center">
                <input
                  type="checkbox"
                  className="size-6 accent-[#246842]"
                  checked={false}
                  disabled={pendingId === item.id}
                  aria-label={`Move ${item.name} into the pantry`}
                  onChange={async () => {
                    setPendingId(item.id);
                    setNotice(null);
                    const result = await stockGroceryItem(item.id);
                    setPendingId(null);
                    if ("error" in result) setNotice(result.error);
                  }}
                />
              </label>
              <IngredientIcon id={item.iconKey} name={item.name} />
              <div className="min-w-0 flex-1">
                <p className="font-bold wrap-anywhere">{item.name}</p>
                <p className="text-sm font-semibold text-muted">
                  {item.quantity} {item.unit}
                </p>
              </div>
              <button
                type="button"
                className={`${button} bg-card px-3`}
                disabled={pendingId === item.id}
                onClick={async () => {
                  setPendingId(item.id);
                  setNotice(null);
                  const result = await removeGroceryItem(item.id);
                  setPendingId(null);
                  if ("error" in result) setNotice(result.error);
                }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
