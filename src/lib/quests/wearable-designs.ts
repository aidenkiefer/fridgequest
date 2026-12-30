// Cosmetics batch 2: 28 named designs on six new shapes and the four from batch 1.
// The approved art is in art-source/rd/cosmetics/designs; the shapes, themed
// patterns and ornaments here are redrawn to fit the chef's 40×44 canvas.
import type { Palette, Pattern, Template } from "./wearables.ts";

// Same grid keys as wearables.ts, plus trim light u and brass button Y.
export const newTemplates = {
  "button-mushroom-cap": {
    slot: "hat",
    name: "Button Mushroom Cap",
    x: 6,
    y: 2,
    rows: [
      "........kkkkkkkkkkkk........",
      ".....kkkllcccccccccckkk.....",
      "...kkccllccccccccccccsskk...",
      "..kcccllccccccccccccccsssk..",
      ".kccclccccccccccccccccssssk.",
      "kcccccccccccccccccccccsssssk",
      "kcccccccccccccccccccccsssssk",
      "kccccccccccccccccccccssssssk",
      "ksccccccccccccccccccsssssssk",
      "ksssccccccccccccccsssssssssk",
      ".ksssskkkkkkkkkkkkkkkkssssk.",
      "..kkkkTTTTTTTTTTTTTTTTkkkk..",
      ".....kttttttttttttTTTTk.....",
      ".....kttttttttttttTTTTk.....",
      ".....kkkkkkkkkkkkkkkkkk.....",
    ],
  },
  "sunny-side-beret": {
    slot: "hat",
    name: "Sunny-Side Beret",
    x: 5,
    y: 4,
    rows: [
      "..........kkkkkkkkkk..........",
      "......kkkkcccccccccckkkk......",
      "...kkkccccccccccccccccccckk...",
      "..kcccccccctttttttcccccccccsk.",
      ".kcccccccctuutttttTcccccccccsk",
      ".kccccccctuttttttttTccccccccsk",
      "kcccccccctttttttttTTcccccccssk",
      "kcccccccctttttttttTTcccccccssk",
      "kscccccccctttttttTTcccccccsssk",
      ".ksscccccccTTTTTTTcccccccsssk.",
      "..kkssccccccccccccccccssskkk..",
      "....kkkssscccccccsssssskk.....",
      ".......kkkkkkkkkkkkkkkk.......",
    ],
  },
  "stockpot-helmet": {
    slot: "hat",
    name: "Stockpot Helmet",
    x: 4,
    y: 2,
    rows: [
      "........kkkkkkkkkkkkkkkk........",
      "......kkllllllllllllllllkk......",
      "....kkllllccccccccccccllllkk....",
      ".kkkkklllllllllllllllllssskkkkk.",
      "kttkksssssssssssssssssssssskkttk",
      "kTTkkcllccccccccccccccssssskkTTk",
      ".kkkkcllccccccccccccccssssskkkk.",
      "....kclcccccccccccccccsssssk....",
      "....kclcccccccccccccccsssssk....",
      "....kclcccccccccccccccsssssk....",
      "....kclcccccccccccccccsssssk....",
      "....kccccccccccccccccssssssk....",
      "....kkcccccccccccccssssssskk....",
      ".....kksssssssssssssssssskk.....",
      ".......kkkkkkkkkkkkkkkkkk.......",
    ],
  },
  "knotted-kerchief": {
    slot: "hat",
    name: "Knotted Kerchief",
    x: 5,
    y: 1,
    rows: [
      "...kkkkkk............kkkkkk...",
      "..kuttttTkk........kkuttttTk..",
      "..kutttttTTkkkkkkkkuttttttTk..",
      "..kttttttTTkutttTkTttttttTTk..",
      "..kttttttTTkttttTkTtttttTTTk..",
      "..kTttttTTkkttTTTkkTTttttTTk..",
      "...kTTTTkkcckkkkkkccckTTTTk...",
      "..kkkkkkclcccckkccccccskkkkk..",
      ".kcllccccccckkkkkkccccccccssk.",
      ".kclcccccckk......kkccccccssk.",
      "kclcccccck..........kccccccssk",
      "kcccccckk............kkccccssk",
      "kccccck................kcccssk",
      "kcccck..................kccssk",
      "kcccsk..................kcsssk",
      ".kccsk..................kcssk.",
      "..kkk....................kkk..",
    ],
  },
  "ruffle-cafe-apron": {
    slot: "apron",
    name: "Ruffle Cafe Apron",
    x: 11,
    y: 30,
    rows: [
      "...ktk......ktk...",
      "...ktkkkkkkkktk...",
      "...kclcccccccsk...",
      "...kcccccccccsk...",
      "kkkTttttttttttTkkk",
      "..kclccccccccssk..",
      "..kcccccccccsssk..",
      ".kcccccccccccsssk.",
      "kttTttTttTttTttTTk",
      "kttTttTttTttTttTTk",
      ".kkkkkkkkkkkkkkkk.",
    ],
  },
  "kitchen-overalls": {
    slot: "apron",
    name: "Kitchen Overalls",
    x: 11,
    y: 30,
    rows: [
      "..kcck......kcsk..",
      "..kcYk......kYsk..",
      "..kcckkkkkkkkcsk..",
      "..kccktttttTkcsk..",
      "..kcckttttTTkcsk..",
      "..kccckkkkkkccsk..",
      "..kclccccccccssk..",
      "..kclccccccccssk..",
      "..kccccccccccssk..",
      "..kcccccckcccssk..",
      "..kcccsk..kcccsk..",
      "..kTttTk..kTttTk..",
      "..kkkkkk..kkkkkk..",
    ],
  },
} as const;

