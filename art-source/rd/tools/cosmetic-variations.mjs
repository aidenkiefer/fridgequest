// Color and pattern variations of the four cosmetics-batch-1 candidates.
//   node art-source/rd/tools/cosmetic-variations.mjs
// Reads the unedited Retro Diffusion PNGs, sorts their pixels into masks
// (outline, cloth, light, shade, details) and colors them with the cosmetic
// pipeline's own palettes, patterns and colorizePart. No generation.
// The garments stay at candidate size: these are NOT fitted chef layers.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { blit, fill, getPixel, makeCanvas, overlay, scaleNearest, setPixel } from "../../cosmetics/tools/lib/canvas.mjs";
import { colorizePart } from "../../cosmetics/tools/lib/compose.mjs";
import { drawText } from "../../cosmetics/tools/lib/font.mjs";
import { PALETTES as REPO_PALETTES, PATTERNS as REPO_PATTERNS, hexToRgb } from "../../cosmetics/tools/lib/palettes.mjs";
import { decodePng, encodePng } from "../../cosmetics/tools/lib/png.mjs";

const rd = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const W = 40;
const H = 44;
const INK = "#442336"; // the chef's own outline

const ramp = (label, base, light, shade, accent = "#fffdf5", accentShade = "#e4d3b0") =>
  ({ label, base, light, shade, accent, accentShade });
// Extra ramps in the same format, from the 24-color art palette.
export const PALETTES = {
  ...REPO_PALETTES,
  lemon: ramp("Lemon", "#ffd44f", "#fff1bf", "#e99a2c"),
  tangerine: ramp("Tangerine", "#ff9638", "#ffc98a", "#d4622a"),
  basil: ramp("Basil", "#7dbe62", "#c5e88a", "#43804a"),
  plum: ramp("Plum", "#a866a8", "#d3a2d3", "#70407a", "#ffc0a8", "#c98a9a"),
  cocoa: ramp("Cocoa", "#b56f3d", "#e6a457", "#7d4a37", "#fff1bf", "#d9b98a"),
  blueberry: ramp("Blueberry", "#4a8fbd", "#8fd0f0", "#2f5f8c", "#ffd44f", "#d9a43c"),
};
export const PATTERNS = {
  ...REPO_PATTERNS,
  picnic: { label: "Picnic", tile: ["11110000", "11110000", "11110000", "11110000", "00001111", "00001111", "00001111", "00001111"] },
  breton: { label: "Breton", tile: ["0", "0", "0", "1"] },
  diagonal: { label: "Diagonal", tile: ["110000", "011000", "001100", "000110", "000011", "100001"] },
  bigdots: { label: "Big dots", tile: ["00000000", "01100000", "01100000", "00000000", "00000000", "00000110", "00000110", "00000000"] },
};

