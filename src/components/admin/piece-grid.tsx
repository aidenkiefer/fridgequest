"use client";

import { useState } from "react";
import { shapeName, slotNames, type CatalogPiece } from "@/lib/admin/admin";
import { cosmetics, type CosmeticId } from "@/lib/quests/catalog";
import { boxRarities } from "@/lib/quests/loot-box";
import { PieceArt, RarityTag, field, pieceName } from "./parts";

/** Every piece in sections by rarity, with a search. */
export function PieceGrid({ pieces, onPick }: { pieces: readonly CatalogPiece[]; onPick: (id: CosmeticId) => void }) {
  const [search, setSearch] = useState("");
  const [slot, setSlot] = useState("");
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = pieces.filter(({ id, shape }) => {
    const label = `${pieceName(id)} ${shapeName(shape)}`.toLowerCase();
    return (!slot || cosmetics[id].slot === slot) && words.every((word) => label.includes(word));
  });

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-[1fr_9rem] gap-2">
        <input type="search" aria-label="Find a cosmetic" placeholder="Name or shape" className={field} value={search}
          onChange={(event) => setSearch(event.target.value)} />
        <select aria-label="Kind" className={field} value={slot} onChange={(event) => setSlot(event.target.value)}>
          <option value="">All kinds</option>
          {Object.entries(slotNames).map(([value, label]) => <option key={value} value={value}>{label}s</option>)}
        </select>
      </div>
      {!shown.length && <p>Nothing matches.</p>}
      {boxRarities.map((rarity) => {
        const group = shown.filter((piece) => piece.rarity === rarity);
        if (!group.length) return null;
        return (
          <section key={rarity} aria-label={rarity} className="grid gap-2">
            <h3 className="flex items-center gap-2"><RarityTag rarity={rarity} /> <span className="font-semibold">{group.length}</span></h3>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3">
              {group.map(({ id }) => (
                <li key={id} className="min-w-0">
                  <button type="button" className="block w-full cursor-pointer rounded-xl hover:brightness-105 focus-visible:outline-offset-2" onClick={() => onPick(id)}>
                    <PieceArt id={id} rarity={rarity} />
                    <span className="mt-1 block text-center text-xs leading-tight font-semibold">{pieceName(id)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
