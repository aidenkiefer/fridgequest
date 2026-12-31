"use client";

import { useState } from "react";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { button, card } from "@/components/friends/styles";
import { quietAction } from "@/components/kitchen-dialog";
import { LootBoxTile } from "@/components/shop/loot-box-art";
import { odds, type CatalogBox, type Player } from "@/lib/admin/admin";
import { averagePrize, newSpread, type OddsSpread, type OddsTemplate } from "@/lib/admin/odds";
import { OddsForm } from "./odds-form";
import { AdminDialog, PieceArt, RarityTag, Spread, disclosure, notice, pieceName } from "./parts";
import { SendGift } from "./send-gift";

function Contents({ box }: { box: CatalogBox }) {
  return (
    <>
      <p className="flex items-center gap-2 font-semibold">{box.price} <CrumbsIcon /> for one piece</p>
      {box.chances.map(({ rarity, perThousand, items }) => (
        <section key={rarity} aria-label={rarity} className="grid gap-2">
          <h3 className="flex flex-wrap items-center gap-2 font-semibold">
            <RarityTag rarity={rarity} /> {odds(perThousand)}
            <span className="text-sm text-muted">{items.length} {items.length === 1 ? "piece" : `pieces, ${odds(perThousand / items.length)} each`}</span>
          </h3>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {items.map((id) => (
              <li key={id} className="min-w-0">
                <PieceArt id={id} rarity={rarity} />
                <p className="mt-1 text-center text-xs leading-tight font-semibold">{pieceName(id)}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

type View = "contents" | "send";
const option = "min-h-11 cursor-pointer rounded-lg border-2 border-border px-1 text-sm font-bold hover:brightness-105";

export function LootBoxes({ boxes, players, templates, prices }: {
  boxes: readonly CatalogBox[];
  players: readonly Player[];
  templates: readonly OddsTemplate[];
  prices: OddsSpread;
}) {
  const [menu, setMenu] = useState<string | null>(null);
  const [open, setOpen] = useState<{ box: CatalogBox; view: View } | null>(null);
  const [editing, setEditing] = useState<OddsTemplate | null>(null);
  const [message, setMessage] = useState("");
  const retired = boxes.filter((box) => !box.ready);
  const show = (box: CatalogBox, view: View) => {
    setMessage("");
    setOpen({ box, view });
  };

  const done = (text: string) => {
    setOpen(null);
    setEditing(null);
    setMenu(null);
    setMessage(text);
  };

  return (
    <section aria-label="Loot boxes" className="grid gap-3">
      <p role="status" className={notice}>{message}</p>
      <ul className="grid grid-cols-2 items-start gap-3 sm:grid-cols-3">
        {boxes.filter((box) => box.ready).map((box) => (
          <li
            key={box.id}
            className={`${card} min-w-0 overflow-hidden`}
            onKeyDown={(event) => {
              if (event.key === "Escape") setMenu(null);
            }}
          >
            <button
              type="button"
              aria-expanded={menu === box.id}
              className="grid w-full cursor-pointer justify-items-center gap-1 bg-[#e4d4f4] p-3 focus-visible:-outline-offset-4"
              onClick={() => setMenu(menu === box.id ? null : box.id)}
            >
              <LootBoxTile id={box.id} className="w-3/4" />
              <span className="leading-tight font-bold">{box.name}</span>
            </button>
            {menu === box.id && (
              <div className="grid gap-2 border-t-[3px] border-border p-2">
                <button type="button" aria-haspopup="dialog" className={`${option} bg-card`} onClick={() => show(box, "contents")}>See contents</button>
                <button type="button" aria-haspopup="dialog" className={`${option} bg-[#9be4be]`} onClick={() => show(box, "send")}>Send to player</button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <section aria-labelledby="odds-title" className="mt-4 grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="odds-title" className="font-[family-name:var(--font-display)] text-3xl leading-none">Odds templates</h2>
          <button type="button" aria-haspopup="dialog" className={`${button} bg-[#9be4be]`}
            onClick={() => {
              setMessage("");
              setEditing({ id: crypto.randomUUID(), name: "", spread: newSpread() });
            }}>
            New odds
          </button>
        </div>
        <p>Pick one when you send boxes to a player, and it applies to those boxes only. Every other box has the standard odds.</p>
        {!templates.length && <p className="font-semibold">No templates yet.</p>}
        {templates.length > 0 && <ul className={`${card} divide-y-2 divide-border/15`}>
          {templates.map((template) => (
            <li key={template.id} className="grid gap-2 p-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="min-w-0 pt-2 text-lg leading-tight font-bold wrap-anywhere">{template.name}</h3>
                <button type="button" aria-haspopup="dialog" aria-label={`Edit ${template.name}`} className={`${quietAction} underline`}
                  onClick={() => {
                    setMessage("");
                    setEditing(template);
                  }}>
                  Edit
                </button>
              </div>
              <Spread spread={template.spread} />
              <p className="text-sm font-semibold text-muted">
                Average prize worth {averagePrize(template.spread, prices)} Crumbs
              </p>
            </li>
          ))}
        </ul>}
      </section>
      {retired.length > 0 && (
        <details>
          <summary className={disclosure}>Retired versions ({retired.length})</summary>
          <p>These are off sale. Boxes that players saved still open with these odds.</p>
          <ul>
            {retired.map((box) => (
              <li key={box.id}>
                <button type="button" aria-haspopup="dialog" className={quietAction} onClick={() => show(box, "contents")}>
                  {box.name} ({box.id})
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
      {open && (
        <AdminDialog title={open.view === "send" ? `Send ${open.box.name}` : open.box.name} onClose={() => setOpen(null)}>
          {open.view === "contents" ? <Contents box={open.box} /> : (
            <SendGift
              item={{ kind: "box", id: open.box.id }}
              name={open.box.name}
              players={players}
              templates={templates}
              onSent={done}
            />
          )}
        </AdminDialog>
      )}
      {editing && (
        <OddsForm key={editing.id} template={editing} isNew={!templates.some(({ id }) => id === editing.id)} prices={prices}
          onClose={() => setEditing(null)} onDone={done} />
      )}
    </section>
  );
}
