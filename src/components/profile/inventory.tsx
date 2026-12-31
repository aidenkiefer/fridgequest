"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { equipCosmetics, giftCosmetic, giftSavedBox, openSavedBox, recycleCosmetics, unlockShiny, type LootResult } from "@/app/quests/actions";
import { KitchenDialog, quietAction } from "@/components/kitchen-dialog";
import { button } from "@/components/friends/styles";
import { ItemSplash, rarityStyle } from "@/components/shop/item-splash";
import { LootBoxTile } from "@/components/shop/loot-box-art";
import { LootBoxModal, PrizeDialog } from "@/components/shop/loot-box-modal";
import type { Chef } from "@/lib/profile/chef";
import type { InventoryItem } from "@/lib/profile/inventory";
import { cosmetics, type CosmeticId } from "@/lib/quests/catalog";
import { kitchenWall } from "@/lib/quests/kitchen-wall";
import type { LootPrize, SavedBox } from "@/lib/quests/loot-box";
import { canAdd, clearSlot, copiesIn, emptySlots, fillSlot, recycleRates, type RecycleSlots } from "@/lib/quests/recycling";
import { playSound } from "@/lib/sound";
import { GiftForm, type GiftFriend } from "./gift-form";
import { MovingChef } from "./moving-chef";
import { DragGhost, RecycleMark, Recycler } from "./recycler";
import { ShinyPicker } from "./shiny-picker";
import { useDrag } from "./use-drag";

