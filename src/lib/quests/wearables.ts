// Cosmetics batch 1: four pieces of chef clothing in 24 color and pattern
// variations each. The approved designs are in art-source/rd/cosmetics/variations;
// these grids redraw them to fit the chef's 40×44 canvas.
//
// Each piece is stored once as a grid, and a variation is that grid plus a cloth
// palette, a cloth pattern and a trim (pocket, straps or hat band).

/** Pixel art on the chef's own 40×44 grid, painted in order. */
export type WearableLayer = readonly { fill: string; d: string }[];

const ink = "#442336"; // the chef's own outline

type Ramp = {
  label: string;
  base: string;
  light: string;
  shade: string;
  /** The pattern's second color, in light and in shade. */
  accent: string;
  accentShade: string;
};

const ramp = (
  label: string,
  base: string,
  light: string,
  shade: string,
  accent = "#fffdf5",
  accentShade = "#e4d3b0",
): Ramp => ({ label, base, light, shade, accent, accentShade });

const palettes = {
  cream: ramp("Cream", "#fffdf5", "#ffffff", "#e4d3b0", "#ffc9a8", "#d9a47c"),
  berry: ramp("Berry", "#ff8b89", "#ffc0bc", "#d64555"),
  mint: ramp("Mint", "#9be4be", "#d2f6e3", "#3d9a72", "#fffdf5", "#b9dccb"),
  sky: ramp("Sky", "#6acaff", "#b4e6ff", "#3a7ca5", "#fffdf5", "#a9cde0"),
  lemon: ramp("Lemon", "#ffd44f", "#fff1bf", "#e99a2c"),
  tangerine: ramp("Tangerine", "#ff9638", "#ffc98a", "#d4622a"),
  basil: ramp("Basil", "#7dbe62", "#c5e88a", "#43804a"),
  plum: ramp("Plum", "#a866a8", "#d3a2d3", "#70407a", "#ffc0a8", "#c98a9a"),
  cocoa: ramp("Cocoa", "#b56f3d", "#e6a457", "#7d4a37", "#fff1bf", "#d9b98a"),
  blueberry: ramp("Blueberry", "#4a8fbd", "#8fd0f0", "#2f5f8c", "#ffd44f", "#d9a43c"),
};

// Repeating tiles: "1" takes the accent color. Picnic and big dots are tighter
// than in the approved sheets so that they still read on a fitted apron.
const patterns = {
  plain: { label: "Plain", tile: ["0"] },
  gingham: { label: "Gingham", tile: ["1100", "1100", "0011", "0011"] },
  dots: { label: "Dots", tile: ["0000", "0100", "0000", "0001"] },
  stripes: { label: "Stripes", tile: ["0011"] },
  picnic: { label: "Picnic", tile: ["111000", "111000", "111000", "000111", "000111", "000111"] },
  breton: { label: "Breton", tile: ["0", "0", "1"] },
  diagonal: { label: "Diagonal", tile: ["110000", "011000", "001100", "000110", "000011", "100001"] },
  bigdots: { label: "Big dots", tile: ["000000", "011000", "011000", "000000", "000011", "000011"] },
};

type Palette = keyof typeof palettes;
type Pattern = keyof typeof patterns;

