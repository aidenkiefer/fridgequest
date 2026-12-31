// Shared tools for the costume sets in sets/: cloth colors, body shapes, and a pen
// that draws in the chef's own rows. Drawn like gear.mjs, with no generation.
import { alphaAt, getPixel, makeCanvas, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { PALETTES, THEMES } from "../rd/tools/cosmetic-designs.mjs";
import "./classics.mjs";
import { dye, lit } from "./gear.mjs";
import { oval, region } from "./heads.mjs";
import { CUSTOM, H, HAT_LIFT, INK, W } from "./template.mjs";

const ramp = (label, base, light, shade, accent, accentShade) => ({ label, base, light, shade, accent, accentShade });
Object.assign(PALETTES, {
  gold: ramp("Gold", "#f2b632", "#fff0a0", "#c17a22", "#fff6cf", "#e8bd84"),
  velvet: ramp("Velvet", "#b5263f", "#e0606c", "#7f1a35", "#fffdf2", "#dcd0b4"),
  purple: ramp("Purple", "#7a45a8", "#ab7ad0", "#552c7c", "#f2b632", "#c17a22"),
  forest: ramp("Forest", "#3f7a45", "#74ad62", "#2a5636", "#cfc88a", "#9c965c"),
  soot: ramp("Soot", "#34303f", "#5c566c", "#221f2c", "#8c97a6", "#657080"),
  slime: ramp("Slime", "#7fe04a", "#d8ff9a", "#3f9a3a", "#2f6b34", "#234f2a"),
  glow: ramp("Glow", "#5ff0c0", "#d6ffee", "#23a88a", "#1d6f68", "#154f50"),
  chrome: ramp("Chrome", "#d3dbe6", "#ffffff", "#97a3b8", "#4a86d8", "#2f5aa0"),
  space: ramp("Space", "#2b2a5e", "#5450a0", "#1b1a40", "#ffe48a", "#c9a04e"),
  fur: ramp("Fur", "#9a5f38", "#c98d58", "#6d4027", "#f0cf9a", "#c9a06a"),
  tiger: ramp("Tiger", "#f08a2c", "#ffc06a", "#b95a22", "#442336", "#442336"),
  stone: ramp("Stone", "#9aa08c", "#c8ccb4", "#6d7465", "#5c9a4a", "#3f7038"),
  sand: ramp("Sand", "#ecc987", "#fff0c4", "#c4955a", "#a87a45", "#86603a"),
  khaki: ramp("Khaki", "#c3a878", "#e4cfa0", "#94794f", "#6b5638", "#51402a"),
  ice: ramp("Ice", "#8fd4f0", "#e4f8ff", "#4f98c4", "#ffffff", "#cfe6f0"),
  ember: ramp("Ember", "#e2492c", "#ff9a4a", "#9c2a2a", "#ffd44f", "#e09a2c"),
  candy: ramp("Candy pink", "#ff8fbd", "#ffd0e4", "#d0588e", "#fffdf2", "#ecc8d6"),
  toast: ramp("Toast", "#e0a458", "#f8d392", "#a86a34", "#8a4e2a", "#6d3c22"),
  coal: ramp("Black", "#262431", "#4a4658", "#17151f", "#b5263f", "#7f1a35"),
  suit: ramp("Suit", "#3b4f7d", "#6379ab", "#293858", "#fffdf2", "#c9cfdc"),
  hivis: ramp("Hi-vis", "#ff7a1f", "#ffb066", "#c4501a", "#fff27a", "#d8c04a"),
  violet: ramp("Night violet", "#46308a", "#7a62c4", "#2e1f60", "#ffe48a", "#c9a04e"),
  ermine: ramp("Ermine", "#fffaf0", "#ffffff", "#d9cdb8", "#442336", "#442336"),
});
export const plain = (palette) => ({ palette });
export const themed = (palette, theme) => ({ palette, theme });
export const mod = (a, n) => ((a % n) + n) % n;

// ---- movement -------------------------------------------------------------
// A legendary may move a little. It is drawn once per frame, and anything that reads
// `turn` or `sway` changes. Frame 0 is the still picture, so it has to look finished.
export const clock = { frame: 0, frames: 16 };
/** Progress through the loop, from 0 to 1. `speed` is whole loops, so the end meets the start. */
export const turn = (speed = 1, offset = 0) => mod((clock.frame / clock.frames) * speed + offset, 1);
/** A smooth back and forth, from -1 to 1. */
export const sway = (speed = 1, offset = 0) => Math.sin(turn(speed, offset) * Math.PI * 2);

// Hats are written in the chef's own rows here, so a hood can follow the face.
const canvas = () => makeCanvas(W, H);
const pen = (lift) => {
  const c = canvas();
  const put = (left, top, color) => {
    const [x, y] = [Math.floor(left), Math.floor(top) + lift];
    if (x >= 0 && y >= 0 && x < W && y < H) setPixel(c, x, y, hexToRgb(color));
  };
  let above;
  const tools = {
    c, put,
    /** A second pen for small loose things, such as sparks. They go on after the chef's bold outline, which would swallow them. */
    get fx() { return (above ??= pen(lift)); },
    done() { if (above) c.fx = above.c; return c; },
    /** Fills a shape with cloth, an outline and light from the upper left. */
    add(test, cloth, { cy = 40, ...light } = {}) {
      dye(c, lit(region((dx, y) => test(dx, y - lift)), { ...light, cy: cy + lift }), typeof cloth === "string" ? plain(cloth) : cloth);
    },
    /** Small art from rows of letters. "." is clear. */
    art(rows, cx, top, colors, outline = false) {
      const at = (x, y) => (rows[y]?.[x] && rows[y][x] !== "." ? colors[rows[y][x]] : null);
      const left = Math.round(cx - rows[0].length / 2);
      for (let y = -1; y <= rows.length; y += 1) for (let x = -1; x <= rows[0].length; x += 1) {
        const near = at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1);
        const color = at(x, y) ?? (outline && near ? INK : null);
        if (color) put(left + x, top + y, color);
      }
    },
    /** A line of dots along the middle and mirrored, such as buttons or studs. */
    studs(spots, light, dark) {
      for (const [d, y] of spots) for (const side of [-1, 1]) {
        const x = Math.floor(40 + side * d);
        put(x, y, light); put(x + 1, y, dark); put(x, y + 1, dark); put(x + 1, y + 1, dark);
      }
    },
    /** The same shape on both sides. `test` sees the right side. */
    pair(test, cloth, { cx = 0, ...light } = {}) {
      for (const side of [-1, 1]) tools.add((dx, y) => dx * side > -1 && test(dx * side, y), cloth, { cx: cx * side, ...light });
    },
    ball(x, y, rx, ry, cloth, light) { tools.add((dx, v) => oval(dx, v, x, y, rx, ry), cloth, { cx: x, cy: y, rx: rx * 1.1, ry: ry * 1.1, ...light }); },
    /** A flat rectangle from the center line, such as a belt or a badge. */
    block(left, top, right, bottom, cloth, light) { tools.add((dx, y) => dx > left && dx < right && y > top && y < bottom, cloth, { flat: true, ...light }); },
    /** Flat color with no outline, for stripes and markings on cloth already drawn. */
    fill(test, color, shade = color) {
      for (let y = -lift; y < H - lift; y += 1) for (let x = 0; x < W; x += 1) if (test(x + 0.5 - 40, y + 0.5)) put(x, y, x > 48 ? shade : color);
    },
    dots(spots, color) { for (const [dx, y] of spots) put(Math.floor(40 + dx), y, color); },

    /** A straight rod between two points, for things held in the hand (about dx 25, row 79). */
    pole([ax, ay], [bx, by], cloth, r = 2.2) {
      const away = (dx, y) => {
        const t = Math.max(0, Math.min(1, ((dx - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
        return Math.hypot(dx - ax - t * (bx - ax), y - ay - t * (by - ay));
      };
      tools.rod((grow) => (dx, y) => away(dx, y) < r + grow, cloth);
    },
    /** A thin curve or rod that keeps its color: `shape(grow)` tests it at any thickness. */
    rod(shape, cloth) {
      tools.add(shape(0.8), cloth, { flat: true });
      const palette = PALETTES[typeof cloth === "string" ? cloth : cloth.palette];
      if (typeof cloth === "string") tools.fill(shape(-0.9), palette.base, palette.shade);
    },

    /** Small stars that take turns to flash. */
    twinkle(spots, color = "#ffffff") {
      spots.forEach(([dx, y], i) => {
        const size = [0, 1, 2, 1, 0][mod(clock.frame - Math.round((i * clock.frames) / spots.length), clock.frames)];
        if (size === undefined) return;
        tools.fx.dots([[dx, y]], color);
        for (let d = 1; d <= size; d += 1) tools.fx.dots([[dx - d, y], [dx + d, y], [dx, y - d], [dx, y + d]], color);
      });
    },
    /** A band of light that crosses everything drawn so far, then rests. */
    sweep(strength = 0.45, width = 9) {
      if (clock.frame < 1 || clock.frame > 11) return;
      const at = clock.frame * 12 - 14;
      for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
        const d = x + y * 0.5 - at;
        if (d < 0 || d >= width || !alphaAt(c, x, y)) continue;
        const [r, g, b] = getPixel(c, x, y);
        if (r === 68 && g === 35 && b === 54) continue; // leave the ink outline alone
        setPixel(c, x, y, [r, g, b].map((v) => Math.round(v + (255 - v) * strength)));
      }
    },

    // Clothes. The chin hides everything above row 62.
    body(cloth, hem = 84, light) { tools.add(torso(hem), cloth, { cy: 69, rx: 18, ry: 30, shine: false, ...light }); },
    robe(cloth, light) { tools.add(robe, cloth, { cy: 70, rx: 19, ry: 34, shine: false, ...light }); },
    cape(cloth) { tools.add(cape, cloth, { cy: 72, rx: 30, ry: 26, shine: false }); },
    /** Two open front panels. `gap` is half the opening at a row. */
    coat(cloth, gap = () => 5, hem = 85) { tools.pair((dx, y) => torso(hem)(dx, y) && dx > gap(y), cloth, { cx: 10, cy: 68, rx: 12, ry: 26, shine: false }); },
    belt(cloth, top = 75) { tools.add(belt(top), cloth, { flat: true }); },
    strap(way, cloth, width = 2.3) { tools.add((dx, y) => Math.abs(dx - way * (y - 71)) < width && y > 58 && y < 82 && torso(84)(dx, y), cloth, { flat: true }); },
    collar(cloth, drop = 67) { tools.pair((dx, y) => dx > -0.5 && dx < 11 && y > 59 && y < drop - Math.abs(dx - 5) * 0.5, cloth, { flat: true }); },
    tie(cloth) { tools.add((dx, y) => y > 62 && y < 78 && Math.abs(dx) < (y < 66 ? 2.6 : 1.8 + (y - 66) * 0.18) - Math.max(0, y - 75) * 1.1, cloth, { flat: true }); },
    trousers(cloth, top = 78) { tools.add((dx, y) => y > top && y < 86.5 && Math.abs(dx) < 16.4 && !(Math.abs(dx) < 1 && y > 82), cloth, { cy: 80, rx: 17, ry: 20, shine: false }); },

    // Headwear.
    /** A tall pointed hat that leans over at the tip, with a wide brim. */
    wizard(cloth, { lean = 10, brim = cloth, sash } = {}) {
      const cone = (dx, y, wide = 0) => { const t = (24 - y) / 29.5; return t > -0.05 && t < 1 && Math.abs(dx - lean * t * t) < 2.2 + wide + 21 * (1 - t) ** 0.85; };
      tools.add((dx, y) => cone(dx, y), cloth, { cx: 2, cy: 12, rx: 22, ry: 24, lines: (dx, y) => Math.abs(y - 6 - (dx - 3) * 0.25) < 0.5 && dx < 8 });
      tools.add((dx, y) => oval(dx, y, 0, 24.5 + Math.abs(dx) * 0.05, 37, 5.4, 2.3), brim, { cy: 24, rx: 38, ry: 6 });
      if (sash) tools.add((dx, y) => cone(dx, y) && y > 16 && y < 22.5, sash, { flat: true });
    },
    dome(cloth, { rx = 28, top = 1, base = 26, n = 2.3, ...light } = {}) { tools.add((dx, y) => oval(dx, y, 0, base, rx, base - top, n) && y < base, cloth, { cy: base - 4, rx, ry: base - top, ...light }); },
    band(cloth, top = 21, bottom = 28, half = 27.5, light) { tools.add((dx, y) => y > top && y < bottom && Math.abs(dx) < half, cloth, { cy: (top + bottom) / 2, rx: half, ry: 8, shine: false, ...light }); },
    /** A hood around the face, or a full mask when `open` tests the eyes only. */
    hood(cloth, { open = face(), rx = 30, top = 5, bottom = 62, n = 2.4, ...light } = {}) {
      tools.add((dx, y) => oval(dx, y, 0, top + 31, rx, 31, n) && y < bottom && !open(dx, y), cloth, { cy: 34, rx: rx + 1, ry: 34, ...light });
    },
  };
  return tools;
};
export const hat = (draw) => (design) => { const p = pen(HAT_LIFT); draw(p, design); return p.done(); };
export const outfit = (draw) => (design) => { const p = pen(0); draw(p, design); return p.done(); };

// ---- shared shapes --------------------------------------------------------
export const wide = (y) => Math.min(16.6, 13 + Math.max(0, y - 63) * 0.55); // the body between the arms
export const torso = (hem) => (dx, y) => y > 57 && y < hem && Math.abs(dx) < wide(y);
export const robe = (dx, y) => y > 57 && y < 87 && Math.abs(dx) < Math.min(18.6, wide(y) + Math.max(0, y - 80) * 0.4);
export const cape = (dx, y) => y > 62 && y < 86 && Math.abs(dx) < 23 + (y - 62) * 0.24;
export const belt = (at) => (dx, y) => y > at && y < at + 4 && Math.abs(dx) < wide(y);
export const face = (grow = 0) => (dx, y) => oval(dx, y, 0, 42, 23.5 + grow, 19.5 + grow, 2.4);
// Along a curve through three points, thick at the start and thin at the end.
export const horn = ([ax, ay], [bx, by], [cx, cy], from, to) => {
  const spine = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const [u, v, w] = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
    return [u * ax + v * bx + w * cx, u * ay + v * by + w * cy, from + (to - from) * t];
  });
  return (dx, y) => spine.some(([x, top, r]) => Math.hypot(dx - x, y - top) < r);
};

// ---- cloth ----------------------------------------------------------------
Object.assign(THEMES, {
  mail: { label: "Chain Mail", cell: (x, y) => (mod(x + (mod(y, 4) < 2 ? 0 : 2), 4) < 2 && mod(y, 2) === 0 ? ["#657080", "#4c5564"] : null) },
  ermine: { label: "Ermine", cell: (x, y) => (mod(x + (mod(Math.floor(y / 5), 2) ? 4 : 0), 8) === 3 && mod(y, 5) < 3 ? [INK, INK] : null) },
  brocade: { label: "Brocade", cell(x, y) { const [u, v] = [mod(x + (mod(Math.floor(y / 7), 2) ? 4 : 0), 8) - 3, mod(y, 7) - 3]; return Math.abs(u) + Math.abs(v) === 2 || (u === 0 && v === 0) ? ["#d98a3a", "#a8642a"] : null; } },
  harlequin: {
    label: "Harlequin",
    cell(x, y) {
      const inside = Math.abs(mod(x - 40, 10) - 4.5) / 5 + Math.abs(mod(y - 60, 14) - 6.5) / 7 < 1;
      return inside === x >= 40 ? ["#f2b632", "#c17a22"] : null;
    },
  },
});

export const eyes = (rx = 6.6, ry = 6.2, d = 10.2) => (dx, y) => oval(Math.abs(dx), y, d, 40.5, rx, ry, 2.6);
export { CUSTOM, INK, PALETTES, THEMES, oval };
export const COLORS = { r: "#d8412f", R: "#9c2a2a", w: "#fffdf2", W: "#d9cdb8", g: "#f2b632", G: "#c17a22", b: "#4a86d8", B: "#2f5aa0", l: "#fff0a0", s: "#c9d3dc", S: "#8c97a6", e: "#4fb26a", E: "#2f7a4c", k: "#442336", o: "#ff8a2b", O: "#cc5a24", p: "#ff8fbd", P: "#d0588e", c: "#5ff0c0", C: "#23a88a", v: "#7a45a8", V: "#552c7c", n: "#a4643a", N: "#6d4027", y: "#ffd44f", t: "#8fd4f0", T: "#4f98c4", x: "#7fe04a", X: "#3f9a3a" };

export const slugOf = (name) => name.toLowerCase().replaceAll("’", "").replaceAll(/[^a-z0-9]+/g, "-");
/**
 * One outfit: a hat, clothes or both. Each is [name, draw, options]. Options can hold
 * `wear` (palettes for sleeves, legs and gloves) and `open` (the hair stays out).
 */
export function costume(rarity, { hat: top, clothes }) {
  return [[top, "hat", hat], [clothes, "apron", outfit]].flatMap(([entry, slot, wrap]) => {
    if (!entry) return [];
    const [name, draw, options = {}] = entry;
    const slug = slugOf(name);
    CUSTOM[slug] = wrap(draw);
    return [{ slug, name, slot, rarity, shape: slug, cloth: plain("linen"), ...options }];
  });
}
