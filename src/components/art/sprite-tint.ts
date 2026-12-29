import type { Sprite } from "./pixel-grid.ts";

/**
 * A template is a sprite with slots where a color goes:
 * 1 light, 2 main and 3 shade of the fill, 4 and 5 the cap and its shade.
 */
export type Ramp = readonly [light: string, main: string, shade: string];
export const patterns = ["plain", "flecks", "bands"] as const;
export type Pattern = (typeof patterns)[number];

/** Three palette keys each, so a recolored sprite never leaves the palette. */
export const ramps = {
  white: ["w", "w", "s"],
  steel: ["w", "s", "S"],
  cream: ["w", "c", "C"],
  yellow: ["c", "y", "Y"],
  gold: ["y", "Y", "O"],
  orange: ["y", "o", "O"],
  red: ["p", "r", "R"],
  crimson: ["r", "R", "V"],
  pink: ["w", "p", "r"],
  plum: ["p", "v", "V"],
  grape: ["v", "V", "k"],
  tan: ["c", "t", "n"],
  brown: ["t", "n", "N"],
  cocoa: ["n", "N", "k"],
  lime: ["c", "l", "g"],
  green: ["l", "g", "G"],
  forest: ["g", "G", "k"],
  // Leaves need a shade lighter than the outline, or the bunch turns black.
  deep: ["l", "G", "G"],
  mint: ["w", "l", "G"],
  olive: ["c", "g", "m"],
  sage: ["w", "S", "G"],
  sky: ["w", "b", "B"],
} as const satisfies Record<string, Ramp>;

export type RampName = keyof typeof ramps;

/** Fill a template's slots. Flecks and bands tell apart two foods of one color. */
export function tint(
  template: Sprite,
  fill: RampName,
  pattern: Pattern = "plain",
  cap: RampName = "red",
): Sprite {
  const [light, main, shade] = ramps[fill];
  const [, capMain, capShade] = ramps[cap];
  const slots: Record<string, string> = { 1: light, 2: main, 3: shade, 4: capMain, 5: capShade };
  return template.map((row, y) =>
    Array.from(row, (pixel, x) => {
      if (pixel === "2" && pattern === "flecks" && (x + y * 2) % 5 === 0) return shade;
      if (pixel === "2" && pattern === "bands" && y % 3 === 0) return shade;
      return slots[pixel] ?? pixel;
    }).join(""),
  );
}
