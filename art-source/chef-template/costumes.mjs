// Full costumes for the themed loot boxes: a hat and an outfit that belong together.
// See docs/loot-box-themes.md. Drawn like gear.mjs, with no generation.
import { makeCanvas, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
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
  ermine: ramp("Ermine", "#fffaf0", "#ffffff", "#d9cdb8", "#442336", "#442336"),
});
const plain = (palette) => ({ palette });
const themed = (palette, theme) => ({ palette, theme });
const mod = (a, n) => ((a % n) + n) % n;

// Hats are written in the chef's own rows here, so a hood can follow the face.
const canvas = () => makeCanvas(W, H);
const pen = (lift) => {
  const c = canvas();
  const put = (x, y, color) => { if (x >= 0 && y + lift >= 0 && x < W && y + lift < H) setPixel(c, x, y + lift, hexToRgb(color)); };
  return {
    c, put,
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
  };
};
const hat = (draw) => (design) => { const p = pen(HAT_LIFT); draw(p, design); return p.c; };
const outfit = (draw) => (design) => { const p = pen(0); draw(p, design); return p.c; };

// ---- shared shapes --------------------------------------------------------
const wide = (y) => Math.min(16.6, 13 + Math.max(0, y - 63) * 0.55); // the body between the arms
const torso = (hem) => (dx, y) => y > 57 && y < hem && Math.abs(dx) < wide(y);
const robe = (dx, y) => y > 57 && y < 87 && Math.abs(dx) < Math.min(18.6, wide(y) + Math.max(0, y - 80) * 0.4);
const cape = (dx, y) => y > 62 && y < 86 && Math.abs(dx) < 23 + (y - 62) * 0.24;
const belt = (at) => (dx, y) => y > at && y < at + 4 && Math.abs(dx) < wide(y);
const face = (grow = 0) => (dx, y) => oval(dx, y, 0, 42, 23.5 + grow, 19.5 + grow, 2.4);
// Along a curve through three points, thick at the start and thin at the end.
const horn = ([ax, ay], [bx, by], [cx, cy], from, to) => {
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
  harlequin: {
    label: "Harlequin",
    cell(x, y) {
      const inside = Math.abs(mod(x - 40, 10) - 4.5) / 5 + Math.abs(mod(y - 60, 14) - 6.5) / 7 < 1;
      return inside === x >= 40 ? ["#f2b632", "#c17a22"] : null;
    },
  },
});

