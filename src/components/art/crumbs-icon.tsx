import { PixelImage } from "./pixel-image";

/** The Crumbs coin. Decorative: always put the amount and the word beside it. */
export function CrumbsIcon({ size = 16, className = "" }: { size?: 16 | 32; className?: string }) {
  return <PixelImage src={`/art/loot/crumbs-${size}.png`} width={size} className={`inline-block ${className}`} />;
}