/** One letter per color, with the darker version used on shaded cloth. */
const swatches = {
  C: ["#fff1bf", "#e4c590"],
  W: ["#fffdf2", "#e4d3b0"],
  Y: ["#ffd44f", "#e99a2c"],
  y: ["#e99a2c", "#c47a22"],
  o: ["#ff9638", "#d4622a"],
  O: ["#d4622a", "#a84a22"],
  r: ["#ff695b", "#bd3648"],
  R: ["#bd3648", "#8c2838"],
  p: ["#ffc0a8", "#e08f80"],
  l: ["#c5e88a", "#7dbe62"],
  v: ["#7dbe62", "#43804a"],
  V: ["#43804a", "#2f5f38"],
  t: ["#e6a457", "#b56f3d"],
  B: ["#b56f3d", "#7d4a37"],
  a: ["#8fd0f0", "#4a8fbd"],
  m: ["#9be4be", "#3d9a72"],
  g: ["#d5e3e8", "#8fa9b6"],
  "#": ["#442336", "#442336"],
} as const;

type Swatch = keyof typeof swatches;

export const swatch = (key: string, shaded: boolean) => swatches[key as Swatch][shaded ? 1 : 0];

/** Where the cloth lies on the canvas, for art that follows its edges. */
export type ClothBox = {
  left: number;
  top: number;
  topAt: (x: number) => number;
  bottomAt: (x: number) => number;
};

type Art = (x: number, y: number, box: ClothBox) => string | null;

const mod = (a: number, n: number) => ((a % n) + n) % n;
const cell = (rows: readonly string[], x: number, y: number) => {
  const key = rows[y]?.[x];
  return key && key !== "." ? key : null;
};

const slice = (rind: string, pulp: string) =>
  [".RRR.", "RPWPR", "RWWWR", "RPWPR", ".RRR."].map((row) =>
    row.replaceAll("R", rind).replaceAll("P", pulp),
  );
const lemon = slice("y", "Y");
const orange = slice("O", "o");
const ripples = [".aa...", "......", "......", "....a."];
const honeyDrips = [2, 4, 2, 2, 5, 5, 1, 3, 3, 2, 4, 3, 2, 3, 6, 2, 2];

/** Art drawn over the cloth. Each returns a swatch letter, or null for plain cloth. */
export const arts = {
  citrus: (x, y, { left, top }) => {
    const u = mod(x - left - 1, 12);
    const v = mod(y - top - 1, 12);
    return cell(lemon, u, v) ?? cell(orange, u - 6, v - 2);
  },
  strawberry: (x, y, { left, topAt }) => {
    if (y - topAt(x) < [2, 1, 1, 2][mod(x - left, 4)]) return "v";
    const u = mod(x, 6);
    const v = mod(y, 4);
    return (u === 1 && v === 1) || (u === 4 && v === 3) ? "C" : null;
  },
  watermelon: (x, y, { bottomAt }) => {
    const up = bottomAt(x) - y;
    if (up < 3) return "VvW"[up];
    const u = mod(x, 6);
    const v = mod(y, 6);
    return (u === 1 && v === 1) || (u === 4 && v === 4) ? "#" : null;
  },
  honey: (x, y, { left, topAt }) => {
    if (y - topAt(x) < honeyDrips[mod(x - left, honeyDrips.length)]) return "y";
    return mod(x + 2 * mod(y >> 1, 2), 4) === 0 ? "Y" : null;
  },
  stars: (x, y) => (mod(x * 5 + y * 3, 17) === 0 ? "C" : null),
  ripples: (x, y, { top }) => cell(ripples, mod(x + 4 * mod((y - top) >> 2, 2), 6), mod(y - top, 4)),
  lace: (x, y, { bottomAt }) => {
    const up = bottomAt(x) - y;
    return up < 1 || (up < 2 && mod(x, 2)) ? "W" : null;
  },
  icing: (x, y, { left, topAt }) => {
    const length = [3, 5, 5, 3, 4, 6, 4][mod(x - left, 7)];
    const depth = y - topAt(x);
    if (depth >= length) return null;
    return depth === length - 1 ? "g" : "W";
  },
  bunting: (x, y, { left, top }) => {
    const u = mod(x - left, 4);
    const flag = "rYva"[mod((x - left) >> 2, 4)];
    return (y === top && u < 3) || (y === top + 1 && u === 1) ? flag : null;
  },
} as const satisfies Record<string, Art>;