const hex = (p) => [...p.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("");
const is = (...list) => (c) => list.includes(c);
const ink = is("482835");
const pale = is("fff1bf", "e4c590", "ffc0a8", "fffdf2");
const leaf = is("c5e88a", "7dbe62", "43804a");

// Each classify(x, y, color) returns [part, role] for one non-edge pixel.
export const TEMPLATES = {
  "stitch-pocket-apron": {
    name: "Stitch Pocket Apron",
    source: "market-pocket-apron/lite-0.png", slot: "apron", trimName: "pocket",
    classify(x, y, c) {
      const onPocket = x >= 11 && x <= 28 && y >= 26 && y <= 36;
      if (onPocket && (x === 11 || x === 28 || y === 26 || y === 36)) return ["trim", "outline"];
      if (onPocket) {
        if (y === 29) return ["trim", x % 3 === 0 ? "cloth" : "shade"];
        return ["trim", x === 27 || y === 35 ? "shade" : "cloth"];
      }
      if (ink(c)) return ["main", "outline"];
      if (y < 12 || x < 5 || x > 33) return ["trim", "cloth"];
      if (y === 41 || (x > 20 && is("d4622a", "ff695b", "bd3648")(c))) return ["main", "shade"];
      return ["main", x < 21 && pale(c) ? "light" : "cloth"];
    },
  },
  "market-pocket-apron": {
    name: "Market Pocket Apron",
    source: "market-pocket-apron/lite-1.png", slot: "apron", trimName: "pocket",
    classify(x, y, c) {
      const onPocket = x >= 11 && x <= 28 && y >= 27 && y <= 39;
      if (onPocket && ink(c)) return ["trim", "outline"];
      if (onPocket && x > 11 && x < 28 && !(y === 38 && x === 12)) {
        if (y === 29) return ["trim", x % 3 === 0 ? "cloth" : "shade"];
        return ["trim", is("e4c590", "e6a457", "a866a8", "70407a")(c) && x > 12 ? "shade" : "cloth"];
      }
      if (ink(c)) return ["main", "outline"];
      if (y < 11 || x < 7 || x > 34 || (y < 25 && x > 32)) return ["trim", y === 10 && x > 14 && x < 23 ? "shade" : "cloth"];
      if (is("d4622a")(c) || y >= 41) return ["main", "shade"];
      return ["main", x < 21 && (pale(c) || c === "ffd44f") ? "light" : "cloth"];
    },
  },
  "apple-hat": {
    name: "Apple Hat",
    source: "little-lemon-beret/lite-0.png", slot: "hat", trimName: "band",
    classify(x, y, c) {
      if (leaf(c) && y <= 15) return ["main", "details", `#${c}`];
      if (y >= 35) return ["trim", x >= 26 || y === 37 ? "shade" : "cloth"];
      if (y === 34) return ["trim", "outline"];
      if (ink(c)) return ["main", y > 20 || x > 25 ? "shade" : y <= 12 && x > 14 ? "outline" : "cloth"];
      if (c === "fff1bf") return ["main", "light"];
      if (x < 6 && c === "ffc0a8") return ["main", "cloth"];
      return ["main", c === "ffd44f" ? "cloth" : "shade"];
    },
  },
  "little-lemon-beret": {
    name: "Little Lemon Beret",
    source: "little-lemon-beret/lite-1.png", slot: "hat", trimName: "band",
    classify(x, y, c) {
      if (leaf(c) && y <= 12) return ["main", "details", `#${c}`];
      const onBand = (y >= 30 && x >= 8 && x <= 31) || (y === 29 && x >= 8 && x <= 28);
      if (y === 33) return ["trim", "shade"];
      if (onBand) return ["trim", ink(c) || c === "7d4a37" || (y === 29 && x === 8) ? "outline" : x >= 26 ? "shade" : "cloth"];
      if (ink(c) || c === "9a6a50" || (y === 28 && c === "7d4a37")) return ["main", "outline"];
      if (c === "fff1bf" || (c === "e4c590" && y < 25)) return ["main", "light"];
      return ["main", c === "ffd44f" || c === "7d4a37" ? "cloth" : "shade"];
    },
  },
};

// Pixels touching transparency always become outline, so every shape is closed.
export const buildMasks = (name) => masksFrom(TEMPLATES[name]);

export function masksFrom({ source, classify }) {
  const art = decodePng(readFileSync(join(rd, "cosmetics", source)));
  const open = (x, y) => x < 0 || y < 0 || x >= W || y >= H || art.data[(y * W + x) * 4 + 3] === 0;
  const part = () => Object.fromEntries(["outline", "cloth", "light", "shade", "details"].map((r) => [r, makeCanvas(W, H)]));
  const parts = { main: part(), trim: part() };
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      if (open(x, y)) continue;
      const edge = open(x - 1, y) || open(x + 1, y) || open(x, y - 1) || open(x, y + 1);
      const [which, role, color] = edge ? ["main", "outline"] : classify(x, y, hex(getPixel(art, x, y)));
      const target = parts[which];
      if (role === "light" || role === "shade") setPixel(target.cloth, x, y, [255, 255, 255]);
      setPixel(target[role], x, y, role === "outline" ? hexToRgb(INK) : role === "details" ? hexToRgb(color) : [255, 255, 255]);
    }
  }
  return parts;
}

export function colorize(parts, { palette, pattern, trim, trimPattern = "plain" }, origin = [0, 0]) {
  const out = colorizePart(parts.main, PALETTES[palette], PATTERNS[pattern], origin);
  overlay(out, colorizePart(parts.trim, PALETTES[trim], PATTERNS[trimPattern], origin));
  return out;
}

