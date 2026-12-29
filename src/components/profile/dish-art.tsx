import { dishSprites } from "@/components/art/dish-sprites";
import { integerViewBox } from "@/components/art/pixel-grid";
import { SpritePaths } from "@/components/art/sprite-paths";

export function DishPlaceholder({ size = 88 }: { size?: number }) {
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
