import type { CSSProperties } from "react";
import { cosmetics, starterLook, type CosmeticId } from "./catalog.ts";

/** Fills a box with a kitchen background, the same way everywhere it shows. */
export function kitchenWall(id: CosmeticId): CSSProperties {
  const chosen = cosmetics[id];
  const wall = chosen.slot === "background" ? chosen : cosmetics[starterLook.background];
  if ("tile" in wall) {
    return {
      backgroundColor: wall.fill,
      backgroundImage: `url(/art/walls/${id}.png)`,
      backgroundSize: `${wall.tile * 2}px auto`,
      imageRendering: "pixelated",
    };
  }
  return {
    backgroundColor: wall.fill,
    backgroundImage: `conic-gradient(${wall.check} 25%, transparent 0 50%, ${wall.check} 0 75%, transparent 0)`,
    backgroundSize: "2rem 2rem",
  };
}