// ---- Royal Court ----------------------------------------------------------
const PLUME = { r: "#d8412f", R: "#9c2a2a", w: "#fffdf2", W: "#d9cdb8", g: "#f2b632", G: "#c17a22", b: "#4a86d8", B: "#2f5aa0", l: "#fff0a0", s: "#c9d3dc", S: "#8c97a6", e: "#4fb26a", E: "#2f7a4c" };
const HATS = {
  "kettle-helm": hat(({ add, put, studs }, { cloth }) => {
    // A mail coif frames the face, and the pointed helm sits on it.
    add((dx, y) => oval(dx, y, 0, 38, 30, 28, 2.5) && y > 20 && y < 63 && !face()(dx, y), themed("iron", "mail"), { cy: 38, rx: 31, ry: 30, shine: false });
    add((dx, y) => y < 25 && y > 1 && Math.abs(dx) < 25 * Math.min(1, ((y - 1) / 24) ** 0.62), cloth, { cy: 20, rx: 27, ry: 22 });
    add((dx, y) => Math.abs(dx) < 2.6 && y > -2 && y < 23, cloth, { flat: true });
    add((dx, y) => Math.abs(dx) < 33 && Math.abs(y - 23.5 - Math.abs(dx) * 0.16) < 3.4 - Math.abs(dx) * 0.03, cloth, { cy: 25, rx: 36, ry: 9 });
    studs([[9, 19], [17, 20]], "#e8f1f4", "#657080");
    for (let x = 14; x < 32; x += 1) put(x, Math.round(22.5 + (40 - x) * 0.16), PALETTES[cloth.palette].light);
  }),
  "feather-cap": hat(({ add }, { cloth, trim }) => {
    // The feather stands behind the cap.
    add(horn([16, 18], [31, 12], [31, -1], 6, 3.4), trim, { cx: 26, cy: 8, rx: 13, ry: 16, shine: false, lines: (dx, y) => y > 1 && horn([16, 18], [31, 12], [31, -1], 0.7, 0.7)(dx, y) });
    add((dx, y) => oval(dx, y, -1.5, 18, 30, 13, 2.2), cloth, { cx: -2, cy: 17, rx: 31, ry: 13 });
    add((dx, y) => y > 21.5 && y < 29 && Math.abs(dx) < 27, cloth, { cy: 25, rx: 28, ry: 8, shine: false });
    add((dx, y) => oval(dx, y, 17, 24, 3.6, 3.6), "gold", { cx: 17, cy: 24, rx: 4, ry: 4 });
  }),
  "jester-cap": hat(({ add }, { cloth, trim }) => {
    add(horn([-4, 17], [-24, -6], [-34, 19], 13, 3), cloth, { cx: -14, cy: 14, rx: 26, ry: 18 });
    add(horn([4, 17], [24, -6], [34, 19], 13, 3), trim, { cx: 18, cy: 14, rx: 20, ry: 18 });
    add(horn([0, 18], [0, 6], [0, -1], 11, 3), "velvet", { cy: 12, rx: 12, ry: 16 });
    for (const [x, y] of [[-34.5, 22], [34.5, 22], [0, -2]]) add((dx, v) => oval(dx, v, x, y, 3.7, 3.7), "gold", { cx: x, cy: y, rx: 4, ry: 4, lines: (dx, v) => Math.abs(dx - x) < 0.6 && v > y + 0.4 });
    for (let i = -3; i <= 3; i += 1) add((dx, y) => Math.abs(dx - i * 8) < 4.2 - Math.max(0, y - 26) * 0.8 && y > 21 && y < 31, mod(i, 2) ? cloth : trim, { flat: true });
  }),
  "ranger-hood": hat(({ add, art }, { cloth }) => {
    const opening = (dx, y) => oval(dx, y, 0, 42, 23, 21.5 + Math.max(0, 6 - Math.abs(dx)) * 0.35, 2.2);
    // Leaf ears, then the hood with its point.
    for (const side of [-1, 1]) add((dx, y) => { const d = dx * side; return d > 24 && d < 39.5 && Math.abs(y - 41 + (d - 24) * 0.5) < 5.4 * Math.sqrt(Math.max(0, (39.5 - d) / 15)); }, "olive", { cx: side * 31, cy: 38, rx: 9, ry: 7, shine: false, lines: (dx, y) => Math.abs(y - 41 + (dx * side - 24) * 0.5) < 0.5 && dx * side < 37 });
    add((dx, y) => (oval(dx, y, 0, 36, 30, 31, 2.4) || oval(dx, y, 0, 12, 13 - Math.max(0, 10 - y) * 1.1, 14, 2)) && y < 62 && !opening(dx, y), cloth, { cy: 34, rx: 31, ry: 34 });
    add((dx, y) => !opening(dx, y) && oval(dx, y, 0, 42, 25.8, 24.4, 2.2) && y < 62, "leather", { flat: true });
    art(["..l..", ".leE.", ".leE.", "leEEe", "leEEe", ".eEe.", "..E.."], 40, 14, PLUME, true);
  }),
  "executioner-hood": hat(({ add }, { cloth }) => {
    const holes = (dx, y) => oval(Math.abs(dx), y, 10.2, 40.5, 6.6, 6.2, 2.6);
    add((dx, y) => (oval(dx, y, 0, 37, 30.5, 31, 2.5) || oval(dx, y, 0, 13, 9 - Math.max(0, 8 - y), 13, 2)) && y < 63 - Math.abs(dx) * 0.16 && !holes(dx, y), cloth, {
      cy: 34, rx: 31, ry: 34, lines: (dx, y) => Math.abs(dx) < 0.6 && y > 8 && y < 33,
    });
  }),
  "royal-crown": hat(({ add, art }, { cloth, trim }) => {
    add((dx, y) => oval(dx, y, 0, 18, 23.5, 16, 2.4) && y < 22, trim, { cy: 14, rx: 24, ry: 17, lines: (dx) => Math.abs(Math.abs(dx) - 8) < 0.6 });
    const tips = [[0, 1], [-12.5, 3], [12.5, 3], [-24, 7], [24, 7]];
    add((dx, y) => y < 28.5 && Math.abs(dx) < 27.6 - Math.max(0, y - 21) * 0.25 && (y > 20 || tips.some(([x, top]) => y > top && Math.abs(dx - x) < 1.6 + (y - top) * 0.3)), cloth, { cy: 20, rx: 30, ry: 18 });
    for (const [x, y] of tips) add((dx, v) => oval(dx, v, x, y, 3.2, 3.2), "ermine", { cx: x, cy: y, rx: 3.6, ry: 3.6 });
    art([".rr.", "rwrR", "rrrR", ".RR."], 40, 21, PLUME, true);
    for (const x of [27, 53]) art([".bb.", "bwbB", "bbbB", ".BB."], x, 21, PLUME, true);
    for (const x of [17, 63]) art([".e.", "ewE", ".E."], x, 21, PLUME, true);
  }),
  "royal-tiara": hat(({ add, art }, { cloth }) => {
    const arc = (dx) => 35 - Math.sqrt(Math.max(0, 1 - (dx / 30) ** 2)) * 17; // follows the head
    add((dx, y) => { const line = arc(dx); const peak = 15 * Math.exp(-((dx / 5.5) ** 2)) + 6 * Math.exp(-(((Math.abs(dx) - 12) / 3) ** 2)) + 3.5 * Math.exp(-(((Math.abs(dx) - 20.5) / 2.2) ** 2)); return Math.abs(dx) < 27 && y < line + 4 && y > line - peak; }, cloth, { cy: 14, rx: 30, ry: 18 });
    art(["..b..", ".bwb.", "bwbbB", "bbbbB", ".bbB.", "..B.."], 40, 7, PLUME, true);
    for (const x of [28, 52]) art([".r.", "rwR", ".R."], x, 13, PLUME, true);
    for (const d of [6, 18, 24]) for (const side of [-1, 1]) { art(["w"], 40 + side * d, Math.round(arc(d) + 1), PLUME); }
  }),
  "golden-helm": hat(({ add, art }, { cloth, trim }) => {
    // A long plume falls behind the helm, which keeps the face open.
    add(horn([2, 8], [26, -12], [36, 24], 7.5, 3), trim, { cx: 18, cy: 6, rx: 22, ry: 20, lines: (dx, y) => mod(Math.round(dx * 0.8 + y * 0.6), 9) === 0 && dx > 8 });
    const opening = (dx, y) => Math.abs(dx) < 21.5 && y > 29 && y < 57.5 && !(Math.abs(dx) < 2.2 && y < 37 - Math.abs(dx) * 1.4);
    add((dx, y) => (oval(dx, y, 0, 35, 31, 32, 2.5) && y < 62 - Math.max(0, 9 - Math.abs(dx)) * 0.4) && !opening(dx, y), cloth, { cy: 34, rx: 32, ry: 34 });
    add((dx, y) => Math.abs(dx) < 2.9 && y > 1 && y < 30, cloth, { flat: true });
    // The raised visor, with breathing slits.
    add((dx, y) => oval(dx, y, 0, 24, 29.5, 8.5, 3) && y < 30, cloth, { cy: 22, rx: 30, ry: 10, lines: (dx, y) => Math.abs(y - 23) < 0.6 && Math.abs(dx) > 6 && Math.abs(dx) < 22 && mod(Math.floor(dx), 5) !== 0 });
    for (const side of [-1, 1]) add((dx, y) => oval(dx, y, side * 27.5, 27, 4.2, 4.2), "ermine", { cx: side * 27.5, cy: 27, rx: 4.6, ry: 4.6 });
    art([".r.r.", "rwrrR", "rrrrR", ".rrR.", "..R.."], 40, 20, PLUME, true);
  }),
};

