// The pieces from before this template, redrawn on it: the app's ten original
// clothes and the ruffle cafe apron. The other batch 1 and 2 shapes are in template.mjs.
import { makeCanvas } from "../cosmetics/tools/lib/canvas.mjs";
import { DESIGNS, PALETTES } from "../rd/tools/cosmetic-designs.mjs";
import { TEMPLATES as FIRST, VARIANTS, labelOf, rarityOf, slugOf } from "../rd/tools/cosmetic-variations.mjs";
import { area, asHat, dye, lit } from "./gear.mjs";
import { oval } from "./heads.mjs";
import { BIB, CUSTOM, H, W, apronBox, boxOf, mark, paintCloth, part, rowsOf, shape, stamp } from "./template.mjs";

// The original clothes had a cloth and a hem color; these ramps keep both.
const ramp = (label, base, light, shade) => ({ label, base, light, shade, accent: "#fffdf5", accentShade: "#e4d3b0" });
Object.assign(PALETTES, {
  linen: ramp("Linen", "#fefcf1", "#ffffff", "#e4d3b0"),
  butter: ramp("Butter", "#ffe9a0", "#fff8d8", "#e0b84a"),
  cinnamon: ramp("Cinnamon", "#c4844e", "#e6b07a", "#8a4e32"),
});

const HEART = ["CC.CC", "CCCCC", "CCCCC", ".CCC.", "..C.."];

CUSTOM["classic-apron"] = ({ cloth }) => {
  const c = makeCanvas(W, H);
  const main = shape(rowsOf([...BIB, 15, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 15, 14, 12], 58), { open: true });
  paintCloth(c, main, cloth, boxOf(main));
  stamp(c, HEART, 37, 69, true);
  return c;
};

CUSTOM["ruffle-cafe-apron"] = ({ cloth, trim }) => {
  const c = makeCanvas(W, H);
  // The ruffle's scallops, then the skirt over it, then the waistband.
  const scallop = (dx) => 82.6 - Math.abs(((Math.abs(dx) + 2) % 7) - 3.5) * 0.7;
  dye(c, lit(area((dx, y) => Math.abs(dx) < 18.5 && y > 74 && y < scallop(dx)), { cy: 74, rx: 24, ry: 12, shine: false }), trim);
  const skirt = shape(rowsOf([11, 11, 11, 11, 11, 11, 11, 11, 13, 14, 15, 16, 16, 16, 16, 16, 16, 16, 16], 58), { open: true });
  paintCloth(c, skirt, cloth, apronBox(skirt, cloth));
  const band = part();
  for (const y of [66, 67]) for (let x = 27; x < 53; x += 1) mark(band, x, y, y === 67 || x > 46 ? "shade" : "cloth");
  dye(c, band, { palette: trim.palette });
  return c;
};

CUSTOM["classic-toque"] = asHat(({ cloth }) => {
  const c = makeCanvas(W, H);
  const puff = (dx, y) => oval(dx, y, 0, 11, 15, 10) || oval(dx, y, -17, 14, 11.5, 9) || oval(dx, y, 17, 14, 11.5, 9);
  const seams = (dx, y) => (Math.abs(dx + 9.5 - (y - 16) * 0.2) < 0.6 || Math.abs(dx - 9.5 + (y - 16) * 0.2) < 0.6) && y > 14 && y < 21;
  dye(c, lit(area((dx, y) => puff(dx, y) || (Math.abs(dx) < 21 && y > 13 && y < 24)), { cy: 15, rx: 29, ry: 15, lines: seams }), cloth);
  dye(c, lit(area((dx, y) => Math.abs(dx) < 23 && y > 21 && y < 32), { cy: 24, rx: 24, ry: 24, shine: false }), cloth);
  return c;
});

CUSTOM["classic-baker-cap"] = asHat(({ cloth }) => {
  const c = makeCanvas(W, H);
  dye(c, lit(area((dx, y) => oval(dx, y, 0, 17, 29, 10.5, 2.4)), { cy: 16, rx: 29, ry: 11 }), cloth);
  dye(c, lit(area((dx, y) => Math.abs(dx) < 25 && y > 22 && y < 32), { cy: 26, rx: 26, ry: 24, shine: false }), cloth);
  return c;
});

const plain = (palette) => ({ palette });
const apron = (slug, palette) => ({ slug, slot: "apron", shape: "classic-apron", cloth: plain(palette) });
const hat = (slug, shapeName, palette) => ({ slug, slot: "hat", shape: shapeName, cloth: plain(palette) });
export const CLASSIC_DESIGNS = [
  apron("white", "linen"), apron("strawberry", "berry"), apron("mint", "mint"), apron("gingham", "butter"), apron("cocoa", "cinnamon"),
  hat("toque", "classic-toque", "linen"), hat("berry", "classic-toque", "berry"), hat("mint-toque", "classic-toque", "mint"),
  hat("baker", "classic-baker-cap", "butter"), hat("bandana", "biker-bandana", "sky"),
];

// Batch 1's variations as designs, so every batch draws the same way.
export const VARIATION_DESIGNS = Object.entries(FIRST).flatMap(([name, { name: label, slot }]) =>
  VARIANTS.map((variant) => ({
    slug: `${name}-${slugOf(variant)}`,
    name: `${labelOf(variant)} ${label}`,
    slot,
    rarity: rarityOf(variant),
    shape: name,
    cloth: { palette: variant.palette, pattern: variant.pattern },
    trim: { palette: variant.trim, pattern: variant.trimPattern ?? "plain" },
  })));
export { DESIGNS as NAMED_DESIGNS };
