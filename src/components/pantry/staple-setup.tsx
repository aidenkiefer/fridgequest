"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { saveStaples } from "@/app/pantry/setup/actions";
import type { StapleOption } from "@/lib/pantry/staples";

const button =
  "min-h-12 w-full rounded-xl border-[3px] border-border bg-[#ffad6b] px-4 py-2 font-bold shadow-[0_4px_0_var(--border)] active:translate-y-1 active:shadow-none disabled:opacity-70";
const secondary =
  "min-h-12 w-full rounded-xl border-[3px] border-border bg-card px-4 py-2 font-bold shadow-[0_4px_0_var(--border)] active:translate-y-1 active:shadow-none";

export function StapleSetup({
  staples,
  ownedIds,
}: {
  staples: StapleOption[];
  ownedIds: string[];
}) {
  const owned = useMemo(() => new Set(ownedIds), [ownedIds]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [quantities, setQuantities] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      staples.map((staple) => [staple.id, String(staple.defaultQuantity)]),
    ),
  );
  const [feedback, submit, pending] = useActionState(saveStaples, null);
  const chosen = staples.filter(
    (staple) => selected[staple.id] && !owned.has(staple.id),
  );
  const remaining = staples.filter((staple) => !owned.has(staple.id));

  return (
    <form action={submit} className="space-y-4">
      <ul className="grid gap-3 sm:grid-cols-2">
        {staples.map((staple) => {
          const already = owned.has(staple.id);
          const checked = Boolean(selected[staple.id]);
          return (
            <li
              key={staple.id}
              className="rounded-2xl border-[3px] border-border bg-background p-3 shadow-[3px_3px_0_var(--border)]"
            >
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  name="staple"
                  value={staple.id}
                  className="mt-1 size-5 accent-[var(--accent)]"
                  checked={already ? false : checked}
                  disabled={already || pending}
                  onChange={(event) =>
                    setSelected((current) => ({
                      ...current,
                      [staple.id]: event.target.checked,
                    }))
                  }
                />
                <span className="flex-1">
                  <span className="block font-bold">{staple.name}</span>
                  <span className="text-sm text-muted">
                    {already
                      ? "Already in your pantry"
                      : `Usually kept in ${staple.unit}`}
                  </span>
                </span>
              </label>
              <label className="mt-3 block text-sm font-semibold">
                Amount ({staple.unit})
                <input
                  className="mt-1 min-h-11 w-full rounded-xl border-2 border-border bg-card px-3 font-normal focus:outline-3 focus:outline-offset-2 focus:outline-border disabled:opacity-60"
                  type="number"
                  name={`quantity-${staple.id}`}
                  min={staple.unit === "count" ? 1 : 0.1}
                  step={staple.unit === "count" ? 1 : "any"}
                  inputMode="decimal"
                  value={quantities[staple.id] ?? ""}
                  disabled={already || !checked || pending}
                  onChange={(event) =>
                    setQuantities((current) => ({
                      ...current,
                      [staple.id]: event.target.value,
                    }))
                  }
                  required={checked && !already}
                />
              </label>
            </li>
          );
        })}
      </ul>
      {feedback && "error" in feedback && <p role="alert">{feedback.error}</p>}
      {remaining.length === 0 ? (
        <p role="status">Every starter staple is already in your pantry.</p>
      ) : (
        <button
          type="submit"
          className={button}
          disabled={pending || chosen.length === 0}
        >
          {pending
            ? "Saving staples…"
            : chosen.length === 0
              ? "Choose staples to save"
              : `Save ${chosen.length} staple${chosen.length === 1 ? "" : "s"}`}
        </button>
      )}
      <Link href="/pantry" className={`${secondary} inline-flex items-center justify-center`}>
        Skip for now
      </Link>
    </form>
  );
}
