// The twelve themed loot boxes: one chest, twelve materials. They use the color boxes' canvas
// and opening (rows 53 to 89), so the same opening animation works.
import { clone, getPixel, makeCanvas, overlay, alphaAt, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { HEIGHT, INK, SIZE, noise, outline, put, turn, under } from "./loot.mjs";

const TOP = SIZE - HEIGHT; // rows above 0 are headroom for the lid
const MID = 47.5;
const FRONT = { left: 17, right: 78, top: 53, bottom: 89 };
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

// Five steps each, from highlight to deepest shade.
const ramp = (text) => text.split(" ");
const GOLD = ramp("#fffbd6 #ffe27a #f2b632 #c98226 #8f5320");
const CHROME = ramp("#ffffff #e6edf5 #b9c5d6 #8593ab #57617d");
const STEEL = ramp("#f2f6fa #c9d3de #9aa7b8 #6f7b90 #4a5269");
const CREAM = ramp("#ffffff #fffaf0 #fbeed6 #e2c9a0 #b8946a");
const CRIMSON = ramp("#ff9c94 #e8505c #c42c48 #941f3f #661a38");
const NIGHT = ramp("#8f86e6 #5a54b8 #35348a #232363 #171742");
const VIOLET = ramp("#dcb4ff #a974dc #7a45a8 #562d80 #3a1f5c");
const PLUM = ramp("#a58ad0 #715a9c #4b3a70 #342750 #231a38");
const SLIME = ramp("#f0ffc4 #c0f56a #7fdc46 #45a83e #28703a");
const LAPIS = ramp("#a4c8ff #5a8ce6 #2f5fc0 #21428c #172c60");
const SANDSTONE = ramp("#fff2cc #f6d796 #e2b566 #b98542 #85592e");
const CLAY = ramp("#ffb890 #ee7a4c #cc5230 #963729 #652625");
const ORANGE = ramp("#ffd9a0 #ffa84a #f47c20 #c4541c #8a381e");
const RED = ramp("#ffb09a #f8644e #dc3a34 #a4263a #6f1d36");
const MOSS = ramp("#dcf08c #a4d056 #6aa840 #437c3a #2b5634");
const LEAF = ramp("#c4f08c #7ed060 #45a850 #2c7a4a #1f5440");
const STONE = ramp("#dfe2cc #bcc2a8 #949c86 #6b7468 #4a5250");
const WOOD = ramp("#f0c088 #cc8a50 #a06038 #74402c #4e2a26");
const SAND = ramp("#fffbe0 #ffeab0 #f4d084 #d6a45a #a87a44");
const SEA = ramp("#dcfff8 #8cecdf #3fc6c8 #2492ac #1c6284");
const CORAL = ramp("#ffd6cc #ff9e94 #f86a78 #c84468 #8a2f56");
const TEAL = ramp("#8ce4d4 #44b0a8 #267f86 #1c5a6c #173f54");
const WAFFLE = ramp("#fff0b0 #ffd070 #f0a83c #cc7a28 #94501f");
const PANCAKE = ramp("#fff0c0 #ffd98a #f0b058 #cc7f38 #985426");
const SYRUP = ramp("#ffc870 #d8792c #a84e1e #7a3418 #552414");
const PINK = ramp("#ffe8f2 #ffb8d6 #ff8cbc #dc5c98 #a33c78");
const MINT = ramp("#f0fff4 #bdf5d8 #84dfb8 #4fb092 #337c72");

// ---- shapes ---------------------------------------------------------------
// A shape is a test: is this pixel inside it?
const rect = (l, t, r, b) => (x, y) => x >= l && x <= r && y >= t && y <= b;
const round = (l, t, r, b, k = 2) => (x, y) => {
  if (x < l || x > r || y < t || y > b) return false;
  const [dx, dy] = [Math.max(0, k - (x - l), k - (r - x)), Math.max(0, k - (y - t), k - (b - y))];
  return dx + dy <= k;
};
const oval = (cx, cy, rx, ry, n = 2) => (x, y) => Math.abs((x - cx) / rx) ** n + Math.abs((y - cy) / ry) ** n <= 1;
const rod = (ax, ay, bx, by, r, end = r) => (x, y) => {
  const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1), 0, 1);
  return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) <= r + (end - r) * t;
};
const poly = (points) => (x, y) => {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [[ax, ay], [bx, by]] = [points[i], points[j]];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
};
const any = (...tests) => (x, y) => tests.some((test) => test(x, y));
const both = (test, not) => (x, y) => test(x, y) && !not(x, y);
const flip = (test) => (x, y) => test(SIZE - 1 - x, y);
/** A dome sitting on `base`. */
const dome = (cx, base, rx, height, n = 2.4) => (x, y) => y <= base && oval(cx, base, rx, height, n)(x, y);

const blank = () => makeCanvas(SIZE, HEIGHT);
const eachPixel = (visit) => { for (let y = TOP; y < SIZE; y += 1) for (let x = 0; x < SIZE; x += 1) visit(x, y); };

/**
 * One solid piece, lit from the upper left. `mode` is how the light falls: "ball" around a
 * middle, "wall" for a flat front, "barrel" for a rounded lid, "flat" for none. `tex` can
 * return a color, or a number that moves the shade lighter (below 0) or darker.
 */