export type ArtId = keyof typeof arts;

export type Cloth = { palette: Palette; pattern?: Pattern; art?: ArtId };

/** A small ornament at a fixed spot. `raised` gives it its own outline. */
export type Stamp = { x: number; y: number; rows: readonly string[]; raised?: true };

const cherry: Stamp = { x: 18, y: 0, rows: [".vl", "rpr", "rrR", ".R."], raised: true };
const moon = (x: number, y: number): Stamp => ({ x, y, rows: [".YY.", "YY..", "YY.Y", ".YYY"] });
const fish = (x: number, y: number): Stamp => ({ x, y, rows: ["W.ooo..", "WWoWo#o", "W.oooo."] });
const butter = (y: number): Stamp => ({ x: 17, y, rows: ["CYYYYy", "YYYYyy"], raised: true });
const sprig: Stamp = { x: 17, y: 0, rows: ["..l..", "l.v.l", ".vVv."], raised: true };
const starPick: Stamp = { x: 17, y: 0, rows: ["..Y..", "YYYYy", ".Yyy.", ".y.y."], raised: true };

export type Design = {
  name: string;
  rarity: "common" | "uncommon" | "rare" | "legendary";
  template: Template;
  cloth: Cloth;
  trim: Cloth;
  stamps?: readonly Stamp[];
};

const plain = (palette: Palette, extra?: Omit<Cloth, "palette">): Cloth => ({ palette, ...extra });

