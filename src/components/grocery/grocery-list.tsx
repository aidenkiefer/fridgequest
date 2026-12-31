"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import {
  removeGroceryItem,
  shareGroceryList,
  stockGroceryItem,
} from "@/app/grocery/actions";
import { KitchenOptions, quietAction } from "@/components/kitchen-dialog";
import { PixelImage } from "@/components/art/pixel-image";
import skin from "@/components/art/pixel-button.module.css";
import { AddGroceryItem } from "./add-item";
import { IngredientIcon } from "@/components/pantry/pixel-art";
import { useUnitSystem } from "@/components/units/measure";
import { formatMeasure } from "@/lib/recipes/measures";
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
  const [pending, setPending] = useState<{ id: string; kind: "stock" | "remove" } | null>(null);
  const system = useUnitSystem();
  const heading = useRef<HTMLHeadingElement>(null);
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

  async function changeItem(item: GroceryLine, kind: "stock" | "remove") {
    setPending({ id: item.id, kind });
    setNotice(null);
    try {
      const result = await (kind === "stock" ? stockGroceryItem(item.id) : removeGroceryItem(item.id));
      if ("error" in result) {
        setNotice(result.error);
      } else {
        setNotice(kind === "stock" ? `${item.name} moved to the pantry.` : `${item.name} removed from the list.`);
        heading.current?.focus({ preventScroll: true });
      }
    } catch {
      setNotice("Couldn’t update your list. Try again.");
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="grid gap-4 pb-2">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 ref={heading} tabIndex={-1} className={`${pixel.className} text-4xl`}>Grocery list</h1>
        <div className="flex flex-wrap items-center gap-2">
          <AddGroceryItem />
          <KitchenOptions label="List options">
            <Link href="/recipes" className={quietAction}>Recipes</Link>
            <Link href="/pantry" className={quietAction}>Pantry</Link>
            <button
              type="button"
              className={`${button} bg-[#ffd476]`}
              onClick={() => copy(groceryListText(items, system), "List copied.")}
            >
              <PixelImage src="/art/ui-kit/actions/copy-code.png" width={32} /> Copy list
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
              <PixelImage src="/art/ui-kit/actions/copy-code.png" width={32} /> Copy share link
            </button>
            <p role="status" className="text-sm font-semibold empty:hidden">{notice}</p>
          </KitchenOptions>
        </div>
      </header>
      {notice && (
        <p role="status" className="text-sm font-semibold">
          {notice}
        </p>
      )}

      {items.length === 0 ? (
        <div className={`${panel} grid justify-items-center gap-3 px-6 py-10 text-center`}>
          <PixelImage src="/art/ui-kit/empty/empty-grocery.png" width={128} />
          <p>Your grocery list is empty.</p>
          <Link href="/recipes" className={`${button} bg-[#ffd476]`}>
            Find a recipe
          </Link>
        </div>
      ) : (
        <ul className="tablet-grocery-items grid gap-3">
          {items.map((item) => (
            <li key={item.id} className={`${panel} flex items-center gap-3 p-3`}>
              <IngredientIcon id={item.iconKey} name={item.name} />
              <div className="min-w-0 flex-1">
                <p className="font-bold wrap-anywhere">{item.name}</p>
                <p className="text-sm font-semibold text-muted">
                  {formatMeasure(item.quantity, item.unit, system, item.ingredientId)}
                </p>
              </div>
              <button
                type="button"
                className={`${skin.button} ${skin.icon}`}
                disabled={Boolean(pending)}
                aria-label={`Move ${item.name} into the pantry`}
                onClick={() => void changeItem(item, "stock")}
              >
                <PixelImage src="/art/ui-kit/actions/move-to-pantry.png" width={32} />
              </button>
              <KitchenOptions label={`Options for ${item.name}`}>
                <button
                  type="button"
                  className={`${button} bg-card px-3`}
                  disabled={Boolean(pending)}
                  onClick={() => void changeItem(item, "remove")}
                >
                  Remove
                </button>
                <p role="status" className="text-sm empty:hidden">{notice}</p>
              </KitchenOptions>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
