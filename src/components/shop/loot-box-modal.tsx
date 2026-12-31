"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Pixelify_Sans } from "next/font/google";
import type { LootResult } from "@/app/quests/actions";
import { MovingChef } from "@/components/profile/moving-chef";
import type { Chef } from "@/lib/profile/chef";
import { cosmetics, type CosmeticId } from "@/lib/quests/catalog";
import { kitchenWall } from "@/lib/quests/kitchen-wall";
import type { LootPrize, Rarity } from "@/lib/quests/loot-box";
import { playSound } from "@/lib/sound";
import { LootBoxArt } from "./loot-box-art";
import styles from "./loot-box.module.css";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const button = `${pixel.className} inline-flex min-h-12 w-full items-center justify-center rounded-xl border-[3px] border-border px-4 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none disabled:opacity-50`;

/** Long enough for the wiggle to read, even when the answer comes back at once. */
const wiggleMs = 1400;

/** Better pieces throw more confetti and glow in their own color. */
const party: Record<Rarity, { glow: string; badge: string; confetti: number }> = {
  common: { glow: "#fff1bf", badge: "#e4d3b0", confetti: 14 },
  uncommon: { glow: "#c5e88a", badge: "#9be4be", confetti: 22 },
  rare: { glow: "#8fd0f0", badge: "#8fd0f0", confetti: 32 },
  legendary: { glow: "#ffd44f", badge: "#ffd44f", confetti: 48 },
};
const colors = ["#ff695b", "#ffd44f", "#6acaff", "#5ed8a2", "#ff9638", "#a866a8"];

function Confetti({ count }: { count: number }) {
  return (
    <div className={styles.confetti} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        // Even spread around the box, with a fixed scatter so it looks tossed.
        const angle = (i / count) * Math.PI * 2;
        const reach = 6 + ((i * 7) % 6);
        const style = {
          "--x": `${(Math.cos(angle) * reach).toFixed(2)}rem`,
          "--y": `${(Math.sin(angle) * reach - 4).toFixed(2)}rem`,
          "--delay": `${(i * 37) % 160}ms`,
          background: colors[i % colors.length],
        } as CSSProperties;
        return <span key={i} className={styles.bit} style={style} />;
      })}
    </div>
  );
}

function Prize({ prize, chef }: { prize: LootPrize; chef: Chef }) {
  const piece = cosmetics[prize.id];
  if (piece.slot === "background") {
    return (
      <span
        className="block size-32 rounded-xl border-[3px] border-border"
        style={kitchenWall(prize.id)}
      />
    );
  }
  return <MovingChef chef={{ ...chef, [piece.slot]: prize.id }} className="h-40 w-auto" />;
}

function PrizeNote({ prize }: { prize: LootPrize }) {
  return (
    <p className="flex flex-wrap items-center justify-center gap-2 font-bold">
      <span className="rounded-lg border-2 border-border px-2 py-0.5 capitalize" style={{ background: party[prize.rarity].badge }}>
        {prize.rarity}
      </span>
      {prize.isNew ? "New in your inventory!" : `You had this one, so now you have a spare to gift${prize.rarity === "legendary" ? "" : " or recycle"}.`}
    </p>
  );
}

/** Shows off a piece that did not come from a box. */
export function PrizeDialog({ prize, chef, onWear, onClose }: {
  prize: LootPrize;
  chef: Chef;
  onWear: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const look = party[prize.rarity];

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    playSound("chime");
    return () => modal.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="prize-title"
      className={styles.dialog}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className={styles.stage}>
        <h2 id="prize-title" tabIndex={-1} autoFocus className={`${pixel.className} text-3xl leading-tight outline-none`}>
          {cosmetics[prize.id].name}
        </h2>
        <div className={styles.scene} style={{ "--glow": look.glow } as CSSProperties}>
          <span className={styles.rays} aria-hidden="true" />
          <Confetti count={look.confetti} />
          <div className={`${styles.prize} ${styles.prizeAlone}`}>
            <Prize prize={prize} chef={chef} />
          </div>
        </div>
        <PrizeNote prize={prize} />
        <div className="grid w-full gap-3">
          <button type="button" className={`${button} bg-[#9be4be]`} onClick={onWear}>Wear it</button>
          <button type="button" className={`${button} bg-card`} onClick={onClose}>Done</button>
        </div>
      </div>
    </dialog>
  );
}

/** Opens a box the cook already has. */
export function LootBoxModal({
  box,
  chef,
  openBox,
  onWear,
  onClose,
  children,
}: {
  box: { id: string; name: string };
  chef: Chef;
  openBox: () => Promise<LootResult>;
  onWear: (id: CosmeticId) => void;
  onClose: () => void;
  /** More to do with the box while it is still closed. */
  children?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [opening, setOpening] = useState(false);
  const [prize, setPrize] = useState<LootPrize | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  useEffect(() => {
    if (!prize) return;
    heading.current?.focus();
    playSound("chime");
  }, [prize]);

  async function open() {
    if (opening) return;
    setPrize(null);
    setError("");
    setOpening(true);
    playSound("bloop");
    try {
      const [result] = await Promise.all([
        openBox(),
        new Promise((done) => setTimeout(done, wiggleMs)),
      ]);
      if (result.prize) {
        setPrize(result.prize);
      } else {
        setError(result.error ?? "");
      }
    } catch {
      setError("Couldn’t reach the kitchen. It’s still yours, so try again.");
    } finally {
      setOpening(false);
    }
  }

  const look = prize && party[prize.rarity];

  return (
    <dialog
      ref={dialog}
      aria-labelledby="loot-box-title"
      className={styles.dialog}
      onCancel={(event) => {
        event.preventDefault();
        if (!opening) onClose();
      }}
    >
      <div className={styles.stage}>
        <h2
          id="loot-box-title"
          ref={heading}
          tabIndex={-1}
          className={`${pixel.className} text-3xl leading-tight outline-none`}
        >
          {prize ? cosmetics[prize.id].name : box.name}
        </h2>

        <div className={`${styles.scene} ${prize ? styles.sceneOpen : ""}`} style={look ? ({ "--glow": look.glow } as CSSProperties) : undefined}>
          {prize && look ? (
            <>
              <span className={styles.rays} aria-hidden="true" />
              <Confetti count={look.confetti} />
            </>
          ) : null}
          <LootBoxArt
            id={box.id}
            open={prize !== null}
            className={`${styles.box} ${prize ? "" : opening ? styles.wiggle : styles.idle}`}
            lidClassName={prize ? styles.lidOff : ""}
          >
            {prize && (
              <div className={styles.prize}>
                <Prize prize={prize} chef={chef} />
              </div>
            )}
          </LootBoxArt>
        </div>

        {prize && <PrizeNote prize={prize} />}

        <p role="status" className={prize ? "sr-only" : "min-h-6 font-semibold"}>
          {opening ? "Opening…" : error || (prize ? "" : "It’s yours to open whenever you like.")}
        </p>

        <div className="grid w-full gap-3">
          {prize && (
            <button type="button" className={`${button} bg-[#9be4be]`} onClick={() => onWear(prize.id)}>
              {cosmetics[prize.id].slot === "background" ? "Use it" : "Wear it"}
            </button>
          )}
          {!prize && (
            <button
              type="button"
              className={`${button} bg-[#ffbf69]`}
              disabled={opening}
              onClick={open}
            >
              Open it
            </button>
          )}
          {!prize && !opening && children}
          <button type="button" className={`${button} bg-card`} disabled={opening} onClick={onClose}>
            {prize ? "Done" : "Not now"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
