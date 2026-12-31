"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Pixelify_Sans } from "next/font/google";
import type { LootResult } from "@/app/quests/actions";
import { MovingChef } from "@/components/profile/moving-chef";
import type { Chef } from "@/lib/profile/chef";
import { cosmetics, type CosmeticId } from "@/lib/quests/catalog";
import { kitchenWall } from "@/lib/quests/kitchen-wall";
import { boxRarities, rarities, type BoxRarity, type LootPrize, type Rarity } from "@/lib/quests/loot-box";
import { playSound } from "@/lib/sound";
import { rarityStyle } from "./item-splash";
import { LootBoxArt } from "./loot-box-art";
import styles from "./loot-box.module.css";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const button = `${pixel.className} inline-flex min-h-12 w-full items-center justify-center rounded-xl border-[3px] border-border px-4 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none disabled:opacity-50`;

/**
 * The first tap wakes the box: it knocks, thumps, then rattles until it is tapped again. That
 * tap opens it, and the light climbs one rarity at a time until it reaches the prize's.
 */
type Phase = "idle" | "knock" | "thump" | "rattle" | "waiting" | "light" | "hush";
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Better pieces throw more confetti and glow in their own color. */
const party: Record<Rarity, { glow: string; badge: string; confetti: number }> = {
  common: { glow: "#fff1bf", badge: "#e4d3b0", confetti: 14 },
  uncommon: { glow: "#c5e88a", badge: "#9be4be", confetti: 22 },
  rare: { glow: "#8fd0f0", badge: "#8fd0f0", confetti: 32 },
  legendary: { glow: "#ffd44f", badge: "#ffd44f", confetti: 36 },
  shiny: { glow: "#ff9638", badge: "#ffd3a1", confetti: 40 },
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

/** Where glints land around the prize, in rem from its middle. Better pieces get more. */
const glints: Record<Rarity, [number, number][]> = {
  common: [[4.5, -4]],
  uncommon: [[4.5, -4], [-4.75, -1]],
  rare: [[-4.75, -4], [5, 2.5], [5, -3.5], [-5, 3]],
  legendary: [[-5, -4.5], [5, 3], [5.25, -4], [-5.25, 3.25], [0, -6.25], [-6.5, -0.5], [6.5, -0.75]],
  shiny: [[-5, -4.5], [5, 3], [5.25, -4], [-5.25, 3.25], [0, -6.25], [-6.5, -0.5], [6.5, -0.75], [-2.75, -5.75], [3, 5]],
};

function Glints({ rarity, className = "" }: { rarity: Rarity; className?: string }) {
  return (
    <div className={`${styles.glints} ${className}`} aria-hidden="true">
      {glints[rarity].map(([x, y], i) => (
        <span
          key={i}
          className={styles.glint}
          style={{ "--x": `${x}rem`, "--y": `${y}rem`, "--delay": `${900 + i * 130}ms` } as CSSProperties}
        />
      ))}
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
  const spare = prize.rarity === "shiny" ? "a spare to gift"
    : prize.rarity === "legendary" ? "a spare to gift, or to save until you have 3 for a Shiny"
    : "a spare to gift or recycle";
  return (
    <p className="flex flex-wrap items-center justify-center gap-2 font-bold">
      <span className={`rounded-lg border-2 border-border px-2 py-0.5 capitalize ${prize.rarity === "shiny" ? rarityStyle.shiny.label : ""}`} style={{ background: party[prize.rarity].badge }}>
        {prize.rarity}
      </span>
      {prize.isNew ? "New in your inventory!" : `You had this one, so now you have ${spare}.`}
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
    playSound(prize.rarity === "shiny" ? "shiny" : "chime");
    return () => modal.close();
  }, [prize.rarity]);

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
          {prize.rarity === "shiny" && <Glints rarity="shiny" className={styles.glintsAlone} />}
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
  const [phase, setPhase] = useState<Phase>("idle");
  const [tier, setTier] = useState<BoxRarity>("common");
  const [prize, setPrize] = useState<LootPrize | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  const awake = phase === "knock" || phase === "thump" || phase === "rattle";
  const opening = phase === "waiting" || phase === "light" || phase === "hush";
  // The first knock takes no taps, so a double tap can't open the box early.
  const ready = awake && phase !== "knock";

  useEffect(() => {
    if (phase === "knock" || phase === "thump") playSound("knock");
    if (phase === "light") playSound(tier);
  }, [phase, tier]);

  useEffect(() => {
    if (!prize) return;
    heading.current?.focus();
    playSound(prize.rarity === "legendary" ? "fanfare" : "chime");
  }, [prize]);

  useEffect(() => {
    if (phase !== "knock" && phase !== "thump") return;
    const timer = setTimeout(() => setPhase(phase === "knock" ? "thump" : "rattle"), phase === "knock" ? 700 : 800);
    return () => clearTimeout(timer);
  }, [phase]);

  function wake() {
    setError("");
    setTier("common");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) void open(true);
    else setPhase("knock");
  }

  async function open(calm = false) {
    setPhase(calm ? "waiting" : "light");
    // The first color shows while the answer is on its way, and holds for as long as it takes.
    const [result] = await Promise.all([
      openBox().catch(() => ({
        prize: null,
        error: "Couldn’t reach the kitchen. It’s still yours, so try again.",
      })),
      pause(calm ? 0 : 230),
    ]);
    if (result.prize) {
      if (!calm) {
        for (const step of boxRarities.slice(1, rarities.indexOf(result.prize.rarity) + 1)) {
          setTier(step);
          await pause(230);
        }
        await pause(120);
        setPhase("hush");
        await pause(340);
      }
      setPrize(result.prize);
    } else {
      setError(result.error ?? "");
    }
    setPhase("idle");
  }

  const look = prize && party[prize.rarity];
  const show = awake || (opening && phase !== "waiting");

  return (
    <dialog
      ref={dialog}
      aria-labelledby="loot-box-title"
      className={`${styles.dialog} ${show ? styles.dark : ""}`}
      data-phase={phase}
      data-tier={tier}
      style={{ "--glow": party[prize?.rarity ?? tier].glow } as CSSProperties}
      onClick={ready ? () => void open() : undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (!opening) onClose();
      }}
    >
      <div className={styles.stage}>
        {prize && <span className={styles.flash} aria-hidden="true" />}
        {ready && (
          <button
            type="button"
            aria-label="Back"
            className={styles.back}
            onClick={(event) => {
              // A tap anywhere else opens the box.
              event.stopPropagation();
              onClose();
            }}
          >
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shapeRendering="crispEdges" fill="currentColor">
              <path d="M5 1h2v2H5zM3 3h2v2H3zM1 5h10v2H1zM3 7h2v2H3zM5 9h2v2H5z" />
            </svg>
          </button>
        )}
        <h2
          id="loot-box-title"
          ref={heading}
          tabIndex={-1}
          className={`${pixel.className} text-3xl leading-tight outline-none`}
        >
          {prize ? cosmetics[prize.id].name : box.name}
        </h2>

        <div
          className={`${styles.scene} ${prize || show ? styles.sceneOpen : ""} ${prize ? styles.jolt : ""}`}
        >
          {show && (
            <>
              <span className={styles.beams} aria-hidden="true" />
              <span className={styles.halo} aria-hidden="true" />
              <span className={styles.motes} aria-hidden="true">
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} style={{ "--turn": `${i * 150 + 15}deg`, "--delay": `${i * -90}ms` } as CSSProperties} />
                ))}
              </span>
            </>
          )}
          {prize && look && (
            <>
              <span className={styles.rays} aria-hidden="true" />
              <span className={styles.ring} aria-hidden="true" />
              <Confetti count={look.confetti} />
              <Glints rarity={prize.rarity} />
            </>
          )}
          <LootBoxArt
            id={box.id}
            open={prize !== null}
            className={`${styles.box} ${prize ? styles.recoil : show ? "" : styles.idle}`}
            lidClassName={prize ? styles.lidOff : styles.lid}
            light={show && <span className={styles.seam} aria-hidden="true" />}
          >
            {prize && (
              <div className={styles.prize}>
                <Prize prize={prize} chef={chef} />
              </div>
            )}
          </LootBoxArt>
        </div>

        {prize && <PrizeNote prize={prize} />}

        <p role="status" className={prize ? "sr-only" : `min-h-6 font-semibold ${show ? "opacity-0" : ""}`}>
          {opening ? "Opening…" : awake ? "Something’s in there! Tap to open it." : error || (prize ? "" : "It’s yours to open whenever you like.")}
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
              className={show ? `${pixel.className} ${styles.hint} ${ready ? "" : "opacity-0!"}` : `${button} bg-[#ffbf69] text-foreground`}
              disabled={opening}
              onClick={phase === "idle" ? wake : undefined}
            >
              {show ? "Tap to Open" : "Open it"}
            </button>
          )}
          {phase === "idle" && !prize && children}
          {/* While the lights are down its room stays, so the box doesn't jump. */}
          <button type="button" className={`${button} bg-card text-foreground ${show ? "invisible" : ""}`} disabled={opening} onClick={onClose}>
            {prize ? "Done" : "Not now"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
