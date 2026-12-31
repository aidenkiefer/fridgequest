"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { addPantryItem, removePantryItem } from "@/app/pantry/actions";
import { IngredientTagChips } from "@/components/tags/tag-chips";
import { useUnitSystem } from "@/components/units/measure";
import { formatMeasure } from "@/lib/recipes/measures";
import { stockKey, type ChecklistLine, type PantryLot } from "@/lib/recipes/matching";
import type { IngredientTags } from "@/lib/tags/types";

type Line = ChecklistLine & { tags?: IngredientTags | null };

/** Pantry lots added from this page, by line, so a tick can be taken back. */
export type AddedLots = Readonly<Record<string, { id: string; lot: PantryLot }>>;

const row = "flex min-h-12 items-center gap-3 rounded-lg px-3 py-2";
const box = "grid size-6 shrink-0 place-items-center rounded-md border-2 border-border";

function Tick() {
  return (
    <svg width="14" height="14" viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden>
      <path fill="currentColor" d="M6 1h1v2H6v1H5v1H4v1H2V5H1V4H0V3h1v1h1v1h1V4h1V3h1V2h1z" />
    </svg>
  );
}

/**
 * Ingredients the pantry covers are ticked. Ticking any other adds the missing
 * amount to the pantry, and unticking it removes that same lot again.
 */
export function IngredientChecklist({
  lines,
  names,
  added,
  onAdded,
  fixture = false,
}: {
  lines: readonly Line[];
  names: Readonly<Record<string, string>>;
  added: AddedLots;
  onAdded: Dispatch<SetStateAction<AddedLots>>;
  fixture?: boolean;
}) {
  const system = useUnitSystem();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function have(line: Line) {
    const { ingredientId, customKey, unit, missing: quantity } = line;
    const identity =
      ingredientId === null
        ? { ingredient_id: null, custom_name: line.name, custom_category: null }
        : { ingredient_id: ingredientId, custom_name: null, custom_category: null };
    const result = fixture
      ? { item: { id: "fixture" } }
      : await addPantryItem({
          ...identity,
          quantity,
          unit,
          expires_on: null,
          recipe_usage: "ingredient",
        });
    if ("error" in result) return setError(result.error);
    const lot = { ingredientId, customKey, unit, quantity };
    onAdded((current) => ({ ...current, [stockKey(line)]: { id: result.item.id, lot } }));
    setMessage(`Added ${formatMeasure(quantity, unit, system, ingredientId)} ${line.name} to your pantry. Untick it to undo.`);
  }

  async function undo(line: Line) {
    const result = fixture ? { ok: true } : await removePantryItem(added[stockKey(line)].id);
    if ("error" in result) return setError(result.error);
    onAdded((current) => {
      const next = { ...current };
      delete next[stockKey(line)];
      return next;
    });
    setMessage(`Took ${line.name} back out of your pantry.`);
  }

  async function toggle(line: Line) {
    if (busy) return;
    setBusy(stockKey(line));
    setError("");
    setMessage("");
    try {
      await (added[stockKey(line)] ? undo(line) : have(line));
    } catch {
      setError("Couldn’t update your pantry. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  const list = (ids: readonly string[]) => ids.flatMap((id) => names[id] ?? []).join(", ");
  const notes = lines.filter(({ tags }) => tags);

  return (
    <>
      <ul className="grid gap-2">
        {lines.map((line) => {
          const key = stockKey(line);
          const mine = Boolean(added[key]);
          const total = formatMeasure(line.quantity, line.unit, system, line.ingredientId);
          if (!mine && !line.missing) {
            return (
              <li key={key} className={`${row} bg-[#d9f6e6]`}>
                <span className={`${box} bg-[#89dfaf]`}>
                  <Tick />
                </span>
                <span className="min-w-0 flex-1 wrap-anywhere">
                  {line.name}
                  <span className="sr-only">, in your pantry</span>
                </span>
                <strong>{total}</strong>
              </li>
            );
          }
          return (
            <li key={key}>
              <label
                className={`${row} relative has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#275e92] ${mine ? "bg-[#d9f6e6]" : "bg-[#ffe2bb]"}`}
              >
                <input
                  type="checkbox"
                  // Covers the row, so the whole row is the native control.
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                  checked={mine}
                  // Not disabled while saving, which would drop keyboard focus.
                  aria-disabled={busy !== null}
                  onChange={() => toggle(line)}
                />
                <span className={`${box} ${mine ? "bg-[#89dfaf]" : "bg-card"}`} aria-hidden>
                  {mine && <Tick />}
                </span>
                <span className="min-w-0 flex-1 wrap-anywhere">
                  {line.name}
                  <span className="block text-sm font-semibold text-muted">
                    {busy === key
                      ? "Saving…"
                      : mine
                        ? "Added to your pantry"
                        : line.available
                          ? `I have it · ${formatMeasure(line.missing, line.unit, system, line.ingredientId)} short`
                          : "I have it"}
                  </span>
                </span>
                <strong>{total}</strong>
              </label>
            </li>
          );
        })}
      </ul>
      <p role="status" className="text-sm font-semibold text-muted empty:hidden">
        {message}
      </p>
      {error && (
        <p role="alert" className="text-sm font-semibold text-accent">
          {error}
        </p>
      )}
      {notes.length > 0 && (
        <details>
          <summary className="min-h-11 cursor-pointer content-center font-bold underline underline-offset-4">
            Flavors, pairings and swaps
          </summary>
          <ul className="mt-2 grid gap-3">
            {notes.map((line) => (
              <li key={stockKey(line)} className="grid gap-1">
                <strong>{line.name}</strong>
                <IngredientTagChips tags={line.tags!} compact />
                {list(line.tags!.pairs) && (
                  <p className="text-sm">Goes with {list(line.tags!.pairs)}</p>
                )}
                {list(line.tags!.swaps) && (
                  <p className="text-sm">Swap for {list(line.tags!.swaps)}</p>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