const OUTFITS = {
  "guard-tabard": outfit(({ add, art, studs }, { cloth, trim }) => {
    add(torso(84), themed("iron", "mail"), { cy: 70, rx: 18, ry: 30, shine: false });
    add((dx, y) => y > 57 && y < 86 && Math.abs(dx) < 11.5, cloth, { cy: 68, rx: 12, ry: 26, shine: false });
    add(belt(75), trim, { flat: true });
    studs([[1, 76]], "#fff0a0", "#c17a22");
    art(["..g..", ".ggg.", "ggggg", "g.g.g", "..g..", "..g.."], 40, 66, PLUME);
  }),
  "page-doublet": outfit(({ add, studs }, { cloth, trim }) => {
    add(torso(81), cloth, { cy: 68, rx: 18, ry: 30, shine: false, lines: (dx, y) => Math.abs(dx) < 0.6 && y > 66 });
    add((dx, y) => y > 74 && y < 84 && Math.abs(dx) < 16.8 && !(Math.abs(dx) < 1.2 && y > 79), cloth, { cy: 76, rx: 18, ry: 12, shine: false, lines: (dx, y) => mod(Math.floor(Math.abs(dx)), 6) === 5 && y > 78 });
    add(belt(73), "leather", { flat: true });
    add((dx, y) => y > 59 && y < 67.5 - Math.abs(Math.abs(dx) - 5.5) * 0.5 && Math.abs(dx) < 12, trim, { flat: true, lines: (dx) => Math.abs(dx) < 0.6 });
    studs([[2.6, 69]], "#fff0a0", "#c17a22");
    studs([[0.6, 74]], "#fff0a0", "#c17a22");
  }),
  "jester-motley": outfit(({ add, studs }, { cloth }) => {
    add(torso(84), cloth, { cy: 70, rx: 18, ry: 30, shine: false });
    for (const [x, color] of [[-12, "velvet"], [12, "velvet"], [-6, "gold"], [6, "gold"], [0, "purple"]]) {
      add((dx, y) => y > 57 && y < 70 && Math.abs(dx - x) < 4.2 - Math.max(0, y - 63) * 0.62, color, { flat: true });
    }
    studs([[0, 70], [6, 70], [12, 70]], "#fff0a0", "#c17a22");
    add(belt(77), "velvet", { flat: true });
  }),
  "ranger-cloak": outfit(({ add, art, studs }, { cloth, trim }) => {
    add(cape, cloth, { cy: 72, rx: 30, ry: 26, shine: false });
    add(torso(83), trim, { cy: 68, rx: 18, ry: 30, shine: false });
    add((dx, y) => Math.abs(dx - (y - 70) * 0.9) < 2.4 && y > 60 && y < 80 && torso(83)(dx, y), "leather", { flat: true });
    add(belt(75), "leather", { flat: true });
    studs([[0.6, 76]], "#fff0a0", "#c17a22");
    // The cloak's two edges meet at a leaf clasp.
    for (const side of [-1, 1]) add((dx, y) => { const d = dx * side; return y > 58 && y < 86 && d < 17 && d > Math.min(13, 1 + Math.max(0, y - 66) * 0.95); }, cloth, { cx: side * 10, cy: 68, rx: 12, ry: 24, shine: false });
    art(["..l..", ".leE.", "leEEe", ".eEe.", "..E.."], 40, 63, PLUME, true);
  }),
  "executioner-harness": outfit(({ add, studs }, { cloth, trim }) => {
    add(torso(85), cloth, { cy: 68, rx: 18, ry: 30, shine: false });
    for (const side of [-1, 1]) add((dx, y) => Math.abs(dx * side - (74 - y) * 0.95) < 2.3 && y > 58 && y < 77 && torso(85)(dx, y), trim, { flat: true });
    add((dx, y) => y > 74 && y < 80 && Math.abs(dx) < wide(y), trim, { flat: true });
    add((dx, y) => oval(dx, y, 0, 67.5, 4.2, 4.2, 3), "iron", { cy: 67.5, rx: 4.6, ry: 4.6 });
    add((dx, y) => Math.abs(dx) < 4 && y > 73.5 && y < 81 && !(Math.abs(dx) < 1.6 && y > 76 && y < 79), "iron", { flat: true });
    studs([[8, 77], [13, 77]], "#e8f1f4", "#657080");
  }),
  "royal-mantle": outfit(({ add, art, studs }, { cloth, trim }) => {
    add((dx, y) => cape(dx, y) || (y > 84 && y < 87.5 && Math.abs(dx) < 28.5), cloth, { cy: 72, rx: 30, ry: 26, shine: false });
    add((dx, y) => y > 82.5 && y < 87.5 && Math.abs(dx) < 28.8, trim, { flat: true });
    add(robe, "ermine", { cy: 70, rx: 19, ry: 34, shine: false });
    add((dx, y) => robe(dx, y) && Math.abs(dx) < 7, "gold", { cy: 70, rx: 8, ry: 34, shine: false });
    for (const side of [-1, 1]) add((dx, y) => robe(dx, y) && dx * side > 6 + Math.max(0, y - 68) * 0.12, cloth, { cx: side * 12, cy: 70, rx: 10, ry: 30, shine: false });
    for (const side of [-1, 1]) add((dx, y) => robe(dx, y) && y > 66 && Math.abs(dx * side - 7.4 - Math.max(0, y - 68) * 0.12) < 2.4, trim, { flat: true });
    add((dx, y) => oval(dx, y, 0, 59, 17, 11.5, 2.4) && y > 57, trim, { cy: 62, rx: 18, ry: 13, shine: false });
    add((dx, y) => oval(dx, y, 0, 71.5, 4, 4), "gold", { cy: 71, rx: 4.4, ry: 4.4 });
    art([".r.", "rwR", ".R."], 40, 70, PLUME);
    studs([[0.6, 80]], "#fff0a0", "#c17a22");
  }),
  "golden-armor": outfit(({ add, art, studs }, { cloth, trim }) => {
    add(cape, trim, { cy: 72, rx: 30, ry: 26, shine: false });
    add((dx, y) => y > 74 && y < 86.5 && Math.abs(dx) < 17.5 && !(Math.abs(dx) < 1 && y > 82), themed("iron", "mail"), { cy: 78, rx: 19, ry: 14, shine: false });
    // Skirt plates, then the breastplate with its ridge and crest.
    for (const side of [-1, 1]) add((dx, y) => { const d = dx * side; return d > 1.4 && d < 17.6 && y > 75 && y < 85.5 - Math.abs(d - 9) * 0.35; }, cloth, { cx: side * 9, cy: 78, rx: 9, ry: 9, lines: (dx, y) => Math.abs(y - 80) < 0.6 });
    add((dx, y) => torso(77)(dx, y) && y < 77 - Math.abs(dx) * 0.12, cloth, { cy: 67, rx: 18, ry: 14 });
    add((dx, y) => y > 57 && y < 65 && Math.abs(dx) < 13, cloth, { flat: true });
    add(belt(75), "leather", { flat: true });
    art(["rr.rr", "rwrrR", "rrrrR", ".rrR.", "..R.."], 40, 67, PLUME, true);
    studs([[0.6, 76]], "#fff0a0", "#c17a22");
    studs([[10, 68], [10, 72]], "#fff0a0", "#c17a22");
  }),
};
Object.assign(CUSTOM, HATS, OUTFITS);