function add(c, test, colors, { mode = "ball", tex, line = 1, ink = INK } = {}) {
  const cells = [];
  eachPixel((x, y) => test(x, y) && cells.push([x, y]));
  if (!cells.length) return;
  const xs = cells.map(([x]) => x);
  const ys = cells.map(([, y]) => y);
  const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const shape = blank();
  for (const [x, y] of cells) {
    let step = 2;
    if (mode === "wall") step = x <= l + 1 || y === t ? 1 : x >= r - 1 || y === b ? 4 : x > r - 8 || y > b - 2 || (x === r - 8 && y % 2) ? 3 : 2;
    if (mode === "barrel") {
      const down = (y - t) / (b - t || 1);
      step = down < 0.1 ? 1 : down < 0.28 ? 0.6 : down < 0.4 ? 1.2 : down < 0.75 ? 2 : 3;
      if (x > r - 7) step += 1;
      if (x > r - 3) step += 1;
    }
    if (mode === "ball") {
      // Distance from a light just up and left of the middle.
      const [u, v] = [((x - (l + r) / 2) / (r - l + 1)) * 2, ((y - (t + b) / 2) / (b - t + 1)) * 2];
      step = 0.35 + 1.75 * Math.hypot(u + 0.42, v + 0.46);
      if (!test(x - 1, y) || !test(x, y - 1)) step -= 0.6;
      if (!test(x + 1, y) || !test(x, y + 1)) step += 0.7;
    }
    const extra = tex?.(x, y, step);
    const color = typeof extra === "string" ? extra : colors[clamp(Math.round(step + (extra ?? 0)), 0, 4)];
    put(shape, x, y - TOP, color);
  }
  overlay(c, line ? outline(shape, line, ink) : shape);
}
/** The same piece on both sides, each lit from the upper left. */
const pair = (c, test, colors, options) => [test, flip(test)].forEach((side) => add(c, side, colors, options));
/** Small art from rows of letters. "." is clear. */
function art(c, rows, left, top, inks, { line = 1, mirror = false } = {}) {
  const shape = blank();
  rows.forEach((row, y) => [...row].forEach((key, x) => key !== "." && put(shape, mirror ? SIZE - 1 - left - x : left + x, top + y - TOP, inks[key])));
  overlay(c, line ? outline(shape, line) : shape);
}
const dots = (c, spots, hex) => spots.forEach(([x, y]) => put(c, x, y - TOP, hex));
/** Recolor what is already there: nothing outside it changes. */
function tint(c, test, change) {
  eachPixel((x, y) => {
    if (!alphaAt(c, x, y - TOP) || !test(x, y)) return;
    const hex = change(x, y);
    if (hex) put(c, x, y - TOP, hex);
  });
}
/** A round stud or jewel with a glint. */
const stud = (c, x, y, colors = GOLD, r = 1.6) => { add(c, oval(x, y, r, r), colors); dots(c, [[Math.ceil(x - r / 2), Math.ceil(y - r / 2)]], colors[0]); };
const gem = (c, x, y, colors, rx = 3, ry = 3) => {
  add(c, (u, v) => Math.abs(u - x) / rx + Math.abs(v - y) / ry <= 1.15, colors, { tex: (u, v) => (u + v < x + y - 1 ? -1 : u > x && v > y ? 1 : 0) });
  dots(c, [[Math.round(x - rx / 3), Math.round(y - ry / 3)]], "#ffffff");
};
/**
 * Drips along an edge. Each one is `[middle, length]` and hangs below a shallow wavy hem.
 * Returns how far each column hangs, and `shine`, which lights the left side of every drip.
 */
function drip(list, hem, half = 3) {
  const near = (x) => list.find(([at]) => Math.abs(x - at) <= half);
  const hang = (x) => {
    const found = near(x);
    const base = hem + Math.round(Math.sin(x * 0.5));
    if (!found) return list.some(([at]) => Math.abs(x - at) === half + 1) ? base + 2 : base;
    return Math.max(base, found[1] - [0, 0, 1, 3, 5][Math.abs(x - found[0])]);
  };
  hang.shine = (x, y) => { const found = near(x); return found && x === found[0] - half + 1 && y < found[1] - 2 && y > 2; };
  return hang;
}

const front = (l = FRONT.left, r = FRONT.right, t = FRONT.top, b = FRONT.bottom) => round(l, t, r, b, 1);
/** Rim along the opening. The closed lid covers it. */
const rim = (c, colors) => add(c, rect(FRONT.left, 53, FRONT.right, 56), colors, { mode: "wall" });

// ---- the chest every theme shares -----------------------------------------
// The same shape each time, so any of them reads as a loot box at a glance: corner posts, a
// round seal, a low domed lid with two straps, a clasp with a gem, and one small charm on top.
// A theme only picks the materials, the seal's picture and the charm.
const SEAL = { x: MID, y: 73 };
const POSTS = any(rect(13, 57, 21, 90), rect(12, 56, 22, 60), rect(12, 86, 23, 91));
/** The straps lean in with the lid. */
const STRAP = (x, y) => y > 30 && y < 47 && Math.abs(x - 27 - (46 - y) * 0.16) < 2.9;

