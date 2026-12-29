// Shared rules for the FridgeQuest sprite grids. See docs/art-provenance.md.
// Each sprite is a list of equal-length rows: one character is one art pixel,
// "." is transparent, and every other character is a palette key below.

/** Provisional palette. One warm ink outline; light falls from the upper left. */
export const palette: Readonly<Record<string, string>> = {
  k: "#482835", // ink outline
  w: "#fffdf2", // white
  c: "#fff1bf", // cream
  C: "#e4c590", // cream shade
  y: "#ffd44f", // yellow
  Y: "#e99a2c", // yellow shade
  o: "#ff9638", // orange
  O: "#d4622a", // orange shade
  r: "#ff695b", // strawberry
  R: "#bd3648", // strawberry shade
  p: "#ffc0a8", // pink highlight
  g: "#7dbe62", // green
  G: "#43804a", // green shade
  l: "#c5e88a", // green highlight
  b: "#8fd0f0", // sky
  B: "#4a8fbd", // sky shade
  s: "#d5e3e8", // steel
  S: "#8fa9b6", // steel shade
  t: "#e6a457", // toast
  m: "#9a6a50", // steam brown
  n: "#b56f3d", // brown
  N: "#7d4a37", // brown shade
  v: "#a866a8", // plum
  V: "#70407a", // plum shade
};

export type Sprite = readonly string[];

/** One SVG path per color, merging horizontal runs of the same palette key. */
export function spritePaths(sprite: Sprite) {
  const paths = new Map<string, string>();
  sprite.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const key = row[x];
      let end = x + 1;
      while (row[end] === key) end += 1;
      if (key !== ".") {
        const run = end - x;
        paths.set(key, `${paths.get(key) ?? ""}M${x} ${y}h${run}v1h-${run}z`);
      }
      x = end;
    }
  });
  return [...paths].map(([key, d]) => ({ fill: palette[key], d }));
}

/**
 * A viewBox that draws a square grid at a whole-number scale inside a size-px
 * box, centered. The box keeps its size; leftover space becomes even padding.
 */
export function integerViewBox(grid: number, size: number) {
  const scale = Math.max(1, Math.floor(size / grid));
  const span = size / scale;
  const pad = (grid - span) / 2;
  return `${pad} ${pad} ${span} ${span}`;
}
