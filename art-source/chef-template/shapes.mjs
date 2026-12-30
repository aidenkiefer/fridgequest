// Six everyday shapes in common and uncommon versions, so the weekly shop has more
// than recolored berets and pocket aprons. Drawn like gear.mjs, with no generation.
import { makeCanvas, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { PALETTES } from "../rd/tools/cosmetic-designs.mjs";
import { PATTERNS } from "../rd/tools/cosmetic-variations.mjs";
import { area, asHat, dye, lit } from "./gear.mjs";
import { oval, region } from "./heads.mjs";
import { CUSTOM, H, INK, W, boxOf, paintCloth, rowsOf, shape } from "./template.mjs";

Object.assign(PATTERNS, {
  argyle: { label: "Argyle", tile: ["0000100000", "0001110000", "0011111000", "0111111100", "1111111110", "0111111100", "0011111000", "0001110000", "0000100000", "0000000000"] },
  houndstooth: { label: "Houndstooth", tile: ["11110010", "11110100", "11111000", "11111001", "00010000", "00100000", "01000000", "10000000"] },
});

const canvas = () => makeCanvas(W, H);
const put = (c, x, y, color) => { if (x >= 0 && y >= 0 && x < W && y < H) setPixel(c, x, y, hexToRgb(color)); };
const plainOf = ({ palette }) => ({ palette });

// ---- hats -----------------------------------------------------------------
const HATS = {
  "bucket-hat"({ cloth, trim }) {
    const c = canvas();
    const crown = (dx, y) => y > 6 && y < 25 && Math.abs(dx) < 18.5 + (y - 6) * 0.3 - Math.max(0, 9.5 - y) ** 2 * 0.45;
    dye(c, lit(area(crown), { cy: 20, rx: 24, ry: 19 }), cloth);
    dye(c, lit(area((dx, y) => crown(dx, y) && y > 17.5), { flat: true }), trim);
    // The brim slopes down and out, lower at the sides.
    const brim = (dx, y) => { const d = Math.abs(dx); return y > 21.6 + Math.max(0, d - 22) * 0.75 && y < 29.5 + d * d * 0.0042 && d < 33.5; };
    dye(c, lit(area(brim), { cy: 24, rx: 34, ry: 14, shine: false, lines: (dx, y) => Math.abs(y - (27 + dx * dx * 0.0042)) < 0.45 && Math.floor(Math.abs(dx) / 2) % 2 === 0 && Math.abs(dx) < 30 }), cloth);
    return c;
  },
  "picnic-boater"({ cloth, trim }) {
    const c = canvas();
    const crown = (dx, y) => y > 7 && y < 26 && Math.abs(dx) < 20 + (y - 7) * 0.08 - (y < 8.4 ? 1.2 : 0);
    dye(c, lit(area(crown), { cy: 18, rx: 16, ry: 30 }), cloth);
    dye(c, lit(area((dx, y) => crown(dx, y) && y > 17), { rx: 16, ry: 60, cy: 20, shine: false }), trim);
    dye(c, lit(area((dx, y) => oval(dx, y, 0, 27.4, 35, 4.6, 2.6)), { cy: 27, rx: 27, ry: 5.4 }), plainOf(cloth));
    return c;
  },
  "cat-ear-cap"({ cloth, trim }) {
    const c = canvas();
    for (const side of [-1, 1]) {
      const ear = (grow) => (dx, y) => { const d = dx * side; const rise = 18 - y; return rise > -4 && rise < 17 - grow * 1.5 && d > 6 + grow * 1.2 + Math.max(0, rise) * 0.82 && d < 28.5 - grow - Math.max(0, rise) * 0.38; };
      dye(c, lit(area(ear(0)), { cx: side * 20, cy: 14, rx: 12, ry: 16, shine: false }), cloth);
      dye(c, lit(area(ear(3.2)), { flat: true }), plainOf(trim));
      // Flaps keep the ears warm and frame the face.
      dye(c, lit(area((dx, y) => { const d = dx * side; return y > 26 && y < 42 && d > 23.6 && d < 30.4 - Math.max(0, y - 38) * 0.8; }), { cx: side * 25, cy: 32, rx: 8, ry: 14, shine: false }), cloth);
    }
    dye(c, lit(area((dx, y) => oval(dx, y, 0, 31, 28.5, 22.5, 2.3) && y < 31), { cy: 28 }), cloth);
    dye(c, lit(area((dx, y) => Math.abs(dx) < 29.4 && y > 25.4 && y < 31.6), { rx: 32, ry: 60, cy: 28, shine: false }), trim);
    return c;
  },
};

// ---- garments -------------------------------------------------------------
const COAT = rowsOf([14, 14, 14, 14, 14, 14, 14, 15, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 17, 17], 58);
const WEAR = {
  "chef-coat"({ cloth, trim }) {
    const c = canvas();
    const main = shape(COAT, { open: true });
    paintCloth(c, main, cloth, boxOf(main));
    // The front panel folds across and buttons down both sides.
    const edge = (y) => (y < 68 ? 11 - Math.floor((y - 60) * 0.5) : 7);
    for (let y = 60; y < 81; y += 1) put(c, 40 + edge(y), y, INK);
    dye(c, lit(region((dx, y) => y > 59 && y < 66 && Math.abs(dx) < 13 && y - 59 < 7 - Math.abs(Math.abs(dx) - 7) * 0.7), { flat: true }), trim);
    for (const y of [68, 72, 76]) for (const x of [34, 44]) {
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(c, x + a, y + b, a + b === 2 ? PALETTES[trim.palette].shade : PALETTES[trim.palette].base);
      put(c, x, y + 2, INK); put(c, x + 1, y + 2, INK);
    }
    return c;
  },
  "wrap-apron"({ cloth, trim }) {
    const c = canvas();
    const rows = rowsOf([12, 12, 12, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15, 15, 15, 16, 16, 16, 17, 17, 17, 17, 17, 16], 58);
    const main = shape(rows, { open: true });
    // One side crosses over the other, leaving a V of the white jacket at the neck.
    const over = (y) => 47 - (y - 60) * 1.05;
    const under = (y) => 32 + (y - 60) * 1.05;
    for (const k of [...main.cells.keys()]) { const [x, y] = [k % W, Math.floor(k / W)]; if (y < 68 && x > under(y) + 1 && x < over(y) - 1) main.cells.delete(k); }
    paintCloth(c, main, cloth, boxOf(main));
    const tone = PALETTES[trim.palette];
    for (let y = 60; y < 74; y += 1) {
      const x = Math.round(over(y));
      if (y < 68) { const u = Math.round(under(y)); put(c, u + 1, y, INK); put(c, u, y, tone.base); put(c, u - 1, y, tone.shade); put(c, u - 2, y, INK); }
      put(c, x - 1, y, INK); put(c, x, y, tone.base); put(c, x + 1, y, tone.shade); put(c, x + 2, y, INK);
    }
    // The skirt's open edge, then a sash tied at the side.
    for (let y = 74; y < 81; y += 1) put(c, 33 - Math.floor((y - 74) / 3), y, INK);
    dye(c, lit(region((dx, y) => Math.abs(dx) < 16.5 && y > 70.4 && y < 75.6), { rx: 17, ry: 40, cy: 72, shine: false }), trim);
    for (const [lean, end] of [[-0.18, 84], [0.3, 82]]) dye(c, lit(region((dx, y) => y > 74 && y < end && Math.abs(dx - 9.5 - (y - 74) * lean) < 2.3), { flat: true }), trim);
    dye(c, lit(region((dx, y) => oval(dx, y, 9.5, 73.2, 3.4, 3.4)), { flat: true }), trim);
    return c;
  },
  "sweater-vest"({ cloth, trim }) {
    const c = canvas();
    const main = shape(COAT, { open: true });
    const neck = (y) => 9.5 - (y - 60) * 0.85;
    for (const k of [...main.cells.keys()]) { const [x, y] = [k % W, Math.floor(k / W)]; if (Math.abs(x + 0.5 - 40) < neck(y) - 1) main.cells.delete(k); }
    paintCloth(c, main, cloth, boxOf(main));
    // A ribbed collar and hem.
    const tone = PALETTES[trim.palette];
    for (let y = 60; y < 74; y += 1) for (let x = 24; x < 56; x += 1) {
      const d = Math.abs(x + 0.5 - 40) - neck(y);
      if (d >= -1 && d < 0) put(c, x, y, INK); else if (d >= 0 && d < 2.6) put(c, x, y, x > 39 ? tone.shade : tone.base); else if (d >= 2.6 && d < 3.6) put(c, x, y, INK);
    }
    const hem = lit(region((dx, y) => Math.abs(dx) < 17.5 && y > 76 && y < 82), { flat: true });
    for (const [k, role] of hem.cells) if (role !== "ink" && (k % W) % 3 === 1) hem.cells.set(k, "shade");
    dye(c, hem, plainOf(trim));
    return c;
  },
};
Object.assign(CUSTOM, Object.fromEntries(Object.entries(HATS).map(([name, draw]) => [name, asHat(draw)])), WEAR);

// ---- the collection -------------------------------------------------------
// Each line is cloth, pattern, trim and an optional trim pattern. Solid cloth is
// common and a simple pattern is uncommon, as in docs/cosmetic-shop.md.
const SETS = {
  "bucket-hat": ["Bucket Hat", "hat", [
    ["olive", "plain", "bone"], ["navy", "plain", "mustard"], ["melon", "plain", "cream"], ["lemon", "plain", "basil"],
    ["mint", "gingham", "cream"], ["burgundy", "dots", "bone"], ["blueberry", "picnic", "cream"], ["tangerine", "breton", "cream"], ["cream", "bigdots", "plum"], ["teal", "diagonal", "tangerine"],
  ]],
  "picnic-boater": ["Picnic Boater", "hat", [
    ["comb", "plain", "berry"], ["comb", "plain", "navy"], ["bone", "plain", "basil"], ["cocoa", "plain", "tangerine"],
    ["comb", "plain", "berry", "stripes"], ["comb", "plain", "teal", "diagonal"], ["bone", "plain", "plum", "bigdots"], ["cream", "stripes", "berry"], ["lemon", "gingham", "sky"], ["sky", "breton", "cream"],
  ]],
  "cat-ear-cap": ["Cat Ear Cap", "hat", [
    ["charcoal", "plain", "melon"], ["tangerine", "plain", "cream"], ["cream", "plain", "cocoa"], ["shark", "plain", "melon"],
    ["tangerine", "stripes", "cream"], ["cocoa", "dots", "tangerine"], ["berry", "gingham", "cream"], ["plum", "bigdots", "lemon"], ["mint", "breton", "melon"], ["navy", "argyle", "mustard"],
  ]],
  "chef-coat": ["Chef Coat", "apron", [
    ["navy", "plain", "mustard"], ["burgundy", "plain", "bone"], ["mint", "plain", "cocoa"], ["charcoal", "plain", "tangerine"],
    ["bone", "houndstooth", "charcoal"], ["sky", "stripes", "navy"], ["berry", "gingham", "cream"], ["olive", "diagonal", "tangerine"], ["cream", "dots", "teal"], ["plum", "bigdots", "lemon"],
  ]],
  "wrap-apron": ["Wrap Apron", "apron", [
    ["navy", "plain", "berry"], ["rust", "plain", "bone"], ["basil", "plain", "cream"], ["plum", "plain", "lemon"],
    ["blueberry", "dots", "cream"], ["teal", "diagonal", "tangerine"], ["berry", "bigdots", "cream"], ["cream", "stripes", "navy"], ["mint", "picnic", "burgundy"], ["charcoal", "breton", "rust"],
  ]],
  "sweater-vest": ["Sweater Vest", "apron", [
    ["mustard", "plain", "cocoa"], ["teal", "plain", "bone"], ["melon", "plain", "burgundy"], ["olive", "plain", "tangerine"],
    ["navy", "argyle", "mustard"], ["burgundy", "argyle", "bone"], ["mint", "argyle", "teal"], ["tangerine", "breton", "cream"], ["sky", "bigdots", "navy"], ["cocoa", "houndstooth", "cream"],
  ]],
};
const title = (palette) => ({ shark: "Slate", teal: "Teal" })[palette] ?? PALETTES[palette].label;
export const SHAPE_DESIGNS = Object.entries(SETS).flatMap(([name, [label, slot, looks]]) => looks.map(([palette, pattern, trim, trimPattern]) => {
  const patterned = pattern !== "plain" || trimPattern;
  // Two solid straw boaters differ only by ribbon, so the ribbon is in the name.
  const words = pattern !== "plain" ? [title(palette), PATTERNS[pattern].label]
    : name === "picnic-boater" ? [title(trim), trimPattern ? PATTERNS[trimPattern].label : "", "Ribbon"] : [title(palette)];
  const full = [...words, label].filter(Boolean).join(" ").replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
  return {
    slug: full.toLowerCase().replaceAll(" ", "-"), name: full, slot, rarity: patterned ? "uncommon" : "common", shape: name,
    cloth: { palette, pattern }, trim: { palette: trim, pattern: trimPattern ?? "plain" },
  };
}));