function drawFront(c, { wall, trim, post = trim, foot = trim, seal, front: extra, emblem }) {
  add(c, front(), wall.colors, { mode: "wall", tex: wall.tex });
  rim(c, trim.colors);
  extra?.(c);
  add(c, rect(FRONT.left, 84, FRONT.right, FRONT.bottom), foot.colors, { mode: "wall", tex: foot.tex });
  pair(c, POSTS, post.colors, { mode: "wall", tex: post.tex });
  add(c, oval(SEAL.x, SEAL.y, 12.4, 12.4), trim.colors);
  add(c, oval(SEAL.x, SEAL.y, 9.6, 9.6), seal, { mode: "flat" });
  emblem(c);
}

function drawLid(c, { wall, trim, dome: top = wall, band = trim, gem: jewel, charm }) {
  charm(c);
  add(c, dome(MID, 47, 33, 14.5, 2.7), top.colors, { mode: "barrel", tex: top.tex });
  pair(c, both(STRAP, (x, y) => !dome(MID, 47, 33, 14.5, 2.7)(x, y)), trim.colors, { mode: "wall" });
  add(c, round(12, 45, 83, 54, 2), band.colors, { mode: "wall", tex: band.tex });
  band.over?.(c);
  add(c, any(rect(42, 44, 53, 55), rect(43, 55, 52, 57), rect(45, 58, 50, 58)), trim.colors, { mode: "wall" });
  gem(c, MID, 50.5, jewel, 3.4, 4);
}

// ---- the themes -----------------------------------------------------------
const grain = (seed, share = 0.93) => (x, y) => (noise(x, y, seed) > share ? 1 : 0);
/** Boards, `tall` rows each, with a few knots. */
const planks = (tall, phase = 0) => (x, y) => ((y - 53 + 90) % tall === 0 ? 1.4 : (y - 53 + 90) % tall === 1 ? -0.8 : Math.sin(x * 0.45 + Math.floor((y + 90) / tall) * 5 + phase) > 0.95 ? 1 : 0);

