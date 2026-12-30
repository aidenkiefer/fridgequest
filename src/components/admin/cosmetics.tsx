"use client";

import { useState } from "react";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { button } from "@/components/friends/styles";
import { boxesWith, odds, pieceLook, shapeName, slotNames, type Catalog, type CatalogPiece, type Player } from "@/lib/admin/admin";
import { cosmetics } from "@/lib/quests/catalog";
import { AdminDialog, PieceArt, RarityTag, notice, pieceName } from "./parts";
import { PieceGrid } from "./piece-grid";
import { SendGift } from "./send-gift";

function Details({ piece, catalog }: { piece: CatalogPiece; catalog: Catalog }) {
  const { colors, pattern } = pieceLook(piece.id);
  const boxes = boxesWith(catalog.boxes, piece.id);
  const set = catalog.sets.find(({ items }) => items.includes(piece.id));
  const facts = [
    ["Cost", piece.starter ? "Free for everyone" : <span key="cost" className="inline-flex items-center gap-1.5">{piece.price} <CrumbsIcon /></span>],
    ["Kind", slotNames[cosmetics[piece.id].slot]],
    ["Shape", shapeName(piece.shape)],
    ...(pattern ? [["Pattern", pattern]] : []),
    ["Colors", (
      <span key="colors" className="flex flex-wrap gap-1">
        {colors.map((color) => (
          <span key={color} title={color} className="size-6 rounded-md border-2 border-border" style={{ background: color }}>
            <span className="sr-only">{color}</span>
          </span>
        ))}
      </span>
    )],
    ["Weekly shop", piece.inRotation ? "In the rotation" : "Only if you add it"],
    ...(set ? [["Legendary set", set.name]] : []),
    ["Loot boxes", boxes.length ? boxes.map((box) => `${box.name} (${odds(box.perThousand)})`).join(", ") : "None on sale"],
  ] as const;
  return (
    <div className="grid grid-cols-[7rem_1fr] items-start gap-4">
      <div className="grid justify-items-center gap-2"><PieceArt id={piece.id} rarity={piece.rarity} /><RarityTag rarity={piece.rarity} /></div>
      <dl className="grid gap-2">
        {facts.map(([label, value]) => (
          <div key={String(label)}><dt className="text-sm font-semibold text-muted">{label}</dt><dd className="font-bold">{value}</dd></div>
        ))}
      </dl>
    </div>
  );
}

export function Cosmetics({ catalog, players }: { catalog: Catalog; players: readonly Player[] }) {
  const [open, setOpen] = useState<CatalogPiece | null>(null);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <section aria-label="Cosmetics" className="grid gap-3">
      <p role="status" className={notice}>{message}</p>
      <PieceGrid
        pieces={catalog.pieces}
        onPick={(id) => {
          setMessage("");
          setSending(false);
          setOpen(catalog.pieces.find((piece) => piece.id === id) ?? null);
        }}
      />
      {open && (
        <AdminDialog title={pieceName(open.id)} onClose={() => setOpen(null)}>
          <Details piece={open} catalog={catalog} />
          {open.starter ? <p>Every chef already has this one.</p> : sending ? (
            <SendGift
              item={{ kind: "piece", id: open.id }}
              name={pieceName(open.id)}
              players={players}
              onSent={(text) => {
                setOpen(null);
                setMessage(text);
              }}
            />
          ) : (
            <button type="button" className={`${button} bg-[#9be4be]`} onClick={() => setSending(true)}>Send to player</button>
          )}
        </AdminDialog>
      )}
    </section>
  );
}