const basics = Object.keys(REPO_PALETTES).flatMap((palette) =>
  Object.keys(REPO_PATTERNS).map((pattern) => ({ palette, pattern, trim: palette === "cream" ? "berry" : "cream" })));
const mix = (palette, pattern, trim, trimPattern) => ({ palette, pattern, trim, trimPattern });
const specials = [
  mix("lemon", "plain", "basil"), mix("lemon", "picnic", "cream"), mix("tangerine", "bigdots", "cream"), mix("basil", "breton", "lemon"),
  mix("plum", "diagonal", "berry"), mix("cocoa", "picnic", "cream"), mix("blueberry", "bigdots", "lemon"), mix("cream", "plain", "sky", "gingham"),
];
export const VARIANTS = [...basics, ...specials];
export const labelOf = (v) => v.trimPattern
  ? `${PALETTES[v.palette].label} ${PALETTES[v.trim].label} trim`
  : `${PALETTES[v.palette].label} ${PATTERNS[v.pattern].label}`;
// Rarity ladder: docs/cosmetic-shop.md. Solid cloth is common, a simple pattern is uncommon.
// Themed patterns, ornaments and rarer pieces come from cosmetic-designs.mjs.
export const rarityOf = (v) => (v.pattern === "plain" && !v.trimPattern ? "common" : "uncommon");
export const slugOf = (v) => [v.palette, v.pattern, ...(specials.includes(v) ? [v.trim, "trim"] : [])].join("-");

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const COLS = 8;
  const SCALE = 3;
  const CW = W * SCALE + 16;
  const CH = H * SCALE + 32;
  rmSync(join(rd, "cosmetics/variations"), { recursive: true, force: true });
  const items = [];
  for (const name of Object.keys(TEMPLATES)) {
    const parts = buildMasks(name);
    const dir = join(rd, "cosmetics/variations", name);
    mkdirSync(join(dir, "masks"), { recursive: true });
    for (const [which, roles] of Object.entries(parts)) {
      for (const [role, canvas] of Object.entries(roles)) {
        if (canvas.data.some(Boolean)) writeFileSync(join(dir, "masks", `${which}-${role}.png`), encodePng(canvas));
      }
    }
    const rows = Math.ceil(VARIANTS.length / COLS);
    const sheet = makeCanvas(CW * COLS + 8, CH * rows + 24);
    fill(sheet, hexToRgb("#fff8e4"));
    drawText(sheet, `${TEMPLATES[name].name} VARIATIONS  CANDIDATE SIZE 40X44 AT ${SCALE}X  NOT FITTED TO THE CHEF`, 8, 8, hexToRgb(INK), 1);
    VARIANTS.forEach((variant, i) => {
      const image = colorize(parts, variant);
      writeFileSync(join(dir, `${slugOf(variant)}.png`), encodePng(image));
      items.push({
        slug: `${name}-${slugOf(variant)}`,
        name: `${labelOf(variant)} ${TEMPLATES[name].name}`,
        slot: TEMPLATES[name].slot,
        rarity: rarityOf(variant),
        template: name,
        palette: variant.palette,
        pattern: variant.pattern,
        [`${TEMPLATES[name].trimName}Palette`]: variant.trim,
        [`${TEMPLATES[name].trimName}Pattern`]: variant.trimPattern ?? "plain",
        file: `${name}/${slugOf(variant)}.png`,
      });
      const x = 12 + (i % COLS) * CW;
      const y = 24 + Math.floor(i / COLS) * CH;
      blit(sheet, scaleNearest(image, SCALE), x, y);
      drawText(sheet, labelOf(variant), x, y + H * SCALE + 6, hexToRgb(INK), 1);
      drawText(sheet, rarityOf(variant), x, y + H * SCALE + 14, hexToRgb(rarityOf(variant) === "uncommon" ? "#43804a" : "#7d4a37"), 1);
    });
    writeFileSync(join(rd, "_review", `cosmetics-batch-1-variations-${name}.png`), encodePng(sheet));
  }
  writeFileSync(join(rd, "cosmetics/variations/catalog.json"), `${JSON.stringify({
    status: "approved designs at candidate size, not fitted to the chef",
    source: "art-source/rd/tools/cosmetic-variations.mjs",
    items,
  }, null, 2)}\n`);
  console.log(`${Object.keys(TEMPLATES).length} templates x ${VARIANTS.length} variations`);
}
