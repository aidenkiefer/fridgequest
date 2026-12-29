import { dishSprites } from "@/components/art/dish-sprites";
import { integerViewBox } from "@/components/art/pixel-grid";
import { PixelImage } from "@/components/art/pixel-image";
import { SpritePaths } from "@/components/art/sprite-paths";

export function RecipePot({ size = 64 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={integerViewBox(24, size)}
      shapeRendering="crispEdges"
      className="shrink-0"
      data-sprite="recipe-pot"
    >
      <SpritePaths sprite={dishSprites["recipe-pot"]} />
    </svg>
  );
}

export function StatusIcon({ ready }: { ready: boolean }) {
  return <PixelImage src={ready ? "/art/status/ready.png" : "/art/status/not-ready.png"} width={16} />;
}
