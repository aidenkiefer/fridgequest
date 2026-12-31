import type { CSSProperties, ReactNode } from "react";
import { PixelImage } from "@/components/art/pixel-image";
import { isThemed, lootBoxLook } from "@/lib/quests/loot-art";
import styles from "./loot-box-splash.module.css";

/** The open box with a few of the pieces it can give. Themed boxes take turns with twelve. */
export function LootBoxSplash({ id, className = "" }: { id: string; className?: string }) {
  const look = lootBoxLook(id);
  if (!isThemed(look)) return <PixelImage src={`/art/loot/${look}-splash.png`} width={256} height={192} className={className} />;

  const pieces = (name: "set-a" | "set-b", className: string) => (
    <div className={className} style={{ "--set": `url("/art/loot/${look}-${name}.png")` } as CSSProperties}>
      {Array.from({ length: 6 }, (_, i) => <span key={i} className={styles.piece} />)}
    </div>
  );
  return (
    <div className={`${styles.splash} rounded-xl border-[3px] border-border ${className}`} aria-hidden="true">
      <div className={styles.stage}>
        <PixelImage src={`/art/loot/${look}-splash.png`} width={280} height={256} className="absolute inset-0 max-w-none" />
        {pieces("set-a", styles.first)}
        {pieces("set-b", styles.second)}
        <span className={styles.puff} />
      </div>
    </div>
  );
}

/**
 * The box in parts that share one canvas. The prize sits between the back rim and the front.
 * Every part stays mounted, so nothing is still loading when the lid comes off.
 */
export function LootBoxArt({
  id,
  open,
  className = "",
  lidClassName = "",
  light,
  children,
}: {
  id: string;
  open: boolean;
  className?: string;
  lidClassName?: string;
  /** Shines out between the box and its lid. */
  light?: ReactNode;
  children?: ReactNode;
}) {
  const part = (name: string, extra: string) => (
    <PixelImage
      src={`/art/loot/${lootBoxLook(id)}-${name}.png`}
      width={192}
      height={232}
      className={`absolute inset-0 max-w-none ${extra}`}
    />
  );
  return (
    <div className={`relative h-[232px] w-48 ${className}`}>
      {part("mouth", open ? "" : "invisible")}
      {children}
      {part("open-base", open ? "" : "invisible")}
      {part("base", open ? "invisible" : "")}
      {light}
      {part("lid", lidClassName)}
    </div>
  );
}

/** The closed box, cropped to fill a square slot. */
export function LootBoxTile({ id, className = "" }: { id: string; className?: string }) {
  const look = lootBoxLook(id);
  // Themed boxes are wider and taller, so they need a looser crop.
  const crop = isThemed(look) ? "top-[-27.3%] left-[-4.5%] w-[109.1%]" : "top-[-43.6%] left-[-11.5%] w-[123%]";
  return (
    <span className={`relative block aspect-square ${className}`}>
      <PixelImage
        src={`/art/loot/${look}-closed.png`}
        width={96}
        height={116}
        className={`absolute h-auto max-w-none ${crop}`}
      />
    </span>
  );
}