// Grid keys: "." clear, k outline; cloth c with light l and shade s;
// trim t with shade T; leaf e, g, d from light to dark.
const templates = {
  "stitch-pocket-apron": {
    slot: "apron",
    name: "Stitch Pocket Apron",
    x: 11,
    y: 30,
    rows: [
      "..kttk......kttk..",
      "..kttkkkkkkkkttk..",
      "..klccccccccccsk..",
      "..klccccccccccsk..",
      "..kccTTTTTTTTcsk..",
      "..kccTttTttTTcsk..",
      "..kccTtttttTTcsk..",
      ".kcccTTTTTTTTcssk.",
      ".kcccccccccccsssk.",
      "..kccccccccssssk..",
      "...kkkkkkkkkkkk...",
    ],
  },
  "market-pocket-apron": {
    slot: "apron",
    name: "Market Pocket Apron",
    x: 11,
    y: 30,
    rows: [
      "...ktk......ktk...",
      "...ktkkkkkkkktk...",
      "..klccccccccccsk..",
      "kkklccccccccccskkk",
      "kttkcccccccccckttk",
      "..kcckkkkkkkkcsk..",
      "..kccttttttTTcsk..",
      "..kccttttttTTcsk..",
      "..kcccTTTTTTccsk..",
      "..kssssssssssssk..",
      "..kkkkkkkkkkkkkk..",
    ],
  },
  "apple-hat": {
    slot: "hat",
    name: "Apple Hat",
    x: 6,
    y: 0,
    rows: [
      "..............kkk...........",
      "............kkgek...........",
      ".......kkkkkkgegekkkk.......",
      ".....kkccccckgeedkcsskk.....",
      "...kkccllccccgddgcccssskk...",
      "..kcclllcccccccccccccssssk..",
      ".kccllccccccccccccccccssssk.",
      "kcclcccccccccccccccccccssssk",
      "kccccccccccccccccccccccssssk",
      "kccccccccccccccccccccccssssk",
      "kccccccccccccccccccccccssssk",
      ".kccccccccccccccccccccssssk.",
      ".ksccccccccccccccccccsssssk.",
      "..ksscccccccccccccsssssssk..",
      "...kkkkkkkkkkkkkkkkkkkkkk...",
      "....kttttttttttttttTTTTk....",
      "....kkkkkkkkkkkkkkkkkkkk....",
    ],
  },
  "little-lemon-beret": {
    slot: "hat",
    name: "Little Lemon Beret",
    x: 4,
    y: 0,
    rows: [
      "................................",
      "...........kkkk.kkkk............",
      "...........kgeekeegk............",
      "......kkkkkkkdgegdkkkkkkkk......",
      "....kkcccccccckdkccccccccskk....",
      "..kkccllllcccccccccccccccccskk..",
      ".kccclllcccccccccccccccccccsssk.",
      ".kcclccccccccccccccccccccccsssk.",
      ".kcccccccccccccccccccccccccsssk.",
      ".kccccccccccccccccccccccccssssk.",
      ".ksscccssccccccsssccccsscsssssk.",
      "..ksssskkkkkkkkkkkkkkkkkkssssk..",
      "...kkkkttttttttttttttTTTTkkkk...",
      "......kttttttttttttttTTTTk......",
      "......kTTTTTTTTTTTTTTTTTTk......",
      "......kkkkkkkkkkkkkkkkkkkk......",
    ],
  },
} as const satisfies Record<
  string,
  { slot: "apron" | "hat"; name: string; x: number; y: number; rows: readonly string[] }
>;

type Variant = {
  palette: Palette;
  pattern: Pattern;
  trim: Palette;
  trimPattern?: Pattern;
  /** Mixed sets name their trim in the id. */
  mixed?: true;
};

const basics = (["cream", "berry", "mint", "sky"] as const).flatMap((palette) =>
  (["plain", "gingham", "dots", "stripes"] as const).map(
    (pattern): Variant => ({ palette, pattern, trim: palette === "cream" ? "berry" : "cream" }),
  ),
);

const variants: Variant[] = [
  ...basics,
  { palette: "lemon", pattern: "plain", trim: "basil", mixed: true },
  { palette: "lemon", pattern: "picnic", trim: "cream", mixed: true },
  { palette: "tangerine", pattern: "bigdots", trim: "cream", mixed: true },
  { palette: "basil", pattern: "breton", trim: "lemon", mixed: true },
  { palette: "plum", pattern: "diagonal", trim: "berry", mixed: true },
  { palette: "cocoa", pattern: "picnic", trim: "cream", mixed: true },
  { palette: "blueberry", pattern: "bigdots", trim: "lemon", mixed: true },
  { palette: "cream", pattern: "plain", trim: "sky", trimPattern: "gingham", mixed: true },
];

