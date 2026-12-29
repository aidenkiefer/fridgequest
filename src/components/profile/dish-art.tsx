import { dishArt } from "@/components/art/dish-art";
import { dishSprites } from "@/components/art/dish-sprites";
import { integerViewBox } from "@/components/art/pixel-grid";
import { PixelImage } from "@/components/art/pixel-image";
import { SpritePaths } from "@/components/art/sprite-paths";

/** The dish for a meal without a photo. A title picks matching art when there is some. */
export function DishPlaceholder({ size = 88, title = "" }: { size?: number; title?: string }) {
  const art = dishArt(title);
  if (art) {
    return <PixelImage src={`/art/dishes/${art}.png`} width={Math.max(1, Math.floor(size / 32)) * 32} />;
  }
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={integerViewBox(24, size)}
      shapeRendering="crispEdges"
      className="shrink-0"
      data-sprite="meal-bowl"
    >
      <SpritePaths sprite={dishSprites["meal-bowl"]} />
    </svg>
  );
}
