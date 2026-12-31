import type { CSSProperties } from "react";
import Image from "next/image";

/** A sprite from public/art, unsmoothed. Keep the size a whole multiple of the drawing. */
export function PixelImage({
  src,
  width,
  height = width,
  className = "",
  style,
}: {
  src: `/art/${string}.png`;
  width: number;
  height?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <Image
      src={src}
      alt=""
      width={width}
      height={height}
      unoptimized
      className={`shrink-0 [image-rendering:pixelated] ${className}`}
      style={style}
    />
  );
}
