"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Pixelify_Sans } from "next/font/google";
import type { LootResult } from "@/app/quests/actions";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { ChefAvatar } from "@/components/profile/chef-avatar";
import type { Chef } from "@/lib/profile/chef";
import { cosmetics, currencyName, type CosmeticId } from "@/lib/quests/catalog";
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
        style={{
          backgroundColor: piece.fill,
          backgroundImage: `conic-gradient(${piece.check} 25%, transparent 0 50%, ${piece.check} 0 75%, transparent 0)`,
          backgroundSize: "2rem 2rem",
        }}
      />
    );
  }
  return <ChefAvatar chef={{ ...chef, [piece.slot]: prize.id }} className="h-40 w-auto" />;
}

/** Opens a box. With a sale, each opening is paid for; without one, the box is already the cook's. */
export function LootBoxModal({
  box,
  chef,
  sale,
  openBox,
  onPrize,
  onWear,
  onClose,
  children,
}: {
  box: { id: string; name: string };
  chef: Chef;
  sale?: { price: number; crumbs: number };
  openBox: (requestId: string) => Promise<LootResult>;
  onPrize?: () => void;
  onWear: (id: CosmeticId) => void;
  onClose: () => void;
  /** More to do with the box while it is still closed. */
  children?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  /** Kept across retries so one box is never paid for twice. */
  const request = useRef<string | null>(null);
  const [opening, setOpening] = useState(false);
  const [prize, setPrize] = useState<LootPrize | null>(null);
  const [error, setError] = useState("");
  const balance = prize?.crumbs ?? sale?.crumbs ?? 0;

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
    request.current ??= crypto.randomUUID();
    try {
      const [result] = await Promise.all([
        openBox(request.current),
        new Promise((done) => setTimeout(done, wiggleMs)),
      ]);
      if (!result.retry) request.current = null;
      if (result.prize) {
        setPrize(result.prize);
        onPrize?.();
      } else {
        setError(result.error ?? "");
      }
    } catch {
      setError(`Couldn’t reach the kitchen. Try again.${sale ? " You won’t pay twice." : ""}`);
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

        {prize && look && (
          <p className="flex flex-wrap items-center justify-center gap-2 font-bold">
            <span
              className="rounded-lg border-2 border-border px-2 py-0.5 capitalize"
              style={{ background: look.badge }}
            >
              {prize.rarity}
            </span>
            {prize.isNew ? "New in your closet!" : "You had this one, so now you have a spare to gift."}
          </p>
        )}

        <p role="status" className={!sale && prize ? "sr-only" : "min-h-6 font-semibold"}>
          {sale && !opening && !error && <CrumbsIcon className="mr-1.5 align-[-3px]" />}
          {opening ? "Opening…" : error || (sale ? `You have ${balance} ${currencyName}.` : prize ? "" : "It’s yours to open whenever you like.")}
        </p>

        <div className="grid w-full gap-3">
          {prize && (
            <button type="button" className={`${button} bg-[#9be4be]`} onClick={() => onWear(prize.id)}>
              {cosmetics[prize.id].slot === "background" ? "Use it" : "Wear it"}
            </button>
          )}
          {(sale || !prize) && (
            <button
              type="button"
              className={`${button} bg-[#ffbf69]`}
              disabled={opening || (sale !== undefined && balance < sale.price)}
              onClick={open}
            >
              {sale ? `${prize ? "Open another" : "Open"} for ${sale.price} ${currencyName}` : "Open it"}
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