type Template = keyof typeof templates;
type BasicSlug = `${"cream" | "berry" | "mint" | "sky"}-${"plain" | "gingham" | "dots" | "stripes"}`;
type MixedSlug =
  | "lemon-plain-basil-trim"
  | "lemon-picnic-cream-trim"
  | "tangerine-bigdots-cream-trim"
  | "basil-breton-lemon-trim"
  | "plum-diagonal-berry-trim"
  | "cocoa-picnic-cream-trim"
  | "blueberry-bigdots-lemon-trim"
  | "cream-plain-sky-trim";

export type WearableId = `${Template}-${BasicSlug | MixedSlug}`;

export type Wearable = {
  slot: "apron" | "hat";
  name: string;
  starter: false;
  /** Solid cloth is common; anything with a pattern is rare. */
  rarity: "common" | "rare";
};

const pieces = new Map<string, { template: Template; variant: Variant }>();

function variantName({ palette, pattern, trim, trimPattern }: Variant) {
  return trimPattern
    ? `${palettes[palette].label} ${palettes[trim].label} trim`
    : `${palettes[palette].label} ${patterns[pattern].label}`;
}

export const wearables = Object.fromEntries(
  (Object.keys(templates) as Template[]).flatMap((template) =>
    variants.map((variant): [string, Wearable] => {
      const { palette, pattern, trim, trimPattern, mixed } = variant;
      const id = `${template}-${palette}-${pattern}${mixed ? `-${trim}-trim` : ""}`;
      pieces.set(id, { template, variant });
      return [
        id,
        {
          slot: templates[template].slot,
          name: `${variantName(variant)} ${templates[template].name}`,
          starter: false,
          rarity: pattern === "plain" && !trimPattern ? "common" : "rare",
        },
      ];
    }),
  ),
) as Record<WearableId, Wearable>;

const accented = (pattern: Pattern, x: number, y: number) => {
  const { tile } = patterns[pattern];
  const row = tile[y % tile.length];
  return row[x % row.length] === "1";
};

function pixelFill(key: string, x: number, y: number, variant: Variant) {
  const main = palettes[variant.palette];
  const trim = palettes[variant.trim];
  const onMain = accented(variant.pattern, x, y);
  const onTrim = accented(variant.trimPattern ?? "plain", x, y);
  switch (key) {
    case "k":
      return ink;
    case "l":
      return main.light;
    case "c":
      return onMain ? main.accent : main.base;
    case "s":
      return onMain ? main.accentShade : main.shade;
    case "t":
      return onTrim ? trim.accent : trim.base;
    case "T":
      return onTrim ? trim.accentShade : trim.shade;
    case "e":
      return "#c5e88a";
    case "g":
      return "#7dbe62";
    case "d":
      return "#43804a";
    default:
      return null;
  }
}

const drawn = new Map<string, WearableLayer>();

/** A piece's pixels, one path per color, or undefined for older clothes. */
export function wearableLayer(id: string): WearableLayer | undefined {
  const piece = pieces.get(id);
  if (!piece) return undefined;
  const saved = drawn.get(id);
  if (saved) return saved;

  const { x: left, y: top, rows } = templates[piece.template];
  const paths = new Map<string, string>();
  rows.forEach((row, dy) => {
    const y = top + dy;
    let dx = 0;
    while (dx < row.length) {
      const fill = pixelFill(row[dx], left + dx, y, piece.variant);
      let end = dx + 1;
      while (end < row.length && pixelFill(row[end], left + end, y, piece.variant) === fill) end += 1;
      if (fill) {
        const run = end - dx;
        paths.set(fill, `${paths.get(fill) ?? ""}M${left + dx} ${y}h${run}v1h-${run}z`);
      }
      dx = end;
    }
  });
  const layer = [...paths].map(([fill, d]) => ({ fill, d }));
  drawn.set(id, layer);
  return layer;
}
