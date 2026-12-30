import Link from "next/link";
import { cosmetics, currencyName, type CosmeticId } from "@/lib/quests/catalog";
import { percent, type LootBox } from "@/lib/quests/loot-box";
import { LootBoxSplash } from "./loot-box-art";

/** This week's box, with every chance and piece listed before anyone pays. */
export function LootBoxCard({
  box,
  owned,
  saved,
  disabled,
  headingClass,
  cardClass,
  buttonClass,
  onOpen,
  onSave,
}: {
  box: LootBox;
  owned: readonly CosmeticId[];
  /** Paid boxes still waiting in the inventory. */
  saved: number;
  disabled: boolean;
  headingClass: string;
  cardClass: string;
  buttonClass: string;
  onOpen: () => void;
  onSave: () => void;
}) {
  return (
    <section className={`${cardClass} grid gap-3 bg-[#ffe9a0] p-4 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-x-5`}>
      <LootBoxSplash id={box.id} className="max-w-none justify-self-center" />
      <div className="grid gap-3">
        <div>
          <p className="font-mono text-sm font-bold tracking-widest text-muted uppercase">This week’s loot box</p>
          <h2 className={`${headingClass} text-3xl`}>{box.name}</h2>
          <p className="font-semibold">One surprise piece. You may get one you already own. Pieces and unopened boxes make good gifts.</p>
        </div>
        <button type="button" className={`${buttonClass} bg-[#ffbf69]`} disabled={disabled} onClick={onOpen}>
          Open for {box.price} {currencyName}
        </button>
        <button type="button" className={`${buttonClass} bg-card`} disabled={disabled} onClick={onSave}>
          Buy and save for {box.price} {currencyName}
        </button>
        {saved > 0 && (
          <p className="font-semibold">
            <Link href="/profile#inventory" className="inline-flex min-h-11 items-center underline underline-offset-4">
              {saved} unopened {saved === 1 ? "box" : "boxes"} in your inventory
            </Link>
          </p>
        )}
      </div>
      <details className="sm:col-span-2">
        <summary className="min-h-11 cursor-pointer content-center font-bold underline underline-offset-4">
          Chances and what’s inside
        </summary>
        <dl className="mt-2 grid gap-3">
          {box.chances.map(({ rarity, perThousand, items }) => (
            <div key={rarity} className="rounded-lg border-2 border-border bg-card p-3">
              <dt className="font-bold capitalize">
                {rarity} · {percent(perThousand)}
              </dt>
              <dd className="text-sm">
                <p className="font-semibold text-muted">
                  {items.length === 1 ? "1 piece" : `${items.length} pieces, ${percent(perThousand / items.length)} each`}
                </p>
                <ul className="mt-1 list-inside list-disc sm:columns-2">
                  {items.map((id) => (
                    <li key={id}>
                      {cosmetics[id].name}
                      {owned.includes(id) && " (owned)"}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}