export const THEMED = {
  castle: {
    inside: GOLD, glow: ["#fffbe0", "#ffe27a", "#f5a83c"],
    sky: { back: "#ffd9d0", ray: "#ffc4bb", near: "#fff0cf", core: "#ffe0a0", spark: "#f2b632" },
    // Quilted velvet, gold and an ermine edge.
    wall: { colors: CRIMSON, tex: (x, y) => ((x + y) % 10 === 0 || (x - y + 100) % 10 === 0 ? 1 : 0) },
    dome: { colors: CRIMSON },
    trim: { colors: GOLD },
    band: { colors: CREAM, tex: (x, y) => ((x % 9 === 3 && y > 46 && y < 51) || ((x % 9 === 2 || x % 9 === 4) && y === 49) ? INK : 0) },
    gem: LAPIS, seal: VIOLET,
    emblem: (c) => art(c, ["y....y....y", "yy..yyy..yy", "yyyyyyyyyyy", "yyyyyyyyyyy", "yyryybyyryy", "ooooooooooo"], 42, 70, { y: GOLD[1], o: GOLD[3], r: CRIMSON[2], b: LAPIS[2] }),
    charm: (c) => {
      add(c, any(rect(38, 26, 57, 34), poly([[38, 27], [36.5, 18], [42.5, 23], [47.6, 15], [52.5, 23], [58.6, 18], [57.6, 27]])), GOLD);
      for (const [x, y] of [[37, 17.5], [47.5, 14.5], [58, 17.5]]) stud(c, x, y, CREAM, 1.7);
    },
  },

  space: {
    inside: CHROME, glow: ["#f4ffff", "#8ff4ff", "#6a7af0"],
    sky: { back: "#cfc8f7", ray: "#beb5f0", near: "#efeaff", core: "#d2f4ff", spark: "#6a5fd0" },
    wall: { colors: NIGHT, tex: (x, y, step) => { if (noise(x, y, 9) > 0.975) return "#ffffff"; const cloud = Math.sin(x * 0.16 + y * 0.1) + Math.sin(y * 0.22 - x * 0.07); return step > 2 ? 0 : cloud > 1 ? "#8a48c4" : cloud > 0.5 ? "#5e3aa8" : 0; } },
    trim: { colors: CHROME },
    band: { colors: CHROME, over: (c) => { for (let x = 18; x < 78; x += 6) if (x < 40 || x > 54) dots(c, [[x, 49], [x + 1, 49], [x, 50], [x + 1, 50]], x % 12 ? "#ff7ad4" : "#4fd8ec"); } },
    gem: SEA, seal: NIGHT,
    emblem: (c) => {
      const ring = (x, y) => { const far = Math.hypot((x - MID) / 9, (y - 73 + (x - MID) * 0.3) / 2.6); return far <= 1 && far > 0.6; };
      add(c, oval(MID, 73, 5.2, 5.2), ORANGE, { line: 0, tex: (x, y) => (y % 4 === 0 ? 1 : 0) });
      add(c, both(ring, (x, y) => Math.hypot(x - MID, y - 73) < 5.2 && y - 73 + (x - MID) * 0.3 < 0), SEA, { line: 0, mode: "flat", tex: () => "#c4fff4" });
    },
    // A tiny saucer has landed on it.
    charm: (c) => {
      add(c, oval(MID, 23, 6.4, 7), SLIME); dots(c, [[45, 18], [44, 19], [44, 20]], "#ffffff");
      add(c, oval(MID, 27.5, 13, 4.2), CHROME);
      dots(c, [[39, 28], [40, 28], [47, 29], [48, 29], [55, 28], [56, 28]], "#ff7ad4");
      add(c, rect(43, 31, 52, 34), CHROME, { mode: "wall" });
    },
  },

  laboratory: {
    inside: STEEL, glow: ["#fbffe0", "#c8ff70", "#45c060"],
    sky: { back: "#d9f5b0", ray: "#c6eb92", near: "#f6ffd8", core: "#dcffa0", spark: "#5cae3c" },
    // A tank of something bubbling.
    wall: { colors: SLIME, tex: (x, y) => { const wave = 62 + Math.round(Math.sin(x * 0.45)); return y < wave ? "#2d3b52" : y === wave ? SLIME[0] : 0; } },
    dome: { colors: STEEL }, trim: { colors: STEEL },
    band: { colors: GOLD, tex: (x, y) => ((x + y) % 12 < 6 ? (y < 47 ? "#5c566c" : "#34303f") : 0) },
    gem: VIOLET, seal: CREAM,
    front: (c) => { for (const [x, y, r] of [[27, 77, 2], [31, 69, 1.3], [66, 79, 1.6], [64, 68, 2], [29, 81, 1]]) { add(c, oval(x, y, r, r), SLIME, { mode: "flat", tex: () => -1.4, line: 0 }); dots(c, [[Math.round(x - r / 2), Math.round(y - r / 2)]], "#ffffff"); } },
    emblem: (c) => {
      add(c, oval(MID, 73, 5.6, 5.6), VIOLET); add(c, oval(MID, 73, 2, 3), NIGHT, { mode: "flat", line: 0, tex: () => INK });
      dots(c, [[45, 70], [46, 70], [45, 71]], "#ffffff");
      dots(c, [[40, 69], [41, 68], [40, 77], [41, 78], [54, 78], [55, 77]], "#f0808a");
    },
    charm: (c) => {
      add(c, any(dome(MID, 34, 9.5, 12, 2.2), rect(45, 16, 50, 24)), SEA, { tex: (x, y) => (y >= 27 ? SLIME[y === 27 ? 0 : x > 53 ? 3 : 2] : x > 51 ? "#a8dce4" : "#e2faf6") });
      add(c, round(43, 14, 52, 16, 1), CHROME, { mode: "wall" });
      dots(c, [[44, 30], [50, 29], [47, 31]], SLIME[0]); dots(c, [[42, 26], [43, 25]], "#ffffff");
    },
  },

  ancient: {
    inside: GOLD, glow: ["#fffbe0", "#ffe27a", "#f0903c"],
    sky: { back: "#fae0a8", ray: "#f4d08a", near: "#fff6d4", core: "#ffe9a8", spark: "#c98226" },
    // Sandstone blocks with painted gold.
    wall: { colors: SANDSTONE, tex: (x, y) => { const row = Math.floor((y + 1) / 8); return (y + 1) % 8 === 0 || (x + (row % 2) * 8) % 16 === 0 ? 1 : grain(2)(x, y); } },
    trim: { colors: GOLD },
    post: { colors: GOLD, tex: (x, y) => (y > 62 && y < 84 && Math.floor(y / 4) % 2 ? [LAPIS, CLAY][Math.floor(y / 8) % 2][x < 16 || (x > 72 && x < 77) ? 1 : 2] : 0) },
    band: { colors: GOLD, tex: (x, y) => (y < 47 || y > 52 ? 0 : [LAPIS[2], LAPIS[3], 0, CLAY[2], CLAY[3], 0][x % 6]) },
    gem: RED, seal: SAND,
    emblem: (c) => {
      for (const [reach, top, colors] of [[8.6, 71, SEA], [7, 74, CLAY]]) pair(c, (x, y) => { const u = MID - x; return u > 0 && u < reach && y > top - u * 0.45 && y < top + 5 - u * 0.45; }, colors, { mode: "flat", line: 0, tex: (x) => (x % 2 ? 0 : 1) });
      add(c, oval(MID, 74.5, 4, 5), LAPIS); dots(c, [[47, 73], [47, 74], [47, 75], [47, 76], [47, 77], [48, 73], [48, 74], [48, 75], [48, 76], [48, 77]], GOLD[1]);
      add(c, oval(MID, 67.5, 2.6, 2.6), RED);
    },
    charm: (c) => {
      add(c, poly([[34, 34.5], [47.6, 14.5], [61.6, 34.5]]), GOLD, { tex: (x) => (x < 48 ? -0.6 : 1) });
      add(c, oval(MID, 27, 4, 2.3), CREAM, { mode: "flat" }); add(c, oval(MID, 27, 1.6, 1.8), LAPIS, { mode: "flat", line: 0 });
    },
  },

  "odd-jobs": {
    inside: STEEL, glow: ["#fffbe0", "#ffe27a", "#ff9638"],
    sky: { back: "#ffd6a4", ray: "#ffc588", near: "#fff2d0", core: "#ffe49a", spark: "#e0691c" },
    wall: { colors: RED }, trim: { colors: STEEL },
    band: { colors: GOLD, tex: (x, y) => ((x + y) % 12 < 6 ? (y < 47 ? "#5c566c" : "#34303f") : 0) },
    gem: GOLD, seal: ORANGE,
    front: (c) => { for (const x of [26, 69]) for (const y of [61, 80]) stud(c, x, y, STEEL, 1.2); },
    emblem: (c) => {
      add(c, rod(43, 78, 52, 69, 1.2), STEEL);
      add(c, both(oval(53, 68, 3.4, 3.4), rod(53.5, 67.5, 57, 64, 1.1)), STEEL);
      add(c, rod(52.5, 78.5, 44, 70, 1.2), WOOD); add(c, rod(40.6, 70.4, 45.2, 65.8, 1.7), STEEL);
    },
    // A toolbox handle.
    charm: (c) => {
      add(c, both(round(34, 21, 61, 36, 4), round(39, 26, 56, 40, 2)), STEEL, { mode: "wall" });
      add(c, round(40, 19, 55, 26, 2), NIGHT, { mode: "barrel", tex: (x, y) => (x % 4 === 0 ? "#22202e" : ["#7a7690", "#5c566c", "#46415a", "#34303f"][clamp(Math.floor((y - 19) / 2), 0, 3)]) });
    },
  },

  jungle: {
    inside: STONE, glow: ["#fbffe0", "#d8ff8a", "#5cc060"],
    sky: { back: "#c4edbc", ray: "#aee2a8", near: "#f0ffd4", core: "#dcf8a4", spark: "#2f9a54" },
    wall: { colors: STONE, tex: (x, y) => { const row = Math.floor((y - 53 + 90) / 9); return (y - 53 + 90) % 9 === 0 || (x + (row % 2) * 7) % 15 === 0 ? (noise(x >> 1, y >> 1, 3) > 0.55 ? MOSS[3] : 1.6) : grain(7)(x, y); } },
    trim: { colors: STONE },
    post: { colors: WOOD, tex: (x, y) => ((y - 60) % 8 === 0 ? 1.4 : (y - 60) % 8 === 1 ? -1 : 0) },
    foot: { colors: STONE, tex: (x, y) => (y === 86 && x % 6 < 4 ? 1.4 : 0) },
    // Moss hangs over the edge of the lid.
    band: { colors: STONE, over: (c) => { const moss = drip([[16, 8], [27, 6], [36, 8], [60, 7], [70, 9], [79, 6]], 3); add(c, (x, y) => round(12, 45, 83, 60, 2)(x, y) && y <= 45 + moss(x), MOSS, { tex: grain(6, 0.8) }); } },
    gem: LEAF, seal: GOLD,
    emblem: (c) => {
      add(c, round(40, 66, 55, 80, 4), STONE, { tex: () => -0.4 });
      pair(c, rect(42, 70, 45, 72), LEAF, { mode: "flat", tex: () => "#b8ff80" }); dots(c, [[44, 71], [51, 71], [44, 72], [51, 72]], INK);
      add(c, round(43, 76, 52, 78, 1), CREAM, { mode: "flat", tex: (x) => ((x - 43) % 3 === 2 ? INK : 0) });
    },
    // A small golden frog.
    charm: (c) => {
      pair(c, oval(39.5, 32, 4, 3.6), GOLD); add(c, oval(MID, 31, 8, 6), GOLD); add(c, oval(MID, 25, 9, 6), GOLD);
      pair(c, oval(41.5, 20, 3.4, 3.4), GOLD); pair(c, oval(41.5, 20, 1.5, 1.5), LEAF, { mode: "flat", line: 0, tex: () => INK });
      dots(c, [[44, 27], [45, 28], [46, 28], [47, 28], [48, 28], [49, 28], [50, 28], [51, 27]], GOLD[4]);
    },
  },

  mystic: {
    inside: GOLD, glow: ["#fff4ff", "#f0b0ff", "#9a5ce0"],
    sky: { back: "#ecd6f8", ray: "#dfc0f2", near: "#fff2ff", core: "#ffe6b8", spark: "#9a5cd0" },
    wall: { colors: VIOLET, tex: (x) => ((x - 17) % 9 === 0 ? 1 : 0) },
    dome: { colors: NIGHT, tex: (x, y) => (noise(x, y, 21) > 0.965 ? "#ffe48a" : 0) },
    trim: { colors: GOLD },
    band: { colors: NIGHT, over: (c) => [[19, -1.6], [28, -0.9], [66, 0.9], [75, 1.6]].forEach(([x, cut]) => add(c, both(oval(x, 49.5, 2.6, 2.6), oval(x - cut * 1.4, 49.5, 2.4, 2.6)), CREAM, { mode: "flat", line: 0 })) },
    gem: SEA, seal: VIOLET,
    front: (c) => dots(c, [[27, 63], [26, 63], [28, 63], [27, 62], [27, 64], [68, 63], [67, 63], [69, 63], [68, 62], [68, 64], [30, 79], [65, 79]], GOLD[1]),
    emblem: (c) => {
      add(c, oval(MID, 73, 9.4, 9.4), VIOLET, { line: 0, tex: (x, y) => { const swirl = Math.sin(Math.atan2(y - 73, x - MID) * 2 + Math.hypot(x - MID, y - 73) * 0.7); return swirl > 0.35 ? "#ffb0f4" : swirl > 0 ? "#c878ec" : "#7a4cc8"; } });
      add(c, (x, y) => Math.sqrt(Math.abs(x - MID)) + Math.sqrt(Math.abs(y - 73)) < 2.7, CREAM, { mode: "flat", line: 0 });
    },
    charm: (c) => {
      add(c, both(oval(46.5, 23.5, 9.6, 9.6), oval(51, 20, 7.8, 7.8)), GOLD);
      add(c, (x, y) => Math.sqrt(Math.abs(x - 52)) + Math.sqrt(Math.abs(y - 20)) < 2.3, GOLD, { mode: "flat", tex: () => -2 });
    },
  },

  haunted: {
    inside: PLUM, glow: ["#f4ffd8", "#a8f078", "#6a4cb0"],
    sky: { back: "#ffd3b0", ray: "#ffc096", near: "#fff0cc", core: "#ffdd94", spark: "#6a3f96" },
    wall: { colors: PLUM, tex: planks(8) }, trim: { colors: STEEL },
    post: { colors: PLUM, tex: () => -1 }, foot: { colors: PLUM, tex: () => -1 },
    band: { colors: PLUM, tex: () => -1, over: (c) => { for (let x = 17; x < 80; x += 9) if (x < 40 || x > 54) stud(c, x + 0.5, 49.5, ORANGE, 1.2); } },
    gem: SLIME, seal: ORANGE,
    front: (c) => tint(c, (x, y) => {
      // Cobwebs in the top corners.
      const [u, v] = [Math.min(x, SIZE - 1 - x) - 23, y - 57];
      const [far, angle] = [Math.hypot(u, v), Math.atan2(v, u) / (Math.PI / 2)];
      if (u < 0 || v < 0 || far > 12) return false;
      const sag = 1 - Math.sin(((angle * 3) % 1) * Math.PI) * 0.14;
      return [0, 1 / 3, 2 / 3, 1].some((at) => Math.abs(angle - at) * far * 1.57 < 0.5) || [5, 9.5].some((ring) => Math.abs(far / sag - ring) < 0.55);
    }, () => "#b7a8d6"),
    // A jack-o'-lantern for a seal.
    emblem: (c) => {
      add(c, oval(MID, 73, 9.4, 9.4), ORANGE, { line: 0, tex: (x, y) => { const at = Math.abs(x - MID) / Math.sqrt(1.1 - ((y - 73) / 9.6) ** 2); return Math.abs(at - 3.5) < 0.5 || Math.abs(at - 7.5) < 0.5 ? 1 : 0; } });
      const lit = { mode: "flat", tex: (x, y) => (y > 75 ? "#ffd44f" : "#fff27a") };
      pair(c, poly([[40.6, 72], [43, 67], [46.4, 72]]), GOLD, lit);
      add(c, both((x, y) => y >= 75 && y <= 79 - (Math.abs(x - MID) / 7) ** 2 * 2.4 && Math.abs(x - MID) < 7, any(rect(44, 75, 45, 75), rect(50, 75, 51, 75), rect(47, 78, 48, 80))), GOLD, lit);
    },
    charm: (c) => {
      add(c, any(oval(MID, 23.5, 9.4, 8.4, 2.4), round(42, 28, 53, 35, 1)), CREAM);
      pair(c, oval(43.6, 24.5, 2.6, 2.9, 2.6), PLUM, { mode: "flat", tex: () => INK, line: 0 });
      dots(c, [[43, 25], [44, 25], [51, 25], [52, 25]], SLIME[1]);
      dots(c, [[47, 28], [48, 28], [45, 31], [45, 32], [48, 31], [48, 32], [51, 31], [51, 32]], INK);
    },
  },

  beach: {
    inside: SAND, glow: ["#fffde8", "#fff09a", "#ffb84a"],
    sky: { back: "#fff0b0", ray: "#ffe490", near: "#fffbe0", core: "#c8f4ee", spark: "#2ea6b8" },
    wall: { colors: SAND, tex: grain(8) },
    // Beach umbrella stripes over the top.
    dome: { colors: ORANGE, tex: (x, y, step) => { const spread = Math.sqrt(Math.max(0.05, 1 - ((47 - y) / 15) ** 2)); return Math.floor(((x - MID) / (33 * spread) + 1) * 4.5) % 2 ? CREAM[clamp(Math.round(step) - 1, 0, 3)] : 0; } },
    trim: { colors: SEA }, post: { colors: SAND, tex: grain(11) },
    // The tide comes in along the foot.
    foot: { colors: SEA, tex: (x, y) => { const d = y - 85 - Math.sin(x * 0.6) * 1.2; return d < 0.5 ? "#ffffff" : d < 1.6 ? -1.4 : 0; } },
    band: { colors: SAND, tex: grain(12) },
    gem: CORAL, seal: CREAM,
    emblem: (c) => {
      // A fan of ribs, measured from straight up so both sides match.
      const fan = (x, y) => Math.atan2(x - MID, 79 - y);
      add(c, (x, y) => y <= 79 && Math.hypot(x - MID, (y - 79) * 0.86) < 8.2 + Math.cos(fan(x, y) * 8) * 0.7, CORAL, { tex: (x, y) => (y < 77 && Math.cos(fan(x, y) * 8) < -0.6 ? 1.3 : 0) });
      add(c, rect(44, 78, 51, 80), CORAL, { mode: "wall" });
    },
    charm: (c) => {
      const far = (x, y) => Math.hypot(x - MID, y - 26) / (0.62 + 0.38 * Math.cos((Math.atan2(y - 26, x - MID) + Math.PI / 2) * 5));
      add(c, (x, y) => far(x, y) < 12, CORAL); dots(c, [[47, 26], [48, 26], [47, 21], [48, 21], [42, 25], [53, 25], [45, 30], [50, 30]], CORAL[0]);
    },
  },

  "deep-sea": {
    inside: GOLD, glow: ["#f0fff8", "#a0f4e8", "#3f9ac0"],
    sky: { back: "#c6ebf6", ray: "#aee0f0", near: "#f0ffff", core: "#d0fff0", spark: "#2a86b4" },
    wall: { colors: TEAL, tex: planks(9) }, trim: { colors: GOLD },
    band: { colors: SEA, tex: (x, y) => (y < 47 || y > 52 ? 1 : y - 49.5 - Math.sin(x * 0.55) * 2 > 0 ? 1 : -1) },
    gem: PINK, seal: LAPIS,
    // One sprig of coral, one of weed, and a few barnacles.
    front: (c) => {
      add(c, any(rod(28, 85, 28, 72, 1.6, 1.3), rod(28, 79, 32, 75, 1.4, 1.2), rod(28, 77, 25, 72, 1.4, 1.2)), CORAL);
      for (const [x, height, phase] of [[65, 15, 0], [69, 19, 2]]) add(c, (u, v) => v <= 86 && v > 86 - height && Math.abs(u - x - Math.sin(v * 0.4 + phase) * 1.2) < 1.3, LEAF);
    },
    emblem: (c) => add(c, any(both(oval(MID, 66.8, 2.4, 2.4), oval(MID, 66.8, 1, 1)), rect(47, 69, 48, 79), rect(43, 70, 52, 71), both(oval(MID, 74, 6.6, 6), any(oval(MID, 72.6, 5.2, 4.6), rect(38, 55, 58, 74)))), CREAM, { mode: "flat" }),
    // A clam with its pearl.
    charm: (c) => {
      const scallop = (cy, flat) => (x, y) => { const [u, v] = [x - MID, (y - cy) / flat]; return Math.hypot(u, v) < 12 + Math.cos(Math.atan2(u, -v) * 8) * 0.9; };
      const ribs = (cy, flat) => (x, y) => (Math.cos(Math.atan2(x - MID, (cy - y) / flat) * 8) < -0.75 ? 1.3 : 0);
      add(c, both(scallop(27, 0.85), rect(0, 28, 95, 60)), PINK, { tex: ribs(27, 0.85) });
      add(c, both(oval(MID, 28, 9, 7), rect(0, 29, 95, 60)), VIOLET, { mode: "flat", line: 0 });
      add(c, both(scallop(28, 0.55), rect(0, -20, 95, 28)), PINK, { tex: ribs(28, 0.55) });
      stud(c, MID, 25, CREAM, 3.8);
    },
  },

  breakfast: {
    inside: WAFFLE, glow: ["#fffde8", "#ffeb8a", "#ffb03c"],
    sky: { back: "#fff3c4", ray: "#ffe9a4", near: "#fffdf0", core: "#ffe08a", spark: "#e08a2c" },
    // Waffle sides under a pancake lid.
    wall: { colors: WAFFLE, tex: (x, y) => { const [u, v] = [(x - 15) % 9, (y - 54 + 90) % 9]; if (u < 3 || v < 3) return (u === 0 && v >= 3) || (v === 0 && u >= 3) ? -1 : 0; return u === 3 || v === 3 ? 2 : 1; } },
    dome: { colors: PANCAKE }, trim: { colors: PANCAKE },
    // Syrup runs from the butter, over the edge.
    band: {
      colors: PANCAKE, tex: (x, y) => (y < 48 ? 0 : y < 52 ? -1 : 0),
      over: (c) => { const pour = drip([[37, 19], [58, 15]], 5); add(c, (x, y) => x > 33 && x < 62 && y >= 33 && y <= 33 + pour(x), SYRUP, { mode: "flat", tex: (x, y) => (pour.shine(x, y - 33) ? -2 : y < 35 ? -1 : 0) }); },
    },
    gem: RED, seal: CREAM,
    emblem: (c) => {
      add(c, oval(MID, 73, 6.4, 6.2), GOLD, { ink: GOLD[3] }); dots(c, [[43, 69], [44, 69], [43, 70]], "#ffffff");
      dots(c, [[45, 72], [45, 73], [50, 72], [50, 73], [46, 75], [47, 76], [48, 76], [49, 75]], INK); dots(c, [[43, 74], [44, 74], [51, 74], [52, 74]], "#ff8a5c");
    },
    // A pat of butter.
    charm: (c) => {
      add(c, poly([[36, 24], [46.6, 19], [59.6, 23], [49.5, 28.6]]), GOLD, { mode: "flat", tex: () => -1.4 });
      add(c, poly([[36, 24], [49.5, 28.6], [49.5, 36], [36, 31.6]]), GOLD, { mode: "flat", tex: () => -1 });
      add(c, poly([[49.5, 28.6], [59.6, 23], [59.6, 30.6], [49.5, 36]]), GOLD, { mode: "flat" });
    },
  },

  sweets: {
    inside: PINK, glow: ["#fffdf5", "#ffe0f0", "#ff9ec8"],
    sky: { back: "#ffe0ec", ray: "#ffcfe2", near: "#fffafc", core: "#fff0c8", spark: "#e0609c" },
    wall: { colors: PINK }, trim: { colors: MINT },
    post: { colors: RED, tex: (x, y, step) => ((x + y) % 10 < 5 ? CREAM[clamp(Math.round(step) - 1, 0, 4)] : 0) },
    front: (c) => [[27, 67], [31, 78], [27, 80], [64, 66], [66, 79], [62, 81], [32, 63], [68, 72], [28, 73]].forEach(([x, y], i) => dots(c, i % 2 ? [[x, y], [x + 1, y]] : [[x, y], [x, y + 1]], ["#ffffff", "#ffe27a", "#7ce0c0", "#7cc4ff"][i % 4])),
    // Icing runs over a biscuit edge.
    band: { colors: WAFFLE, tex: grain(17), over: (c) => { const icing = drip([[17, 8], [27, 6], [36, 8], [59, 8], [68, 6], [78, 8]], 3); add(c, (x, y) => round(12, 45, 83, 60, 2)(x, y) && y <= 45 + icing(x), CREAM, { mode: "flat", tex: (x, y) => (x > 77 || y - 45 > icing(x) - 2 ? 1 : -1) }); } },
    gem: RED, seal: CREAM,
    emblem: (c) => {
      add(c, (x, y) => { const [u, v] = [(x - MID) / 6.2, (72.4 - y) / 5.9]; return (u * u + v * v - 0.95) ** 3 - u * u * v ** 3 * 1.4 < 0; }, RED);
      dots(c, [[43, 69], [44, 68], [43, 70], [44, 69]], "#ffffff");
    },
    charm: (c) => {
      add(c, oval(MID, 31.5, 11, 4.8, 2.5), CREAM, { tex: (x, y) => (Math.abs(((x + y * 1.9 + 200) % 9) - 4) < 0.8 ? 1 : 0) });
      add(c, oval(MID, 26.5, 7, 3.8, 2.5), CREAM, { tex: (x, y) => (Math.abs(((x + y * 1.9 + 200) % 9) - 4) < 0.8 ? 1 : 0) });
      add(c, rod(48, 18, 51, 13.4, 0.8), MOSS); add(c, oval(MID, 20.5, 4.6, 4.4), RED); dots(c, [[45, 18], [46, 18], [45, 19]], "#ffffff");
    },
  },
};