/** Fills whole rows at both four and six columns. */
const page = 12;
/** Long enough to see the pieces go, even when the answer comes back at once. */
const recycleMs = 900;
const slot = "relative block aspect-square w-full overflow-hidden rounded-xl border-[3px] border-border";
const unusable = "disabled:cursor-default disabled:opacity-40 disabled:shadow-none disabled:grayscale disabled:hover:brightness-100 disabled:active:translate-y-0";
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
  friends,
  ...owned
}: {
  chef: Chef;
  friends: readonly GiftFriend[];
  items: readonly InventoryItem[];
  boxes: readonly SavedBox[];
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [showAll, setShowAll] = useState(false);
  /** Holds the shelves still while a box opens, so the grid can't give the prize away. */
  const [opening, setOpening] = useState<(typeof owned & { box: SavedBox }) | null>(null);
  /** A result shows in the dialog it came from, or by the grid once that dialog is gone. */
  const [message, setMessage] = useState<{ from: CosmeticId | "grid"; text: string } | null>(null);
  /** Kept until a gift is confirmed, so a retry can't send a second copy. */
  const giftRequest = useRef<{ key: string; id: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [recycling, setRecycling] = useState(false);
  const [slots, setSlots] = useState<RecycleSlots>(emptySlots);
  /** Holds the shelves still while pieces turn into something new. */
  const [working, setWorking] = useState<typeof owned | null>(null);
  const [recycleMessage, setRecycleMessage] = useState("");
  const [prize, setPrize] = useState<LootPrize | null>(null);
  /** The Legendary whose Shiny color is being picked. */
  const [picking, setPicking] = useState<CosmeticId | null>(null);
  /** Kept until a recycle is confirmed, so a retry can't use up more pieces. */
  const recycleRequest = useRef<{ key: string; id: string } | null>(null);
  const { items, boxes } = opening ?? working ?? owned;

  // Closing a dialog returns focus to its slot. An opened box or a last copy
  // given away leaves no slot, so the heading takes the focus instead.
  const boxOpen = opening !== null;
  const lostSlot = useRef(false);
  useEffect(() => {
    if (boxOpen) lostSlot.current = true;
    else if (lostSlot.current && document.activeElement === document.body) heading.current?.focus();
  }, [boxOpen, owned.items, owned.boxes]);

  // Bring the pieces and the slots into view together, once the slots have made room.
  useEffect(() => {
    if (!recycling) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    heading.current?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }, [recycling]);

  const isWorn = (id: CosmeticId) => chef[cosmetics[id].slot] === id;
  async function sendPiece(id: CosmeticId, friendId: string) {
    const key = `${friendId}/${id}`;
    if (giftRequest.current?.key !== key) giftRequest.current = { key, id: crypto.randomUUID() };
    const { error } = await giftCosmetic(friendId, id, giftRequest.current.id);
    if (!error) giftRequest.current = null;
    return error;
  }
  function sent(name: string, friend: GiftFriend) {
    lostSlot.current = true;
    setMessage({ from: "grid", text: `${name} is on its way to ${friend.name}!` });
    heading.current?.focus();
  }

  function wear(id: CosmeticId, from: CosmeticId | "grid" = id) {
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

  function putIn(id: CosmeticId, target?: string) {
    const rarity = owned.items.find((item) => item.id === id)?.rarity ?? "shiny";
    if (rarity === "shiny") return;
    const { uses } = recycleRates[rarity];
    setRecycleMessage("");
    playSound("bloop");
    setSlots((now) => fillSlot(now, id, uses, target === undefined || target === "any" ? undefined : Number(target)));
  }
  const { start, wasDrag, dragging, over, ghost, area } = useDrag(putIn);

  const used = slots.find((id) => id !== null);
  const recycleRarity = items.find(({ id }) => id === used)?.rarity ?? null;
  /** Worn pieces whose last copy is in the slots. */
  const comingOff = items.filter(({ id, quantity }) => isWorn(id) && copiesIn(slots, id) >= quantity);

  /** Uses up the pieces in the slots. Gives back what went wrong, if anything did. */
  async function spend(send: (pieces: CosmeticId[], requestId: string) => Promise<LootResult>) {
    const pieces = slots.filter((id) => id !== null);
    const key = [...pieces].sort().join();
    if (recycleRequest.current?.key !== key) recycleRequest.current = { key, id: crypto.randomUUID() };
    setWorking(owned);
    try {
      const [result] = await Promise.all([
        send(pieces, recycleRequest.current.id),
        new Promise((done) => setTimeout(done, recycleMs)),
      ]);
      if (!result.prize) return result.error ?? "";
      recycleRequest.current = null;
      setSlots(emptySlots);
      setPicking(null);
      setPrize(result.prize);
      return "";
    } catch {
      return "Couldn’t reach the kitchen. Try again. You won’t use up more pieces.";
    } finally {
      setWorking(null);
    }
  }

  async function recycle() {
    setRecycleMessage("");
    if (used && recycleRarity === "legendary") setPicking(used);
    else setRecycleMessage(await spend(recycleCosmetics));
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
          disabled={recycling}
          className={`${tile} ${unusable} bg-[#e4d4f4]`}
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
      const picture = (left: number) => (
        <>
          <span className="absolute inset-0 grid place-items-center"><ItemSplash id={id} /></span>
          {worn && <WornMark />}
          <Count quantity={left} />
        </>
      );
      if (recycling) {
        const left = quantity - copiesIn(slots, id);
        return (
          <li key={id}>
            <button
              type="button"
              aria-label={`Recycle ${piece.name}, ${rarity}${worn ? ", wearing now" : ""}${left > 1 ? `, ${left} left` : ""}`}
              disabled={working !== null || !canAdd({ id, rarity, quantity }, slots, recycleRarity)}
              className={`${tile} ${unusable} touch-manipulation select-none [-webkit-touch-callout:none] enabled:cursor-grab ${dragging === id ? "opacity-60" : ""} ${rarityStyle[rarity].art}`}
              onPointerDown={(event) => start(event, id)}
              onContextMenu={(event) => event.preventDefault()}
              onClick={() => {
                if (!wasDrag()) putIn(id);
              }}
            >
              {picture(left)}
            </button>
          </li>
        );
      }
      return (
        <li key={id}>
          <KitchenDialog
            title={piece.name}
            buttonLabel={`${piece.name}, ${rarity}${worn ? ", wearing now" : ""}${quantity > 1 ? `, you have ${quantity}` : ""}`}
            buttonClass={`${tile} ${rarityStyle[rarity].art}`}
            buttonText={picture(quantity)}
          >
            <div
              className="grid place-items-center rounded-xl border-[3px] border-border pt-6 pb-3"
              style={kitchenWall(piece.slot === "background" ? id : chef.background)}
            >
              <MovingChef chef={{ ...chef, [piece.slot]: id }} className="h-40 w-auto" />
            </div>
            <p className="flex flex-wrap items-center gap-2 font-semibold">
              <span className={`rounded-lg border-2 border-border px-2 py-0.5 font-bold capitalize ${rarityStyle[rarity].label}`}>
                {rarity}
              </span>
              {quantity > 1 && `You have ${quantity}`}
            </p>
            <button type="button" className={`${button} bg-[#9be4be]`} disabled={worn || pending} onClick={() => wear(id)}>
              {pending ? "Saving…" : piece.slot === "background" ? (worn ? "In use" : "Use it") : worn ? "Wearing it" : "Wear it"}
            </button>
            <p role="status" className="font-semibold empty:sr-only">{message?.from === id && message.text}</p>
            {!piece.starter && (
              <GiftForm
                friends={friends}
                warning={
                  quantity > 1
                    ? undefined
                    : `This is your only one, so it will leave your inventory${worn ? " and your chef will go back to the starter look" : ""}.`
                }
                send={(friendId) => sendPiece(id, friendId)}
                onSent={(friend) => sent(piece.name, friend)}
              />
            )}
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
        className="scroll-mt-4 font-[family-name:var(--font-display)] text-3xl outline-none"
      >
        Inventory
      </h2>
      <p role="status" className="rounded-lg bg-[#fff1bf] px-3 py-2 font-semibold empty:sr-only">
        {message?.from === "grid" && message.text}
      </p>
      <ul ref={area} className="grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3">
        {shown}
        {Array.from({ length: blanks }, (_, index) => (
          <li key={`blank-${index}`} aria-hidden="true" className={`${slot} border-border/20 bg-card/60`} />
        ))}
      </ul>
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
      <button
        type="button"
        aria-expanded={recycling}
        aria-controls="recycler"
        className={`${button} gap-2 justify-self-center ${recycling ? "bg-card" : "bg-[#9be4be]"}`}
        disabled={working !== null}
        onClick={() => {
          setRecycling(!recycling);
          setSlots(emptySlots);
          setRecycleMessage("");
        }}
      >
        <RecycleMark /> {recycling ? "Done recycling" : "Recycle pieces"}
      </button>
      {recycling && (
        <Recycler
          slots={slots}
          rarity={recycleRarity}
          over={over}
          working={working !== null}
          message={recycleMessage}
          warning={comingOff.length
            ? `You’re wearing your only ${comingOff.map(({ id }) => cosmetics[id].name).join(" and ")}. Your chef will go back to the starter look.`
            : ""}
          onTake={(at) => {
            setRecycleMessage("");
            setSlots(clearSlot(slots, at));
          }}
          onRecycle={recycle}
        />
      )}
      {dragging && createPortal(
        <DragGhost ref={ghost} id={dragging} rarity={items.find(({ id }) => id === dragging)?.rarity ?? "common"} />,
        document.body,
      )}
      {picking && (
        <ShinyPicker
          id={picking}
          chef={chef}
          owned={items.map((item) => item.id)}
          onPick={(id) => spend((_, requestId) => unlockShiny(id, requestId))}
          onClose={() => setPicking(null)}
        />
      )}
      {prize && (
        <PrizeDialog
          prize={prize}
          chef={chef}
          onWear={() => {
            setPrize(null);
            setRecycling(false);
            wear(prize.id, "grid");
          }}
          onClose={() => {
            setPrize(null);
            heading.current?.focus({ preventScroll: true });
          }}
        />
      )}
      {opening && (
        <LootBoxModal
          box={{ id: opening.box.boxId, name: opening.box.name }}
          chef={chef}
          openBox={() => openSavedBox(opening.box.id)}
          onWear={(id) => {
            setOpening(null);
            wear(id, "grid");
          }}
          onClose={() => setOpening(null)}
        >
          <GiftForm
            friends={friends}
            send={async (friendId) => (await giftSavedBox(friendId, opening.box.id)).error}
            onSent={(friend) => {
              setOpening(null);
              sent(opening.box.name, friend);
            }}
          />
        </LootBoxModal>
      )}
    </section>
  );
}