export const designs = {
  "button-mushroom-cap": { name: "Button Mushroom Cap", rarity: "common", template: "button-mushroom-cap", cloth: plain("cocoa"), trim: plain("cream") },
  "sunny-side-beret": { name: "Sunny-Side Beret", rarity: "common", template: "sunny-side-beret", cloth: plain("cream"), trim: plain("lemon") },
  "steel-stockpot-helmet": { name: "Steel Stockpot Helmet", rarity: "common", template: "stockpot-helmet", cloth: plain("steel"), trim: plain("cocoa") },
  "berry-knotted-kerchief": { name: "Berry Knotted Kerchief", rarity: "common", template: "knotted-kerchief", cloth: plain("berry"), trim: plain("berry") },
  "tangerine-ruffle-cafe-apron": { name: "Tangerine Ruffle Cafe Apron", rarity: "common", template: "ruffle-cafe-apron", cloth: plain("tangerine"), trim: plain("cream") },
  "denim-kitchen-overalls": { name: "Denim Kitchen Overalls", rarity: "common", template: "kitchen-overalls", cloth: plain("blueberry"), trim: plain("sky") },
  "gingham-knotted-kerchief": { name: "Gingham Knotted Kerchief", rarity: "uncommon", template: "knotted-kerchief", cloth: plain("berry", { pattern: "gingham" }), trim: plain("berry", { pattern: "gingham" }) },
  "picnic-ruffle-cafe-apron": { name: "Picnic Ruffle Cafe Apron", rarity: "uncommon", template: "ruffle-cafe-apron", cloth: plain("mint", { pattern: "picnic" }), trim: plain("cream") },
  "citrus-slice-beret": { name: "Citrus Slice Beret", rarity: "rare", template: "little-lemon-beret", cloth: plain("mint", { art: "citrus" }), trim: plain("lemon") },
  "citrus-slice-stitch-pocket-apron": { name: "Citrus Slice Stitch Pocket Apron", rarity: "rare", template: "stitch-pocket-apron", cloth: plain("mint"), trim: plain("tangerine"), stamps: [{ x: 16, y: 34, rows: ["OooWWooO", "OoWooWoO", "mOoWWoOm", "mmOOOOmm"] }, { x: 15, y: 32, rows: ["YWY", ".Y."] }, { x: 21, y: 32, rows: ["YWY", ".Y."] }] },
  "strawberry-patch-hat": { name: "Strawberry Patch Hat", rarity: "rare", template: "apple-hat", cloth: plain("strawberry", { art: "strawberry" }), trim: plain("cream") },
  "strawberry-patch-market-pocket-apron": { name: "Strawberry Patch Market Pocket Apron", rarity: "rare", template: "market-pocket-apron", cloth: plain("strawberry", { art: "strawberry" }), trim: plain("cream"), stamps: [{ x: 19, y: 31, rows: ["CC", "Ct", "tB"] }] },
  "watermelon-mushroom-cap": { name: "Watermelon Mushroom Cap", rarity: "rare", template: "button-mushroom-cap", cloth: plain("melon", { art: "watermelon" }), trim: plain("cream") },
  "watermelon-ruffle-cafe-apron": { name: "Watermelon Ruffle Cafe Apron", rarity: "rare", template: "ruffle-cafe-apron", cloth: plain("melon", { art: "watermelon" }), trim: plain("basil"), stamps: [{ x: 17, y: 33, rows: ["#..#..#"] }] },
  "cupcake-cap": { name: "Cupcake Cap", rarity: "rare", template: "button-mushroom-cap", cloth: plain("melon", { art: "icing" }), trim: plain("cocoa", { pattern: "stripes" }), stamps: [cherry] },
  "butter-pat-stockpot-helmet": { name: "Butter Pat Stockpot Helmet", rarity: "rare", template: "stockpot-helmet", cloth: plain("tangerine"), trim: plain("cocoa"), stamps: [butter(1)] },
  "herb-garden-beret": { name: "Herb Garden Beret", rarity: "rare", template: "little-lemon-beret", cloth: plain("cream", { pattern: "dots" }), trim: plain("basil"), stamps: [sprig] },
  "carrot-patch-overalls": { name: "Carrot Patch Overalls", rarity: "rare", template: "kitchen-overalls", cloth: plain("basil"), trim: plain("cocoa"), stamps: [{ x: 17, y: 31, rows: ["l.vl.v", "oo.oo.", "oO.oO."] }] },
  "heart-patch-stitch-pocket-apron": { name: "Heart Patch Stitch Pocket Apron", rarity: "rare", template: "stitch-pocket-apron", cloth: plain("berry", { pattern: "breton" }), trim: plain("cream"), stamps: [{ x: 17, y: 34, rows: [".r.r.", "rrrrr", ".rrr.", "..r.."] }] },
  "cat-paw-market-pocket-apron": { name: "Cat Paw Market Pocket Apron", rarity: "rare", template: "market-pocket-apron", cloth: plain("plum", { art: "lace" }), trim: plain("cocoa"), stamps: [{ x: 17, y: 35, rows: ["p.p.p.", ".ppp..", ".ppp.."] }] },
  "bunting-stitch-pocket-apron": { name: "Bunting Stitch Pocket Apron", rarity: "rare", template: "stitch-pocket-apron", cloth: plain("cream", { art: "bunting" }), trim: plain("sky") },
  "lace-knotted-kerchief": { name: "Lace Knotted Kerchief", rarity: "rare", template: "knotted-kerchief", cloth: plain("plum", { art: "lace" }), trim: plain("plum") },
  "honey-drip-sunny-side-beret": { name: "Honey Drip Sunny-Side Beret", rarity: "legendary", template: "sunny-side-beret", cloth: plain("cream", { art: "honey" }), trim: plain("lemon"), stamps: [butter(3)] },
  "honey-drip-ruffle-cafe-apron": { name: "Honey Drip Ruffle Cafe Apron", rarity: "legendary", template: "ruffle-cafe-apron", cloth: plain("comb", { art: "honey" }), trim: plain("cream") },
  "midnight-snack-mushroom-cap": { name: "Midnight Snack Mushroom Cap", rarity: "legendary", template: "button-mushroom-cap", cloth: plain("night", { art: "stars" }), trim: plain("lemon"), stamps: [moon(10, 6), starPick] },
  "midnight-snack-overalls": { name: "Midnight Snack Overalls", rarity: "legendary", template: "kitchen-overalls", cloth: plain("night", { art: "stars" }), trim: plain("plum"), stamps: [{ x: 15, y: 36, rows: [".YY", "YY.", ".YY"] }, { x: 18, y: 31, rows: [".Y.", "YYy"] }] },
  "koi-pond-stockpot-helmet": { name: "Koi Pond Stockpot Helmet", rarity: "legendary", template: "stockpot-helmet", cloth: plain("pond", { art: "ripples" }), trim: plain("tangerine"), stamps: [fish(16, 9), sprig] },
  "koi-pond-market-pocket-apron": { name: "Koi Pond Market Pocket Apron", rarity: "legendary", template: "market-pocket-apron", cloth: plain("pond", { art: "ripples" }), trim: plain("pond"), stamps: [{ x: 17, y: 32, rows: ["p.p.p", "pWpWp"] }, fish(16, 35)] },
} as const satisfies Record<string, Design>;