/** The parts the opening animation moves, on the same canvas as the color boxes. */
export function themedParts(name) {
  const box = THEMED[name];
  const openBase = blank();
  drawFront(openBase, box);
  // Closed, the lid throws a shadow on the front.
  const base = clone(openBase);
  const ink = hexToRgb(INK);
  eachPixel((x, y) => {
    if (y < 53 || y > 57 || !alphaAt(base, x, y - TOP)) return;
    const mix = y > 56 ? 0.25 : 0.45;
    setPixel(base, x, y - TOP, [...getPixel(base, x, y - TOP).slice(0, 3)].map((value, i) => Math.round(value + (ink[i] - value) * mix)));
  });
  const { left, right, top } = FRONT;
  const mouth = blank();
  eachPixel((x, y) => {
    if (y < top - 8 || y > top) return;
    const inset = Math.round(((top - y) / 8) * 4);
    if (x < left + inset || x > right - inset) return;
    const step = Math.abs(x - MID) / 30 + (y - top + 6) / 14 + (((x + y) % 2) - 0.5) * 0.14;
    const color = y < top - 6 ? box.inside[y === top - 8 ? 1 : 3] : step < 0.42 ? box.glow[0] : step < 0.72 ? box.glow[1] : step < 0.98 ? box.glow[2] : box.inside[4];
    put(mouth, x, y - TOP, color);
  });
  const lid = blank();
  drawLid(lid, box);
  const lidOff = outline(turn(lid, 20, MID, 46 - TOP, 6, -14), 1);
  return { base: outline(base), openBase: outline(openBase), mouth: outline(mouth, 2), lid: outline(lid), lidOff };
}
export const themedClosed = ({ base, lid }) => under(base, lid);
export const themedOpen = ({ lidOff, mouth, openBase }) => under(under(lidOff, mouth), openBase);
