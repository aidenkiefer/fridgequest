"use client";

import { useState, useTransition, type ReactNode } from "react";
import { saveShop } from "@/app/admin/actions";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { button, card } from "@/components/friends/styles";
import { quietAction } from "@/components/kitchen-dialog";
import { SectionTitle } from "@/components/home/section-title";
import { LootBoxTile } from "@/components/shop/loot-box-art";
import type { Catalog, ShopPicks, ShopPlan } from "@/lib/admin/admin";
import type { CosmeticId } from "@/lib/quests/catalog";
import { AdminDialog, PieceArt, day, disclosure, field, notice, pieceName } from "./parts";
import { PieceGrid } from "./piece-grid";

const most = 12;
const weekday = { weekday: "short", year: undefined } as const;

/** The start of a later week or month, as a calendar date. */
function later(start: string, { days = 0, months = 0 }) {
  const [year, month, date] = start.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 + months, date + days, 12)).toISOString();
}

function Section({ id, title, ends, custom, onAutomatic, children }: {
  id: string;
  title: string;
  ends: string;
  custom: boolean;
  onAutomatic: () => void;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={`${card} grid gap-3 p-4`}>
      <SectionTitle id={id} title={title} />
      <p className="font-semibold">
        {custom ? "Your picks" : "Automatic picks"} until {ends}.
        {custom && <button type="button" className={`${quietAction} underline`} onClick={onAutomatic}>Use the automatic picks</button>}
      </p>
      {children}
    </section>
  );
}

function ComingUp({ entries }: { entries: { when: string; name: string }[] }) {
  return (
    <details>
      <summary className={disclosure}>Coming up automatically</summary>
      <ol className="grid gap-1 px-2">
        {entries.map(({ when, name }) => <li key={when}><span className="font-semibold">{when}:</span> {name}</li>)}
      </ol>
    </details>
  );
}