const piece = (slot) => (name, rarity, shape, rest = {}) => ({ name, slot, rarity, shape, ...rest });
const [H1, A1] = [piece("hat"), piece("apron")];
export const ROYAL_COURT = [
  H1("Guard’s Kettle Helm", "common", "kettle-helm", { cloth: plain("iron") }),
  A1("Guard’s Tabard", "common", "guard-tabard", { cloth: plain("velvet"), trim: plain("leather"), wear: { sleeves: "iron", legs: "charcoal" } }),
  H1("Page’s Feather Cap", "common", "feather-cap", { cloth: plain("forest"), trim: plain("ermine") }),
  A1("Page’s Doublet", "common", "page-doublet", { cloth: plain("forest"), trim: plain("ermine"), wear: { sleeves: "forest", legs: "bone" } }),
  H1("Jester’s Cap", "uncommon", "jester-cap", { cloth: plain("purple"), trim: plain("gold") }),
  A1("Jester’s Motley", "uncommon", "jester-motley", { cloth: themed("purple", "harlequin"), wear: { sleeves: "purple", legs: "gold" } }),
  H1("Elf Ranger’s Hood", "uncommon", "ranger-hood", { cloth: plain("forest") }),
  A1("Elf Ranger’s Cloak", "uncommon", "ranger-cloak", { cloth: plain("forest"), trim: plain("olive"), wear: { sleeves: "olive", legs: "leather", gloves: "leather" } }),
  H1("Executioner’s Hood", "uncommon", "executioner-hood", { cloth: plain("soot") }),
  A1("Executioner’s Harness", "uncommon", "executioner-harness", { cloth: plain("soot"), trim: plain("leather"), wear: { legs: "soot", gloves: "leather" } }),
  H1("Royal Crown", "rare", "royal-crown", { cloth: plain("gold"), trim: plain("velvet") }),
  H1("Royal Tiara", "rare", "royal-tiara", { cloth: plain("gold"), open: true }),
  A1("Ermine Mantle", "rare", "royal-mantle", { cloth: plain("velvet"), trim: themed("ermine", "ermine"), wear: { sleeves: "velvet", legs: "bone" } }),
  H1("Golden Knight’s Helm", "legendary", "golden-helm", { cloth: plain("gold"), trim: plain("velvet") }),
  A1("Golden Knight’s Armor", "legendary", "golden-armor", { cloth: plain("gold"), trim: plain("velvet"), wear: { sleeves: "gold", legs: "gold", gloves: "iron" } }),
].map((design) => ({ slug: design.name.toLowerCase().replaceAll("’", "").replaceAll(" ", "-"), ...design }));
export const THEMED_BOXES = { "Royal Court": ROYAL_COURT };
