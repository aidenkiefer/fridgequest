import type { ReactNode } from "react";
import { PixelImage } from "@/components/art/pixel-image";
import { lootBoxLook } from "@/lib/quests/loot-art";

/** The open box with a few of the pieces it can give. */
export function LootBoxSplash({ id, className }: { id: string; className?: string }) {
  return <PixelImage src={`/art/loot/${lootBoxLook(id)}-splash.png`} width={256} height={192} className={className} />;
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
  return (
    <span className={`relative block aspect-square ${className}`}>
      <PixelImage
        src={`/art/loot/${lootBoxLook(id)}-closed.png`}
        width={96}
        height={116}
        className="absolute top-[-43.6%] left-[-11.5%] h-auto w-[123%] max-w-none"
      />
    </span>
  );
}
