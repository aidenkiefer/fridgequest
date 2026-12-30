// Tougher, funnier and non-gendered cosmetics, drawn directly on the 80x88 template.
// Everything here is hand-written shapes and patterns. No generation, no credits.
import { getPixel, makeCanvas, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { PALETTES, THEMES } from "../rd/tools/cosmetic-designs.mjs";
import { inCap, oval, region } from "./heads.mjs";
import { BIB, CUSTOM, GARMENTS, H, HAT_SCALE, INK, W, boxOf, fromHat, hatCol, hatRow, mark, paintCloth, part, pocketPart, rowsOf, shape } from "./template.mjs";

// ---- colors ---------------------------------------------------------------
// Deliberately outside the cream, berry, mint and sky families of the first batches.
const ramp = (label, base, light, shade, accent, accentShade) => ({ label, base, light, shade, accent, accentShade });
export const NEW_PALETTES = {
  charcoal: ramp("Charcoal", "#4c5261", "#7d8596", "#373b49", "#9aa2b0", "#6b7282"),
  leather: ramp("Leather", "#a4643a", "#cf9058", "#7a4428", "#e8bd84", "#b98652"),
  copper: ramp("Copper", "#cc7440", "#f4b27c", "#97502f", "#5fb5a0", "#3c8a80"),
  patina: ramp("Patina", "#5fb5a0", "#a8dfca", "#3c8a80", "#cc7440", "#97502f"),
  olive: ramp("Olive", "#7d8446", "#a9b068", "#585f32", "#cfc88a", "#9c965c"),
  burgundy: ramp("Burgundy", "#8f2f45", "#bb5a6c", "#671f35", "#e2ae3e", "#a87a2c"),
  navy: ramp("Navy", "#2f4474", "#5870a8", "#212f55", "#f0e3c0", "#bfae88"),
  teal: ramp("Deep teal", "#1f7a7c", "#4fb3ab", "#14575c", "#ff9a4a", "#c86a2c"),
  rust: ramp("Rust", "#bb4c2b", "#e27d4e", "#8a3321", "#f3d9a0", "#c9a468"),
  mustard: ramp("Mustard", "#d9a428", "#f3cf66", "#a97620", "#373b49", "#262934"),
  bone: ramp("Bone", "#ece4cd", "#fffdf2", "#c4b696", "#4c5261", "#373b49"),
  iron: ramp("Iron", "#8c97a6", "#c9d3dc", "#657080", "#e8f1f4", "#a9bfca"),
  neon: ramp("Arcade", "#2c2550", "#4b3f80", "#1d1838", "#ff4f9e", "#b8307a"),
  shark: ramp("Shark", "#6f8ea6", "#a3bfd0", "#4f6b84", "#f4f1e6", "#c9cfd0"),
};
Object.assign(PALETTES, NEW_PALETTES);

const mod = (a, n) => ((a % n) + n) % n;
const two = (base, shade) => [base, shade];
const RED = two("#d8412f", "#9c2a2a");
const ORANGE = two("#ff8a2b", "#cc5a24");
const YELLOW = two("#ffd44f", "#e09a2c");
const BONE = two("#f3ecd8", "#c4b696");
const DARK = two("#373b49", "#262934");
const LETTER = {
  "#": two(INK, INK), w: BONE, r: RED, o: ORANGE, y: YELLOW, d: DARK, g: two("#5c9a4a", "#3f7038"), G: two("#3f7038", "#2c5230"),
  t: two("#5fb5a0", "#3c8a80"), b: two("#a4643a", "#7a4428"), s: two("#c9d3dc", "#8c97a6"), S: two("#8c97a6", "#657080"),
  m: two("#ff4f9e", "#b8307a"), c: two("#3fe0d0", "#239a98"), p: two("#f29aa0", "#c46a78"), n: two("#2f4474", "#212f55"),
};
const pick = (rows, x, y) => (rows[y]?.[x] && rows[y][x] !== "." ? LETTER[rows[y][x]] : null);

// ---- patterns -------------------------------------------------------------
const tartan = (cross, band, line) => (x, y) => {
  const [u, v] = [mod(x, 12), mod(y, 12)];
  if (u === 9 || v === 9) return line;
  const [a, b] = [u < 5, v < 5];
  return a && b ? cross : (a || b) && (x + y) % 2 === 0 ? band : null;
};
const INVADER = ["...gg...", ".rrrrrr.", "rrwrrwrr", "rrrrrrrr", ".r.rr.r.", "r......r"];
const BROCCOLI = [".ggg.", "ggGgg", "gGggG", ".www.", "..w.."];
const jitter = (i, j, k) => mod(Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5, 1);
Object.assign(THEMES, {
  lumberjack: { label: "Lumberjack", cell: tartan(DARK, two("#671f35", "#4a182b"), two("#e2ae3e", "#a87a2c")) },
  hazard: { label: "Hazard Stripe", cell: (x, y) => (mod(x + y, 12) < 6 ? DARK : null) },
  retro: { label: "Retro Stripe", cell: (x, y, box) => [two("#8a3321", "#6a2620"), two("#e27d4e", "#b8552f"), two("#f3cf66", "#c99a3a"), BONE, BONE][Math.floor(mod(y - box.t + 1, 15) / 3)] },
  camo: {
    label: "Broccoli Camo",
    cell(x, y) {
      const [i, j] = [Math.floor(x / 17), Math.floor(y / 13)];
      const hit = pick(BROCCOLI, x - i * 17 - 5 - (mod(j, 2) ? 7 : 0), y - j * 13 - 5);
      if (hit) return hit;
      const n = Math.sin(x * 0.42 + 1.4 * Math.sin(y * 0.38)) + Math.sin(y * 0.55 + 1.6 * Math.sin(x * 0.3));
      return n > 0.75 ? two("#cfc08a", "#9c8f5c") : n < -0.7 ? two("#4a4f34", "#343826") : n < 0 ? two("#5f6b3a", "#454e2b") : null;
    },
  },
  arcade: {
    label: "Arcade",
    cell(x, y, box) {
      const [u, v] = [mod(x - box.cx + 4, 13), mod(y - box.t - 2, 11)];
      const flip = mod(Math.floor((x - box.cx + 4) / 13) + Math.floor((y - box.t - 2) / 11), 2);
      const hit = pick(INVADER.map((row) => (flip ? row.replaceAll("r", "c") : row.replaceAll("r", "m"))), u, v);
      return hit ?? (mod(u + 2, 13) === 0 && mod(v + 2, 11) === 0 ? YELLOW : null);
    },
  },
  lava: {
    label: "Lava Rock",
    cell(x, y) {
      let [near, next] = [99, 99];
      const [i, j] = [Math.floor(x / 9), Math.floor(y / 9)];
      for (let a = -1; a <= 1; a += 1) for (let b = -1; b <= 1; b += 1) {
        const d = Math.hypot(x - (i + a + 0.15 + 0.7 * jitter(i + a, j + b, 1)) * 9, y - (j + b + 0.15 + 0.7 * jitter(i + a, j + b, 2)) * 9);
        if (d < near) [near, next] = [d, near]; else if (d < next) next = d;
      }
      const gap = next - near;
      return gap < 0.8 ? two("#ffd44f", "#ff8a2b") : gap < 1.9 ? two("#ff6a26", "#c8402a") : null;
    },
  },
  flames: {
    label: "Flames",
    cell(x, y, box) {
      const up = box.b - y;
      const u = mod(x - box.cx + 4, 9);
      const lean = [6, 9, 13, 17, 15, 11, 8, 6, 5][u] * (mod(Math.floor((x - box.cx + 4) / 9), 2) ? 0.72 : 1);
      return up < lean * 0.42 ? YELLOW : up < lean * 0.72 ? ORANGE : up < lean ? RED : null;
    },
  },
  ribs: {
    label: "Rib Rack",
    cell(x, y, box) {
      const d = Math.abs(x + 0.5 - 40);
      if (d < 2) return mod(y, 3) === 2 ? two("#c4b696", "#9c8f72") : BONE;
      const row = y - 64 - d * 0.18;
      const long = [10, 11.5, 11.5, 10, 7][Math.floor(row / 4)] ?? 0;
      return row >= 0 && mod(row, 4) < 2 && d < long && y < box.b - 1 ? BONE : null;
    },
  },
  tuxedo: {
    label: "Tuxedo",
    cell(x, y) {
      const d = Math.abs(x + 0.5 - 40);
      const open = 9.5 - (y - 62) * 0.55;
      if (y >= 63 && y <= 67 && d < 6 && (d < 1.6 ? y > 63 && y < 67 : Math.abs(y - 65) < d * 0.5)) return RED;
      if (d < open) return d < 1 && y > 68 && y % 4 === 0 ? two(INK, INK) : BONE;
      if (d < open + 3.4 && y < 80) return two("#7d8596", "#5b6272");
      if (x === 40 + 1 && y > 78 && y % 3 === 0) return YELLOW;
      return x > 47 && x < 53 && y === 71 ? BONE : x > 48 && x < 52 && y === 70 ? RED : null;
    },
  },
  sunset: {
    label: "Sunset Drive",
    cell(x, y, box) {
      const t = (y - box.t) / (box.b - box.t);
      const sun = Math.hypot(x + 0.5 - 40, (y - (box.t + (box.b - box.t) * 0.72)) * 1.05);
      const size = (box.b - box.t) * 0.42;
      if (sun < size && t < 0.72) return t > 0.42 && mod(y - box.t, 3) === 0 ? two("#ff5f7a", "#c83f68") : t < 0.4 ? YELLOW : two("#ffb03a", "#e07a30");
      if (t >= 0.72) return mod(y - box.t, 3) === 0 ? two("#3fe0d0", "#239a98") : two("#2c2550", "#1d1838");
      const bands = [two("#3a2c6e", "#2a2050"), two("#74358c", "#552668"), two("#b8407f", "#8a2f66"), two("#ff6f61", "#c84a55")];
      const at = t / 0.72 * 4 + ((x + y) % 2 ? 0.28 : -0.28);
      return bands[Math.max(0, Math.min(3, Math.floor(at)))];
    },
  },
  kraken: {
    label: "Kraken",
    cell(x, y, box) {
      const arms = [[-11, 17, -1], [10, 18, 1]];
      for (const [from, tall, way] of arms) {
        for (let t = 0; t <= 1; t += 0.03) {
          const curl = t > 0.6 ? (t - 0.6) * 2.5 : 0;
          const cx = 40 + from + way * (2.6 * Math.sin(t * 5) - curl * 5 * Math.sin(curl * 2.4));
          const cy = box.b + 1 - tall * (t - curl * curl * 0.28);
          const r = 2.7 - 1.7 * t;
          const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
          if (d < r) return Math.abs(x + 0.5 - cx + way * r * 0.45) < 0.7 && Math.round(t * 33) % 4 < 2 ? two("#f2b0d8", "#c47aa8") : two("#8a4fb0", "#653786");
        }
      }
      return mod(x * 7 + y * 5, 31) === 0 ? two("#a8dfca", "#4fb3ab") : null;
    },
  },
  racing: {
    label: "Race Day",
    cell(x, y, box) {
      if (y > 72 && y < 77) return mod(Math.floor(x / 2) + Math.floor((y - 73) / 2), 2) ? BONE : DARK;
      const d = x + 0.5 - 40;
      return Math.abs(Math.abs(d) - 12) < 1.6 && y > box.t ? two("#f3cf66", "#c99a3a") : null;
    },
  },
});

// ---- small art ------------------------------------------------------------
const ART = {
  flame: ["...r....", "...rr...", "..rrr.r.", ".rrorrr.", ".roooor.", "rroyyorr", "rroyyoor", ".rroyor.", "..rrrr.."],
  fish: ["...ttt....t", ".tttttt..tt", "t#ttttttttt", "tttttttttt.", "wwtttttt.tt", ".wwwtt....t"],
  skull: ["s........s.", "ss.wwww.ss.", ".swwwwwws..", "..w##w##w..", "..w##w##w..", "..wwwwwww..", "...w#w#w...", ".s.wwwww.s.", "ss.......ss"],
  pig: ["p......p", "pppppppp", "p#pppp#p", "pprrrrpp", "pr#rr#rp", ".prrrrp.", "..pppp.."],
  seven: [".wwwwww.", "ww####ww", "wwwww#ww", "wwww#www", "www#wwww", "www#wwww", ".wwwwww."],
  anchor: ["...w...", "..w.w..", "...w...", ".wwwww.", "...w...", "w..w..w", "ww.w.ww", ".wwwww."],
  star: ["...y...", "...y...", "yyyyyyy", ".yyyyy.", ".yy.yy.", ".y...y."],
};
const TOOLS = {
  spatula: ["sssss", "s#s#s", "s#s#s", "sssss", ".sss.", "..b..", "..b..", "..b.."],
  hammer: ["SSSSSSS", "SsSsSsS", "SSSSSSS", "...b...", "...b...", "...b..."],
  tongs: ["s...s", "s...s", ".s.s.", ".s.s.", ".s.s.", "..S..", "..S.."],
  sauce: ["..g..", "..g..", ".www.", ".rrr.", "rrrrr", "rywyr", "rrrrr"],
};
const canvas = () => makeCanvas(W, H);
const put = (c, x, y, color) => { if (x >= 0 && y >= 0 && x < W && y < H) setPixel(c, x, y, hexToRgb(color)); };
export function art(c, rows, cx, top, outline = false) {
  const left = Math.round(cx - rows[0].length / 2);
  for (let y = -1; y <= rows.length; y += 1) for (let x = -1; x <= rows[0].length; x += 1) {
    const hit = pick(rows, x, y);
    const near = pick(rows, x - 1, y) || pick(rows, x + 1, y) || pick(rows, x, y - 1) || pick(rows, x, y + 1);
    if (hit) put(c, left + x, top + y, hit[0]);
    else if (outline && near) put(c, left + x, top + y, INK);
  }
}

// Hats are written in their first coordinates and drawn larger. See HAT_SCALE.
let onHat = false;
export const asHat = (draw) => (design) => {
  onHat = true;
  try { return draw(design); } finally { onHat = false; }
};
export const area = (test) => region(onHat ? (dx, y) => test(...fromHat(dx, y)) : test);
const dot = (c, dx, y, color, down = 0) => put(c, Math.floor(hatCol(dx)), Math.round(hatRow(y)) + down, color);
// Badges keep their own size; only their place moves.
const badgeOn = (c, name, cx, top) => art(c, ART[name], hatCol(cx - 40), Math.round(hatRow(top + ART[name].length / 2) - ART[name].length / 2));

// Turn a region into a shaded part. The light comes from the upper left.
export function lit(cells, { cx = 0, cy = 20, rx = 28, ry = 22, flat = false, lines = () => false, shine = true } = {}) {
  const p = part();
  for (const k of [...cells]) if ([1, -1, W, -W].filter((step) => cells.has(k + step)).length < 2) cells.delete(k);
  for (const k of cells) {
    const [x, y] = [k % W, Math.floor(k / W)];
    const [dx, v] = onHat ? fromHat(x + 0.5 - 40, y + 0.5) : [x + 0.5 - 40, y + 0.5];
    const rim = [1, -1, W, -W].some((step) => !cells.has(k + step));
    const dark = !flat && !oval(dx, v, cx - rx * 0.16, cy - ry * 0.14, rx, ry, 2.3);
    const glow = !flat && shine && oval(dx, v, cx - rx * 0.42, cy - ry * 0.52, rx * 0.24, ry * 0.12);
    mark(p, x, y, rim ? "ink" : lines(dx, v) ? "ink" : dark ? "shade" : glow ? "light" : "cloth");
  }
  return p;
}
export const dye = (c, p, cloth) => paintCloth(c, p, cloth, boxOf(p));

// ---- hats -----------------------------------------------------------------
const dome = (rx = 28.5, ry = 24, base = 31, top = 7) => (dx, y) => oval(dx, y, 0, top + ry, rx, ry, 2.3) && y < base;
const HATS = {
  "trucker-cap"({ cloth, trim, badge, brim }) {
    const c = canvas();
    const crown = area(dome(28.5, 24, 28, 7));
    dye(c, lit(crown, { cy: 27, lines: () => false }), cloth);
    // Mesh on the sides.
    for (const k of crown) {
      const [x, y] = [k % W, Math.floor(k / W)];
      if (Math.abs(x + 0.5 - 40) > 17 * HAT_SCALE && (x + y) % 2 === 0 && x % 2 === 0 && getPixel(c, x, y).slice(0, 3).join() !== hexToRgb(INK).join()) put(c, x, y, PALETTES[cloth.palette].shade);
    }
    const front = area((dx, y) => dome(28.5, 24, 28, 7)(dx, y) && Math.abs(dx) < 15.5 - Math.max(0, 14 - y) * 0.7);
    dye(c, lit(front, { rx: 18, ry: 19, cy: 24, shine: false }), trim ?? cloth);
    if (badge) badgeOn(c, badge, 40, 13);
    dye(c, lit(area((dx, y) => oval(dx, y, 0, 28.5, 25, 4.6, 2.4)), { rx: 26, ry: 5, cy: 28.4 }), brim ?? cloth);
    dye(c, lit(area((dx, y) => Math.abs(dx) < 2.6 && y > 5 && y < 9), { flat: true }), brim ?? cloth);
    return c;
  },
  "horned-helmet"({ cloth, trim, topper }) {
    const c = canvas();
    for (const side of [-1, 1]) {
      const cells = area((dx, y) => {
        for (let t = 0; t <= 1; t += 0.05) if (Math.hypot(dx * side - (24 + 8.2 * Math.sin(t * 1.9)), y - (23.5 - 19 * t * t - 2 * t)) < 5.4 - 4.2 * t) return true;
        return false;
      });
      dye(c, lit(cells, { cx: side * 30, cy: 16, rx: 8, ry: 14, lines: (dx, y) => dx * side > 29 && Math.abs(mod(y + dx * side * 0.4, 6) - 1) < 0.5 }), { palette: "bone" });
    }
    dye(c, lit(area(dome(28, 23, 30, 7)), { cy: 27 }), cloth);
    dye(c, lit(area((dx, y) => Math.abs(dx) < 3.4 && y > 6 && y < 28), { flat: true }), trim);
    dye(c, lit(area((dx, y) => Math.abs(dx) < 28.5 - Math.max(0, 25 - y) * 0.4 && y > 24 && y < 32), { rx: 28, ry: 40, cy: 28, shine: false }), trim);
    for (const d of [7.5, 14.5, 21.5]) for (const dx of [-d, d]) { dot(c, dx, 27.5, "#ffe9a8"); dot(c, dx, 27.5, PALETTES[trim.palette].shade, 1); }
    if (topper) art(c, ART[topper], 40, Math.round(hatRow(9)) - 9, true);
    return c;
  },
  colander({ cloth, trim, topper }) {
    const c = canvas();
    dye(c, lit(area((dx, y) => Math.abs(dx) < 10 && y > 5 && y < 12), { flat: true }), trim ?? cloth);
    for (const side of [-1, 1]) dye(c, lit(area((dx, y) => { const d = Math.hypot(dx - side * 29.5, y - 27); return d < 6.2 && d > 2.2; }), { flat: true }), trim ?? cloth);
    dye(c, lit(area(dome(28, 22, 28, 9)), { cy: 27 }), cloth);
    for (let row = 0; row < 4; row += 1) for (let i = -5; i <= 5; i += 1) {
      const dx = (i + (row % 2 ? 0.5 : 0)) * 5.4;
      const y = 13 + row * 4;
      if (dome(24, 18, 27, 11)(dx, y)) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(c, Math.floor(hatCol(dx)) - 1 + a, Math.round(hatRow(y)) + b, INK);
    }
    dye(c, lit(area((dx, y) => Math.abs(dx) < 30.5 && y > 25.5 && y < 31.5), { rx: 30, ry: 60, cy: 28, shine: false }), trim ?? cloth);
    if (topper === "spaghetti") {
      const nest = area((dx, y) => oval(dx, y, 0, 8.5, 15, 6.5) || [[-13, 17], [-6, 20], [5, 16], [12, 21]].some(([cx, end]) => Math.abs(dx - cx - Math.sin(y * 0.8)) < 2 && y > 8 && y < end));
      dye(c, lit(nest, { cy: 9, rx: 15, ry: 9, shine: false }), { palette: "lemon" });
      for (const k of nest) { const [x, y] = [k % W, Math.floor(k / W)]; if (y < hatRow(14) && nest.has(k + W) && nest.has(k - W) && nest.has(k - 1) && nest.has(k + 1) && Math.abs(Math.sin(x * 0.55 + Math.sin(y * 0.9) * 2)) < 0.3) put(c, x, y, "#c98a2c"); }
      for (const [cx, cy] of [[-6, 6], [5, 5], [0, 9]]) dye(c, lit(area((dx, y) => oval(dx, y, cx, cy, 4, 3.6)), { cx, cy, rx: 4, ry: 4 }), { palette: "leather" });
      for (const [dx, y] of [[-4, 3], [7, 8], [-10, 9]]) { dot(c, dx, y, "#5c9a4a"); dot(c, dx + 1, y, "#5c9a4a"); }
    }
    return c;
  },
  beanie({ cloth, trim, topper }) {
    const c = canvas();
    if (topper === "pom") dye(c, lit(area((dx, y) => oval(dx, y, 0, 6, 6.4, 6)), { cy: 6, rx: 6.6, ry: 5.6 }), trim);
    dye(c, lit(area(dome(28, 24, 26, 8)), { cy: 28 }), cloth);
    const cuff = area((dx, y) => Math.abs(dx) < 29.4 && y > 21 && y < 32 && (Math.abs(dx) < 28 || (y > 22 && y < 31)));
    const p = lit(cuff, { flat: true });
    for (const [k, role] of p.cells) if (role !== "ink" && mod(k % W, 4) === 1) p.cells.set(k, "shade");
    dye(c, p, trim);
    return c;
  },
  "shark-hood"({ cloth }) {
    const c = canvas();
    dye(c, lit(area((dx, y) => y > 0 && y < 12 && dx > -5 + (12 - y) * 0.75 && dx < 7 + (12 - y) * 0.12), { flat: true }), { ...cloth });
    dye(c, lit(area((dx, y) => oval(dx, y, 0, 31, 30.5, 24, 2.4) && y < 33 - Math.max(0, 22 - Math.abs(dx)) * 0.12), { cy: 28, rx: 30 }), cloth);
    // Gums and a row of teeth along the bite.
    for (let x = 0; x < W; x += 1) {
      const [dx] = fromHat(x + 0.5 - 40, 0);
      if (Math.abs(dx) > 27) continue;
      const lip = Math.round(hatRow(29 - Math.max(0, 22 - Math.abs(dx)) * 0.12));
      put(c, x, lip - 2, INK); put(c, x, lip - 1, "#d85a6a"); put(c, x, lip, "#a83a52");
      const reach = [1, 3, 5, 3, 1, 0][mod(x - 10, 6)];
      for (let j = 0; j <= reach; j += 1) put(c, x, lip + 1 + j, j === reach ? INK : "#fffdf2");
      if (reach === 0) put(c, x, lip + 1, INK);
    }
    for (const side of [-1, 1]) {
      const eye = Math.floor(hatCol(side * 17));
      const top = Math.round(hatRow(16));
      for (const k of area((dx, y) => oval(dx, y, side * 17, 18.5, 3.6, 3.9))) put(c, k % W, Math.floor(k / W), INK);
      put(c, eye - 2, top, "#fffdf2"); put(c, eye - 1, top, "#fffdf2"); put(c, eye - 2, top + 1, "#fffdf2");
      for (let i = 0; i < 9; i += 1) put(c, Math.floor(hatCol(side * 13)) + side * i, top - 2 - Math.floor(i / 3), INK);
      dot(c, side * 4, 21, INK);
    }
    return c;
  },
  "biker-bandana"({ cloth, trim, badge }) {
    const c = canvas();
    const knot = trim ?? cloth;
    for (const [bend, end] of [[0.12, 49], [0.38, 45]]) dye(c, lit(area((dx, y) => y > 27 && y < end && Math.abs(dx - 27.5 - (y - 27) * bend * 0.6) < 3.4 - (end - y < 3 ? 1.4 : 0)), { flat: true }), knot);
    dye(c, lit(area((dx, y) => inCap(dx, y, 2) && y > 13 && y < 31 - (dx * dx) / 260), { cy: 30, rx: 30 }), cloth);
    dye(c, lit(area((dx, y) => oval(dx, y, 28.5, 27, 4.6, 4.2)), { cx: 28.5, cy: 27, rx: 5, ry: 5 }), knot);
    if (badge) badgeOn(c, badge, 40.5, 18);
    return c;
  },
  "rodeo-hat"({ cloth, trim, badge }) {
    const c = canvas();
    const crown = (dx, y) => y > 4 + Math.max(0, 7 - Math.abs(dx)) * 0.45 && y < 27 && Math.abs(dx) < 17 + (y - 5) * 0.24 - Math.max(0, 8 - y) * 1.6;
    dye(c, lit(area(crown), { cy: 20, rx: 23, ry: 19, lines: (dx, y) => Math.abs(dx) < 0.6 && y > 8 && y < 15 }), cloth);
    dye(c, lit(area((dx, y) => crown(dx, y) && y > 19.5), { flat: true }), trim);
    if (badge) badgeOn(c, badge, 40, 18);
    dye(c, lit(area((dx, y) => Math.abs(dx) < 35.5 && y < 31.5 - (dx * dx) / 190 && y > 25.5 - (dx * dx) / 150 + Math.max(0, Math.abs(dx) - 30) * 0.9), { cy: 24, rx: 36, ry: 9, shine: false }), cloth);
    return c;
  },
};

// ---- garments -------------------------------------------------------------
const tool = (c, name, cx, bottom) => art(c, TOOLS[name], cx, bottom - TOOLS[name].length + 1, true);
const GEAR = {
  "workshop-apron"({ cloth, trim, tools, pockets = trim }) {
    const c = canvas();
    const main = shape(rowsOf([12, 12, 12, 12, 12, 12, 12, 13, 14, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 15], 58), { open: true });
    paintCloth(c, main, cloth, boxOf(main));
    // Straps crossing toward the neck, then two tool pockets on a belt.
    for (const side of [-1, 1]) for (let y = 60; y < 68; y += 1) for (let i = 0; i < 3; i += 1) put(c, side < 0 ? 28 + i + Math.floor((y - 60) / 4) : 51 - i - Math.floor((y - 60) / 4), y, i === 1 ? PALETTES[trim.palette].base : PALETTES[trim.palette].shade);
    if (tools) { tool(c, tools[0], 33, 74); tool(c, tools[1], 47, 74); }
    for (const [left, right] of [[26, 38], [41, 53]]) paintCloth(c, pocketPart({ left, right, top: 72, bottom: 79, round: 1 }), pockets, boxOf(main)); // Patterned pockets line up with the apron.
    for (const x of [27, 37, 42, 52]) put(c, x, 73, "#ffe9a8");
    return c;
  },
  "novelty-apron"({ cloth, patch }) {
    const c = canvas();
    dye(c, shape(rowsOf([...BIB, 15, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 15, 14, 12], 58), { open: true }), cloth);
    if (patch) art(c, ART[patch], 40, 69, true);
    return c;
  },
  "road-vest"({ cloth, trim, patch, badge }) {
    const c = canvas();
    const rows = {};
    for (let y = 60; y <= 80; y += 1) rows[y] = [Math.max(4, 9 - Math.floor((y - 60) / 2)), y < 66 ? 14 : 16];
    dye(c, shape(rows, { open: true }), cloth);
    for (const side of [-1, 1]) {
      for (let y = 60; y < 72; y += 1) { const d = rows[y][0]; for (let i = 0; i < 3; i += 1) put(c, side < 0 ? 39 - d - i : 40 + d + i, y, i === 2 || y === 71 ? INK : PALETTES[trim.palette][side < 0 ? "base" : "shade"]); }
      for (let d = 6; d < 15; d += 1) if (d % 3) put(c, side < 0 ? 39 - d : 40 + d, 78, PALETTES[cloth.palette].accent);
    }
    if (patch) art(c, ART[patch], 29.5, 70);
    if (badge) art(c, ART[badge], 50.5, 70);
    return c;
  },
  "grill-apron"({ cloth, trim, tools }) {
    const c = canvas();
    dye(c, shape(rowsOf([16, 16, 16, 16, 16, 17, 17, 17, 17, 17, 16, 15], 72), {}), cloth);
    const band = region((dx, y) => Math.abs(dx) < 17 && y > 69 && y < 74);
    dye(c, lit(band, { flat: true }), trim);
    dye(c, lit(region((dx, y) => Math.abs(dx) < 3 && y > 69 && y < 74), { flat: true }), { palette: "mustard" });
    // A checked towel tucked in the belt, and tools on the other side.
    dye(c, lit(region((dx, y) => dx > -14 && dx < -6 && y > 71 && y < 82), { flat: true }), { palette: "bone", pattern: "gingham" });
    if (tools) tool(c, tools[0], 50, 73);
    return c;
  },
};
Object.assign(CUSTOM, Object.fromEntries(Object.entries(HATS).map(([name, draw]) => [name, asHat(draw)])), GEAR);

// Overalls keep their cut. A badge replaces the pocket ornament.
CUSTOM["badge-overalls"] = ({ cloth, trim, badge }) => {
  const c = canvas();
  const { main, trims, buttons } = GARMENTS["kitchen-overalls"]();
  dye(c, main, cloth);
  for (const p of trims) dye(c, p, trim);
  if (badge) art(c, ART[badge], 40, 63, true);
  for (const [x, y, color] of buttons) put(c, x, y, color);
  return c;
};

// ---- the collection -------------------------------------------------------
const plain = (palette, extra) => ({ palette, ...extra });
const themed = (palette, theme) => ({ palette, theme });
const hat = (name, rarity, look) => ({ name, rarity, slot: "hat", ...look });
const wear = (name, rarity, look) => ({ name, rarity, slot: "apron", ...look });
export const GEAR_DESIGNS = [
  hat("Iron Horned Helmet", "common", { shape: "horned-helmet", cloth: plain("iron"), trim: plain("copper") }),
  hat("Copper Colander", "common", { shape: "colander", cloth: plain("copper"), trim: plain("patina") }),
  hat("Leather Rodeo Hat", "common", { shape: "rodeo-hat", cloth: plain("leather"), trim: plain("teal") }),
  wear("Blacksmith Apron", "common", { shape: "workshop-apron", cloth: plain("leather"), trim: plain("charcoal") }),
  hat("Lumberjack Beanie", "uncommon", { shape: "beanie", cloth: themed("burgundy", "lumberjack"), trim: plain("charcoal") }),
  wear("Lumberjack Vest", "uncommon", { shape: "road-vest", cloth: themed("burgundy", "lumberjack"), trim: plain("bone") }),
  hat("Hazard Bandana", "uncommon", { shape: "biker-bandana", cloth: themed("mustard", "hazard"), trim: plain("mustard") }),
  wear("Hazard Grill Apron", "uncommon", { shape: "grill-apron", cloth: themed("mustard", "hazard"), trim: plain("charcoal") }),
  hat("Retro Diner Cap", "uncommon", { shape: "trucker-cap", cloth: plain("teal"), trim: themed("bone", "retro"), brim: plain("rust") }),
  wear("Retro Diner Apron", "uncommon", { shape: "novelty-apron", cloth: themed("bone", "retro") }),
  hat("Smokehouse Cap", "rare", { shape: "trucker-cap", cloth: plain("charcoal"), trim: plain("bone"), brim: plain("rust"), badge: "flame" }),
  hat("Catch of the Day Cap", "rare", { shape: "trucker-cap", cloth: plain("olive"), trim: plain("bone"), brim: plain("olive"), badge: "fish" }),
  hat("Spaghetti Colander", "rare", { shape: "colander", cloth: plain("iron"), trim: plain("rust"), topper: "spaghetti" }),
  hat("Bone Broth Bandana", "rare", { shape: "biker-bandana", cloth: plain("charcoal"), badge: "skull" }),
  hat("Arcade Beanie", "rare", { shape: "beanie", cloth: themed("neon", "arcade"), trim: plain("teal"), topper: "pom" }),
  hat("Sunset Rodeo Hat", "rare", { shape: "rodeo-hat", cloth: themed("neon", "sunset"), trim: plain("navy"), badge: "star" }),
  wear("Rib Rack Apron", "rare", { shape: "novelty-apron", cloth: themed("charcoal", "ribs") }),
  wear("Tuxedo Apron", "rare", { shape: "novelty-apron", cloth: themed("charcoal", "tuxedo") }),
  wear("Arcade Apron", "rare", { shape: "novelty-apron", cloth: themed("neon", "arcade") }),
  wear("Sunset Drive Apron", "rare", { shape: "novelty-apron", cloth: themed("neon", "sunset") }),
  wear("Broccoli Camo Overalls", "rare", { shape: "badge-overalls", cloth: themed("olive", "camo"), trim: plain("leather") }),
  wear("Road Hog Vest", "rare", { shape: "road-vest", cloth: plain("charcoal"), trim: plain("leather"), badge: "pig", patch: "flame" }),
  wear("Race Day Overalls", "rare", { shape: "badge-overalls", cloth: themed("rust", "racing"), trim: plain("navy"), badge: "seven" }),
  hat("Lava Horned Helmet", "legendary", { shape: "horned-helmet", cloth: themed("charcoal", "lava"), trim: plain("rust"), topper: "flame" }),
  wear("Lava Forge Apron", "legendary", { shape: "workshop-apron", cloth: themed("charcoal", "lava"), trim: plain("leather"), tools: ["hammer", "spatula"] }),
  wear("Pitmaster Apron", "legendary", { shape: "workshop-apron", cloth: themed("charcoal", "flames"), trim: plain("rust"), pockets: themed("charcoal", "flames"), tools: ["tongs", "sauce"] }),
  hat("Shark Bite Hood", "legendary", { shape: "shark-hood", cloth: plain("shark") }),
  wear("Kraken Overalls", "legendary", { shape: "badge-overalls", cloth: themed("teal", "kraken"), trim: plain("copper"), badge: "anchor" }),
].map((design) => ({ slug: design.name.toLowerCase().replaceAll(" ", "-"), ...design }));

export const GEAR_SETS = [
  ["Pitmaster", "Smokehouse Cap", "Pitmaster Apron"], ["Lava Forge", "Lava Horned Helmet", "Lava Forge Apron"], ["Deep Sea", "Shark Bite Hood", "Kraken Overalls"],
  ["Bone Broth", "Bone Broth Bandana", "Rib Rack Apron"], ["Lumberjack", "Lumberjack Beanie", "Lumberjack Vest"], ["Arcade", "Arcade Beanie", "Arcade Apron"],
  ["Sunset Drive", "Sunset Rodeo Hat", "Sunset Drive Apron"], ["Retro Diner", "Retro Diner Cap", "Retro Diner Apron"], ["Hazard", "Hazard Bandana", "Hazard Grill Apron"],
  ["Blacksmith", "Iron Horned Helmet", "Blacksmith Apron"], ["Road Hog", "Leather Rodeo Hat", "Road Hog Vest"], ["Fine Dining", "Spaghetti Colander", "Tuxedo Apron"],
  ["Gone Fishing", "Catch of the Day Cap", "Broccoli Camo Overalls"], ["Race Day", "Copper Colander", "Race Day Overalls"],
].map(([name, hatName, apronName]) => ({ name, hat: GEAR_DESIGNS.find((d) => d.name === hatName), apron: GEAR_DESIGNS.find((d) => d.name === apronName) }));
