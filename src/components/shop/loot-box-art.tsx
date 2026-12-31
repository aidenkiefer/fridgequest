import type { ReactNode } from "react";
import { PixelImage } from "@/components/art/pixel-image";
import { isThemed, lootBoxLook } from "@/lib/quests/loot-art";
import styles from "./loot-box-splash.module.css";

/** The open box with a few of the pieces it can give. Themed boxes take turns with twelve. */
export function LootBoxSplash({ id, className = "" }: { id: string; className?: string }) {
  const look = lootBoxLook(id);
  if (!isThemed(look)) return <PixelImage src={`/art/loot/${look}-splash.png`} width={256} height={192} className={className} />;

  const layer = (name: string, extra: string) => (
    <PixelImage src={`/art/loot/${look}-${name}.png`} width={256} height={224} className={`max-w-none ${extra}`} />
  );
  return (
    <div className={`${styles.splash} rounded-xl border-[3px] border-border ${className}`} aria-hidden="true">
      {layer("splash", "absolute inset-0")}
      {layer("set-a", styles.first)}
      {layer("set-b", styles.second)}
      <span className={styles.puff} />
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
  children,
}: {
  id: string;
  open: boolean;
  className?: string;
  lidClassName?: string;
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
