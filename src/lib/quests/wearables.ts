// Layered chef clothing. Batch 1, here, is four pieces in 24 color and pattern
// variations each. Batch 2's named designs are in wearable-designs.ts. The approved
// art is in art-source/rd/cosmetics; these grids redraw it to fit the chef's
// 40×44 canvas.
//
// Each piece is stored once as a grid, and a variation is that grid plus a cloth
// palette, a cloth pattern and a trim (pocket, straps or hat band).

import { arts, designs, newTemplates, swatch, type ClothBox, type Design } from "./wearable-designs.ts";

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
  steel: ramp("Steel", "#a9bfca", "#e8f1f4", "#7690a0", "#fffdf5", "#d5e3e8"),
  strawberry: ramp("Strawberry", "#ff695b", "#ffc0a8", "#bd3648", "#fff1bf", "#e4c590"),
  melon: ramp("Melon", "#ff8b89", "#ffc0bc", "#d64555"),
  comb: ramp("Honeycomb", "#ffe48a", "#fff6cf", "#efc04e"),
  night: ramp("Night", "#434c8c", "#6f7bc0", "#2d3263", "#fff1bf", "#d9b98a"),
  pond: ramp("Pond", "#2f7fa8", "#6fc0dc", "#1f5a80", "#8fd0f0", "#5a9cc4"),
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

export type Palette = keyof typeof palettes;
export type Pattern = keyof typeof patterns;

// Grid keys: "." clear, k outline; cloth c with light l and shade s;
// trim t with shade T; leaf e, g, d from light to dark.
const firstTemplates = {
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

const templates = { ...firstTemplates, ...newTemplates };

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

type FirstTemplate = keyof typeof firstTemplates;
export type Template = keyof typeof templates;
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

export type WearableId = `${FirstTemplate}-${BasicSlug | MixedSlug}` | keyof typeof designs;

export type Wearable = {
  slot: "apron" | "hat";
  name: string;
  starter: false;
  /** Solid cloth is common and simple patterns are uncommon. See docs/cosmetic-shop.md. */
  rarity: "common" | "uncommon" | "rare" | "legendary";
};

type Piece = Pick<Design, "template" | "cloth" | "trim" | "stamps">;

const pieces = new Map<string, Piece>();

function variantName({ palette, pattern, trim, trimPattern }: Variant) {
  return trimPattern
    ? `${palettes[palette].label} ${palettes[trim].label} trim`
    : `${palettes[palette].label} ${patterns[pattern].label}`;
}

function firstBatch(): [string, Wearable][] {
  return (Object.keys(firstTemplates) as FirstTemplate[]).flatMap((template) =>
    variants.map((variant): [string, Wearable] => {
      const { palette, pattern, trim, trimPattern, mixed } = variant;
      const id = `${template}-${palette}-${pattern}${mixed ? `-${trim}-trim` : ""}`;
      pieces.set(id, {
        template,
        cloth: { palette, pattern },
        trim: { palette: trim, pattern: trimPattern },
      });
      return [
        id,
        {
          slot: templates[template].slot,
          name: `${variantName(variant)} ${templates[template].name}`,
          starter: false,
          rarity: pattern === "plain" && !trimPattern ? "common" : "uncommon",
        },
      ];
    }),
  );
}

function namedDesigns(): [string, Wearable][] {
  return Object.entries<Design>(designs).map(([id, design]) => {
    pieces.set(id, design);
    const { name, rarity, template } = design;
    return [id, { slot: templates[template].slot, name, starter: false, rarity }];
  });
}

export const wearables = Object.fromEntries([...firstBatch(), ...namedDesigns()]) as Record<
  WearableId,
  Wearable
>;

const accented = (pattern: Pattern, x: number, y: number) => {
  const { tile } = patterns[pattern];
  const row = tile[y % tile.length];
  return row[x % row.length] === "1";
};

const fixed: Record<string, string> = {
  k: ink,
  e: "#c5e88a",
  g: "#7dbe62",
  d: "#43804a",
  Y: "#ffd44f",
};

function clothBox(rows: readonly string[], left: number, top: number): ClothBox {
  const isCloth = (x: number, y: number) => "cls".includes(rows[y - top]?.[x - left] ?? "-");
  const ys = rows.map((_, dy) => top + dy);
  const xs = Array.from(rows[0], (_, dx) => left + dx);
  const usedX = xs.filter((x) => ys.some((y) => isCloth(x, y)));
  const usedY = ys.filter((y) => xs.some((x) => isCloth(x, y)));
  const l = usedX[0];
  const [t, b] = [usedY[0], usedY[usedY.length - 1]];
  return {
    left: l,
    top: t,
    topAt: (x) => ys.find((y) => isCloth(x, y)) ?? t,
    bottomAt: (x) => ys.findLast((y) => isCloth(x, y)) ?? b,
  };
}

function clothFill(key: string, x: number, y: number, piece: Piece, box: ClothBox) {
  const onTrim = "tuT".includes(key);
  const { palette, pattern = "plain", art } = onTrim ? piece.trim : piece.cloth;
  const shaded = key === "s" || key === "T";
  const drawing = art && arts[art](x, y, box);
  if (drawing) return swatch(drawing, shaded);
  const colors = palettes[palette];
  if (key === "l" || key === "u") return colors.light;
  if (accented(pattern, x, y)) return shaded ? colors.accentShade : colors.accent;
  return shaded ? colors.shade : colors.base;
}

function paint(piece: Piece) {
  const { x: left, y: top, rows } = templates[piece.template];
  const box = clothBox(rows, left, top);
  const pixels = new Map<string, string>();
  rows.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx += 1) {
      const key = row[dx];
      if (key === ".") continue;
      const [x, y] = [left + dx, top + dy];
      pixels.set(`${x},${y}`, fixed[key] ?? clothFill(key, x, y, piece, box));
    }
  });
  for (const stamp of piece.stamps ?? []) {
    const filled = (dx: number, dy: number) => (stamp.rows[dy]?.[dx] ?? ".") !== ".";
    for (let dy = -1; dy <= stamp.rows.length; dy += 1) {
      for (let dx = -1; dx <= stamp.rows[0].length; dx += 1) {
        const [x, y] = [stamp.x + dx, stamp.y + dy];
        if (y < 0) continue;
        const near = filled(dx - 1, dy) || filled(dx + 1, dy) || filled(dx, dy - 1) || filled(dx, dy + 1);
        if (filled(dx, dy)) pixels.set(`${x},${y}`, swatch(stamp.rows[dy][dx], false));
        else if (stamp.raised && near) pixels.set(`${x},${y}`, ink);
      }
    }
  }
  return pixels;
}

const drawn = new Map<string, WearableLayer>();

/** A piece's pixels, one path per color, or undefined for older clothes. */
export function wearableLayer(id: string): WearableLayer | undefined {
  const piece = pieces.get(id);
  if (!piece) return undefined;
  const saved = drawn.get(id);
  if (saved) return saved;

  const pixels = paint(piece);
  const paths = new Map<string, string>();
  for (let y = 0; y < 44; y += 1) {
    for (let x = 0; x < 40; ) {
      const fill = pixels.get(`${x},${y}`);
      let end = x + 1;
      if (fill) {
        while (pixels.get(`${end},${y}`) === fill) end += 1;
        paths.set(fill, `${paths.get(fill) ?? ""}M${x} ${y}h${end - x}v1h-${end - x}z`);
      }
      x = end;
    }
  }
  const layer = [...paths].map(([fill, d]) => ({ fill, d }));
  drawn.set(id, layer);
  return layer;
}
