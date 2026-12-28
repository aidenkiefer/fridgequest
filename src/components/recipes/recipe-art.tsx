import { dishSprites } from "@/components/art/dish-sprites";
import { integerViewBox } from "@/components/art/pixel-grid";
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
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 12 12" shapeRendering="crispEdges">
      <path fill="currentColor" d="M2 0h8v2h2v8h-2v2H2v-2H0V2h2z" />
      <path fill={ready ? "#9de9bc" : "#ffce77"} d="M2 1h8v1h1v8h-1v1H2v-1H1V2h1z" />
      <path
        fill="currentColor"
        d={
          ready
            ? "M2 5h2v1h1v1h1V5h1V4h1V3h2v2H9v1H8v1H7v1H6v1H4V8H3V7H2z"
            : "M5 2h2v5H5zM5 8h2v2H5z"
        }
      />
    </svg>
  );
}
