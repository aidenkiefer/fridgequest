"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import { buyCosmetic, equipCosmetics, loadBoard } from "@/app/quests/actions";
import { kitchenTimeZone } from "@/lib/quests/board";
import { ChefAvatar } from "@/components/profile/chef-avatar";
import type { QuestBoard } from "@/lib/quests/board";
import { cosmetics, currencyName, type CosmeticId } from "@/lib/quests/catalog";
import type { Chef } from "@/lib/profile/chef";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const card =
  "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";
const button = `${pixel.className} inline-flex min-h-12 items-center justify-center rounded-xl border-[3px] border-border px-4 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none disabled:opacity-50`;

export function CosmeticShop({
  board,
  chef,
  onBoard,
}: {
  board: QuestBoard;
  chef: Chef;
  onBoard: (board: QuestBoard) => void;
}) {
  const [look, setLook] = useState(board.equipped);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const preview = { ...chef, ...look };
  const background = cosmetics[look.background];
  const fill = background.slot === "background" ? background.fill : "#bcf1df";

  function buy(id: CosmeticId) {
    startTransition(async () => {
      const result = await buyCosmetic(id);
      setMessage(result.error ?? "Cosmetic unlocked!");
      const next = await loadBoard(kitchenTimeZone());
      if (next) onBoard(next);
    });
  }

  function wear(next: typeof look) {
    setLook(next);
    startTransition(async () => {
      const result = await equipCosmetics(next);
      setMessage(result.error ?? "Look saved!");
      const boardNow = await loadBoard(kitchenTimeZone());
      if (boardNow) onBoard(boardNow);
    });
  }

  return (
    <section className="mx-auto grid w-full max-w-3xl gap-4">
      <header className={`${card} flex flex-wrap items-center justify-between gap-3 bg-[#ffe9a0] p-4`}>
        <div>
          <p className="font-mono text-sm font-bold tracking-widest text-muted uppercase">
            Weekly shop
          </p>
          <h1 className={`${pixel.className} text-4xl`}>Cosmetics</h1>
        </div>
        <p className={`${pixel.className} rounded-xl border-[3px] border-border bg-card px-3 py-2 text-2xl`}>
          {board.crumbs} {currencyName}
        </p>
      </header>

      <div
        className="grid min-h-56 place-items-center rounded-2xl border-[3px] border-border p-4"
        style={{ background: fill }}
      >
        <ChefAvatar chef={preview} className="h-40 w-auto" />
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {board.shop.map((item) => (
          <li key={item.id}>
            <article className={`${card} grid gap-3 p-4`}>
              <h2 className="text-lg font-bold">{item.name}</h2>
              <p className="text-sm font-semibold text-muted">
                {item.owned ? "Owned" : `${item.price} ${currencyName}`}
              </p>
              {item.owned ? (
                <button
                  type="button"
                  className={`${button} bg-[#9be4be]`}
                  disabled={pending}
                  onClick={() =>
                    wear({ ...look, [item.slot]: item.id })
                  }
                >
                  Wear
                </button>
              ) : (
                <button
                  type="button"
                  className={`${button} bg-[#ffbf69]`}
                  disabled={pending || board.crumbs < item.price}
                  onClick={() => buy(item.id)}
                >
                  Unlock
                </button>
              )}
            </article>
          </li>
        ))}
      </ul>

      <section className={`${card} grid gap-3 p-4`}>
        <h2 className={`${pixel.className} text-3xl`}>Owned</h2>
        <div className="grid gap-2 sm:grid-cols-3">
          {(["apron", "hat", "background"] as const).map((slot) => (
            <label key={slot} className="grid gap-1 font-bold capitalize">
              {slot}
              <select
                className="min-h-11 rounded-lg border-2 border-border bg-[#fffdf5] px-2 font-normal"
                value={look[slot]}
                disabled={pending}
                onChange={(event) =>
                  wear({ ...look, [slot]: event.target.value as CosmeticId })
                }
              >
                {board.owned
                  .filter((id) => cosmetics[id].slot === slot)
                  .map((id) => (
                    <option key={id} value={id}>
                      {cosmetics[id].name}
                    </option>
                  ))}
              </select>
            </label>
          ))}
        </div>
      </section>

      <p role="status" className="min-h-6 text-center font-semibold">
        {pending ? "Saving…" : message}
      </p>
      <p className="text-center">
        <Link href="/quests" className="font-semibold underline underline-offset-4">
          Back to quests
        </Link>
      </p>
    </section>
  );
}