export function ShopEditor({ plan, catalog }: { plan: ShopPlan; catalog: Catalog }) {
  const [draft, setDraft] = useState<ShopPicks>(plan.picked);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, startSaving] = useTransition();
  const known = new Map(catalog.pieces.map((piece) => [piece.id, piece]));
  const boxes = catalog.boxes.filter((box) => box.ready);
  const pieces = draft.pieces ?? plan.auto.pieces ?? [];
  const onSale = draft.boxes ?? plan.auto.boxes ?? [];
  const set = catalog.sets.find(({ id }) => id === (draft.set ?? plan.auto.set));
  const changed = JSON.stringify(draft) !== JSON.stringify(plan.picked);
  /** The automatic boxes two by two, as the coming weeks sell them. */
  const nextBoxes = Array.from({ length: Math.ceil(plan.nextBoxes.length / 2) }, (_, i) => plan.nextBoxes.slice(i * 2, i * 2 + 2));
  const boxName = (id: string) => catalog.boxes.find((one) => one.id === id)?.name ?? "None";
  const setName = (id: string | null) => catalog.sets.find((one) => one.id === id)?.name ?? "None";

  function edit(change: Partial<ShopPicks>) {
    setMessage("");
    setDraft({ ...draft, ...change });
  }

  function save() {
    startSaving(async () => {
      try {
        setMessage((await saveShop(plan.weekStart, plan.monthStart, draft)).error ?? "The live shop is updated.");
      } catch {
        setMessage("Couldn’t reach the kitchen. Try again.");
      }
    });
  }

  const price = (id: CosmeticId) => (
    <span className="flex items-center justify-center gap-1 font-bold">{known.get(id)?.price} <CrumbsIcon /></span>
  );

  return (
    <div className="grid gap-4">
      <Section id="weekly-offers" title="Weekly offers" ends={day(plan.weekEndsAt, weekday)} custom={draft.pieces !== null} onAutomatic={() => edit({ pieces: null })}>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {pieces.map((id) => (
            <li key={id} className="grid min-w-0 content-start gap-1 text-center">
              <PieceArt id={id} rarity={known.get(id)?.rarity ?? "common"} />
              <span className="text-xs leading-tight font-semibold">{pieceName(id)}</span>
              {price(id)}
              <button type="button" aria-label={`Remove ${pieceName(id)}`} className={`${quietAction} justify-center`} disabled={saving}
                onClick={() => edit({ pieces: pieces.filter((one) => one !== id) })}>
                Remove
              </button>
            </li>
          ))}
        </ul>
        <button type="button" aria-haspopup="dialog" className={`${button} bg-card`} disabled={saving || pieces.length >= most} onClick={() => setAdding(true)}>
          Add a piece
        </button>
      </Section>

      <Section id="weekly-box" title="Loot boxes" ends={day(plan.weekEndsAt, weekday)} custom={draft.boxes !== null} onAutomatic={() => edit({ boxes: null })}>
        {onSale.map((id, place) => (
          <div key={place} className="grid grid-cols-[5rem_1fr] items-center gap-3">
            <span className="grid aspect-square place-items-center overflow-hidden rounded-xl border-[3px] border-border bg-[#e4d4f4]">
              <LootBoxTile id={id} className="w-[86%]" />
            </span>
            <select aria-label={`Loot box ${place + 1} on sale`} className={field} value={id} disabled={saving}
              onChange={(event) => edit({ boxes: onSale.map((one, i) => (i === place ? event.target.value : one)) })}>
              {boxes.filter((box) => box.id === id || !onSale.includes(box.id)).map((box) => <option key={box.id} value={box.id}>{box.name}</option>)}
            </select>
          </div>
        ))}
        <ComingUp entries={nextBoxes.map((pair, i) => ({ when: day(later(plan.weekStart, { days: 7 * (i + 1) }), weekday), name: pair.map(boxName).join(" and ") }))} />
      </Section>

      <Section id="monthly-set" title="Legendary set" ends={day(plan.monthEndsAt, weekday)} custom={draft.set !== null} onAutomatic={() => edit({ set: null })}>
        <div className="grid grid-cols-[5rem_5rem_1fr] items-center gap-3">
          {set?.items.map((id) => (
            <div key={id} className="grid gap-1"><PieceArt id={id} rarity={known.get(id)?.rarity ?? "legendary"} />{price(id)}</div>
          ))}
          <select aria-label="Legendary set on sale" className={`${field} col-span-3 sm:col-span-1 sm:col-start-3`} value={draft.set ?? ""} disabled={saving} onChange={(event) => edit({ set: event.target.value || null })}>
            <option value="">Automatic ({setName(plan.auto.set)})</option>
            {catalog.sets.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
        <ComingUp entries={plan.nextSets.map((id, i) => ({ when: day(later(plan.monthStart, { months: i + 1 }), { day: undefined }), name: setName(id) }))} />
      </Section>

      <div className={`${card} grid gap-3 p-4`}>
        <p>Updating changes what players see right away. The reset times and later weeks stay the same.</p>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className={`${button} bg-[#9be4be]`} disabled={!changed || saving || !pieces.length} onClick={save}>
            {saving ? "Updating…" : "Update live shop"}
          </button>
          <button type="button" className={`${button} bg-card`} disabled={!changed || saving} onClick={() => edit(plan.picked)}>Discard changes</button>
        </div>
        <p role="status" className={notice}>{message || (pieces.length ? changed && !saving ? "You have changes that aren’t live yet." : "" : "Add at least one weekly piece.")}</p>
      </div>

      {adding && (
        <AdminDialog title="Add a piece" onClose={() => setAdding(false)}>
          <PieceGrid
            pieces={catalog.pieces.filter(({ id, starter }) => !starter && !pieces.includes(id))}
            onPick={(id) => {
              edit({ pieces: [...pieces, id] });
              setAdding(false);
            }}
          />
        </AdminDialog>
      )}
    </div>
  );
}
