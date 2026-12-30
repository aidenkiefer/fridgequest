"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { equipCosmetics, openSavedBox } from "@/app/quests/actions";
import { KitchenDialog, quietAction } from "@/components/kitchen-dialog";
import { button } from "@/components/friends/styles";
import { ItemSplash, rarityStyle } from "@/components/shop/item-splash";
import { LootBoxTile } from "@/components/shop/loot-box-art";
import { LootBoxModal } from "@/components/shop/loot-box-modal";
import type { Chef } from "@/lib/profile/chef";
import type { InventoryItem } from "@/lib/profile/inventory";
import { cosmetics, type CosmeticId } from "@/lib/quests/catalog";
import type { SavedBox } from "@/lib/quests/loot-box";
import { ChefAvatar } from "./chef-avatar";

/** Fills whole rows at both four and six columns. */
const page = 12;
const slot = "relative block aspect-square w-full overflow-hidden rounded-xl border-[3px] border-border";
const tile = `${slot} cursor-pointer shadow-[0_3px_var(--border)] hover:brightness-105 active:translate-y-0.5 active:shadow-none focus-visible:outline-offset-2`;

function Count({ quantity }: { quantity: number }) {
  if (quantity < 2) return null;
  return (
    <span className="absolute right-0 bottom-0 rounded-tl-md border-t-2 border-l-2 border-border bg-card px-1 text-xs leading-4 font-bold text-foreground">
      ×{quantity}
    </span>
  );
}

function WornMark() {
  return (
    <span className="absolute top-0 left-0 rounded-br-md border-r-2 border-b-2 border-border bg-[#9be4be] p-0.5">
      <svg viewBox="0 0 8 8" className="size-3" shapeRendering="crispEdges">
        <path fill="#482835" d="M6 1h2v2H7v1H6v1H5v1H4v1H3V6H2V5H1V4H0V3h2v1h1v1h1V4h1V3h1z" />
      </svg>
    </span>
  );
}

export function Inventory({
  chef,
  ...owned
}: {
  chef: Chef;
  items: readonly InventoryItem[];
  boxes: readonly SavedBox[];
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [showAll, setShowAll] = useState(false);
  /** Holds the shelves still while a box opens, so the grid can't give the prize away. */
  const [opening, setOpening] = useState<(typeof owned & { box: SavedBox }) | null>(null);
  /** A result shows in the dialog it came from, or under the grid after a box. */
  const [message, setMessage] = useState<{ from: CosmeticId | "box"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const { items, boxes } = opening ?? owned;

  // Closing a box returns focus to its slot. An opened box leaves no slot, so
  // the heading takes the focus instead.
  const boxOpen = opening !== null;
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !boxOpen && document.activeElement === document.body) heading.current?.focus();
    wasOpen.current = boxOpen;
  }, [boxOpen]);

  const isWorn = (id: CosmeticId) => chef[cosmetics[id].slot] === id;
  function wear(id: CosmeticId, from: CosmeticId | "box" = id) {
    setMessage(null);
    startTransition(async () => {
      try {
        const { apron, hat, background } = chef;
        const result = await equipCosmetics({ apron, hat, background, [cosmetics[id].slot]: id });
        setMessage({ from, text: result.error ?? "Look saved!" });
      } catch {
        setMessage({ from, text: "Couldn’t wear that look. Try again." });
      }
    });
  }

  // Boxes of one kind share a slot and open oldest first.
  const boxKinds = [...new Set(boxes.map((box) => box.boxId))].map((kind) => boxes.filter((box) => box.boxId === kind));
  const cells = [
    ...boxKinds.map((group) => (
      <li key={group[0].boxId}>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`Open ${group[0].name}${group.length > 1 ? `, you have ${group.length}` : ""}`}
          className={`${tile} bg-[#e4d4f4]`}
          onClick={() => setOpening({ ...owned, box: group[0] })}
        >
          <span className="absolute inset-0 grid place-items-center">
            <LootBoxTile id={group[0].boxId} className="w-[86%]" />
          </span>
          <Count quantity={group.length} />
        </button>
      </li>
    )),
    ...items.map(({ id, rarity, quantity }) => {
      const piece = cosmetics[id];
      const worn = isWorn(id);
      const background = cosmetics[piece.slot === "background" ? id : chef.background];
      return (
        <li key={id}>
          <KitchenDialog
            title={piece.name}
            buttonLabel={`${piece.name}, ${rarity}${worn ? ", wearing now" : ""}${quantity > 1 ? `, you have ${quantity}` : ""}`}
            buttonClass={`${tile} ${rarityStyle[rarity].art}`}
            buttonText={
              <>
                <span className="absolute inset-0 grid place-items-center">
                  <span className="col-start-1 row-start-1 size-[64%] rotate-45 rounded-sm bg-current opacity-60" />
                  <span className="absolute inset-0 grid place-items-center"><ItemSplash id={id} /></span>
                </span>
                {worn && <WornMark />}
                <Count quantity={quantity} />
              </>
            }
          >
            <div
              className="grid place-items-center rounded-xl border-[3px] border-border pt-6 pb-3"
              style={{ background: background.slot === "background" ? background.fill : undefined }}
            >
              <ChefAvatar chef={{ ...chef, [piece.slot]: id }} className="h-40 w-auto" />
            </div>
            <p className="flex flex-wrap items-center gap-2 font-semibold">
              <span className={`rounded-lg border-2 border-border px-2 py-0.5 font-bold capitalize ${rarityStyle[rarity].label}`}>
                {rarity}
              </span>
              {quantity > 1 && `You have ${quantity}. Gift a spare from the shop’s Closet.`}
            </p>
            <button type="button" className={`${button} bg-[#9be4be]`} disabled={worn || pending} onClick={() => wear(id)}>
              {pending ? "Saving…" : piece.slot === "background" ? (worn ? "In use" : "Use it") : worn ? "Wearing it" : "Wear it"}
            </button>
            <p role="status" className="font-semibold empty:sr-only">{message?.from === id && message.text}</p>
          </KitchenDialog>
        </li>
      );
    }),
  ];
  const shown = showAll ? cells : cells.slice(0, page);
  const blanks = Math.ceil(shown.length / page) * page - shown.length;

  return (
    <section id="inventory" aria-labelledby="inventory-title" className="grid scroll-mt-4 gap-2">
      <h2
        id="inventory-title"
        ref={heading}
        tabIndex={-1}
        className="font-[family-name:var(--font-display)] text-3xl outline-none"
      >
        Inventory
      </h2>
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3">
        {shown}
        {Array.from({ length: blanks }, (_, index) => (
          <li key={`blank-${index}`} aria-hidden="true" className={`${slot} border-border/20 bg-card/60`} />
        ))}
      </ul>
      <p role="status" className="font-semibold empty:sr-only">{message?.from === "box" && message.text}</p>
      {cells.length > page && (
        <button
          type="button"
          aria-expanded={showAll}
          className={`${quietAction} justify-self-center`}
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Show less" : `Show all ${cells.length}`}
        </button>
      )}
      {opening && (
        <LootBoxModal
          box={{ id: opening.box.boxId, name: opening.box.name }}
          chef={chef}
          openBox={() => openSavedBox(opening.box.id)}
          onWear={(id) => {
            setOpening(null);
            wear(id, "box");
          }}
          onClose={() => setOpening(null)}
        />
      )}
    </section>
  );
}
