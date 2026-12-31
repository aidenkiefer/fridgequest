// The twelve themed loot boxes. Each one is its own little treasure, but they all share the
// color boxes' canvas and opening (rows 53 to 89), so the same opening animation works.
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

// ---- the boxes ------------------------------------------------------------
export const THEMED = {
  castle: {
    inside: GOLD, glow: ["#fffbe0", "#ffe27a", "#f5a83c"],
    sky: { back: "#ffd9d0", ray: "#ffc4bb", near: "#fff0cf", core: "#ffe0a0", spark: "#f2b632" },
    base(c) {
      // Quilted velvet between two gold towers.
      add(c, front(), CRIMSON, { mode: "wall", tex: (x, y) => ((x + y) % 10 === 0 || (x - y + 100) % 10 === 0 ? 1 : (x + y) % 10 === 1 ? -1 : 0) });
      eachPixel((x, y) => { if (x > 24 && x < 71 && y > 58 && y < 82 && (x + y) % 10 === 0 && (x - y + 100) % 10 === 0) dots(c, [[x, y], [x + 1, y]], GOLD[1]); });
      rim(c, GOLD);
      add(c, rect(17, 83, 78, 89), GOLD, { mode: "wall", tex: (x, y) => (y === 86 && x % 6 < 3 ? 2 : 0) });
      pair(c, any(rect(13, 57, 22, 90), rect(12, 55, 14, 60), rect(16, 55, 19, 60), rect(21, 55, 23, 60), rect(12, 87, 23, 91)), GOLD, { mode: "wall", tex: (x, y) => ((y - 60) % 7 === 0 ? 1 : 0) });
      for (const x of [17.5, 77.5]) add(c, any(oval(x, 71, 1.6, 2.4), rect(x - 1.5, 71, x + 1.5, 76)), CRIMSON);
      // The crest.
      add(c, poly([[36, 60], [60, 60], [60, 72], [55, 80], [47.6, 85.5], [40, 80], [36, 72]]), GOLD);
      add(c, poly([[39, 63], [57, 63], [57, 72], [53, 77.5], [47.6, 81.6], [42, 77.5], [39, 72]]), VIOLET, { tex: (x, y) => ((x < 48) === (y < 71) ? 0 : -1) });
      art(c, ["g..g..g", "gg.g.gg", "ggggggg", "gggrggg", "GGGGGGG"], 44, 67, { g: GOLD[1], G: GOLD[3], r: CRIMSON[1] });
    },
    lid(c) {
      // A velvet cushion with gold ribs, an ermine edge, and a crown.
      add(c, dome(MID, 47, 33, 24), CRIMSON, { mode: "barrel", tex: (x, y) => { const rib = Math.abs(x - MID) / Math.max(0.2, 1 - ((47 - y) / 24) ** 2) ** 0.5; return Math.abs(rib - 21) < 1.4 ? (x < MID ? GOLD[1] : GOLD[2]) : Math.abs(rib - 23) < 0.8 ? 1 : 0; } });
      add(c, round(12, 45, 83, 54, 2), CREAM, { mode: "wall", tex: (x, y) => ((x % 9 === 3 && y > 46 && y < 51) || (x % 9 === 2 && y === 49) || (x % 9 === 4 && y === 49) ? INK : 0) });
      add(c, rect(14, 43, 81, 45), GOLD, { mode: "wall" });
      add(c, any(rect(35, 24, 60, 30), poly([[35, 25], [32.5, 13], [40, 20], [47.5, 9], [55, 20], [62.5, 13], [60.6, 25]])), GOLD);
      add(c, rect(35, 26, 60, 30), GOLD, { mode: "wall" });
      for (const [x, y] of [[33, 12.5], [47.5, 8.5], [62, 12.5]]) stud(c, x, y, CREAM, 2.1);
      gem(c, 47.5, 28, CRIMSON, 3, 2.4); gem(c, 40, 28, LAPIS, 2, 1.8); gem(c, 55, 28, LAPIS, 2, 1.8);
    },
  },

  space: {
    inside: CHROME, glow: ["#f4ffff", "#8ff4ff", "#6a7af0"],
    sky: { back: "#cfc8f7", ray: "#beb5f0", near: "#efeaff", core: "#d2f4ff", spark: "#6a5fd0" },
    base(c) {
      const nebula = (x, y) => { const n = Math.sin(x * 0.16 + y * 0.1) + Math.sin(y * 0.22 - x * 0.07); return n > 1 ? "#a24cc4" : n > 0.55 ? ((x + y) % 2 ? "#a24cc4" : "#5e3aa8") : n > 0.1 ? "#5e3aa8" : 0; };
      add(c, front(), NIGHT, { mode: "wall", tex: (x, y, step) => (step > 2 ? 0 : nebula(x, y)) });
      dots(c, [[27, 61], [32, 79], [30, 68], [66, 63], [64, 80], [36, 60], [61, 59]], "#ffffff");
      dots(c, [[25, 74], [68, 74], [34, 73], [62, 69]], "#ffe48a");
      rim(c, CHROME);
      add(c, rect(17, 84, 78, 89), CHROME, { mode: "wall" });
      for (let x = 27; x < 72; x += 8) add(c, rect(x, 86, x + 2, 87), SEA, { mode: "flat", tex: () => ((x - 27) % 16 ? "#ff8adf" : "#7df6ff"), line: 0 });
      // Booster fins.
      pair(c, poly([[12, 91.5], [10.5, 82], [16, 66], [23, 60], [23, 91.5]]), RED, { tex: (x, y) => (y > 87 ? CHROME[x < 15 ? 1 : 2] : 0) });
      pair(c, rect(18, 56, 23, 91), CHROME, { mode: "wall" });
      for (const x of [20.5, 74.5]) for (const y of [61, 72, 86]) stud(c, x, y, STEEL, 1.1);
      // A porthole with a ringed planet behind the glass.
      add(c, oval(MID, 70.5, 13.6, 13.6), CHROME);
      for (let i = 0; i < 8; i += 1) dots(c, [[Math.round(MID + Math.cos(i * Math.PI / 4 + 0.39) * 12), Math.round(70.5 + Math.sin(i * Math.PI / 4 + 0.39) * 12)]], CHROME[4]);
      add(c, oval(MID, 70.5, 9.8, 9.8), NIGHT, { mode: "flat", tex: (x, y) => (noise(x, y, 4) > 0.95 ? "#ffffff" : y > 74 ? 0 : 1) });
      const ring = (x, y) => { const [u, v] = [x - MID, y - 70.5 + (x - MID) * 0.3]; const far = Math.hypot(u / 9, v / 2.6); return far <= 1 && far > 0.62; };
      add(c, oval(MID, 70.5, 5, 5), ORANGE, { line: 0, tex: (x, y) => ((y + Math.floor(x / 5)) % 4 === 0 ? 1 : 0) });
      add(c, (x, y) => ring(x, y) && (Math.hypot(x - MID, y - 70.5) > 5 || y - 70.5 + (x - MID) * 0.3 > 0), SEA, { line: 0, mode: "flat", tex: () => "#c4fff4" });
      dots(c, [[40, 65], [41, 64], [42, 63], [40, 66]], "#ffffff");
    },
    lid(c) {
      // A dome of stars under a planet with a moon.
      add(c, dome(MID, 47, 32, 17), NIGHT, { mode: "barrel", tex: (x, y) => (noise(x, y, 9) > 0.965 ? "#ffffff" : Math.sin(x * 0.2 + y * 0.3) > 0.6 ? "#7a48c0" : 0) });
      pair(c, (x, y) => y > 32 && y < 46 && Math.abs(x - 26 + (y - 32) * 0.35) < 1.7, CHROME, { mode: "flat", tex: () => -1 });
      add(c, round(12, 44, 83, 54, 3), CHROME, { mode: "wall" });
      add(c, rect(17, 48, 78, 50), NIGHT, { mode: "flat", line: 0 });
      for (let x = 19; x < 78; x += 6) dots(c, [[x, 48], [x + 1, 48], [x, 49], [x + 1, 49]], ["#7df6ff", "#ffe48a", "#ff8adf"][((x - 19) / 6) % 3]);
      add(c, rect(43, 28, 52, 33), CHROME, { mode: "wall" });
      const tilt = (x, y) => y - 19 + (x - MID) * 0.24;
      const ring = (x, y) => { const far = Math.hypot((x - MID) / 22, tilt(x, y) / 5.2); return far <= 1 && far > 0.7; };
      add(c, ring, SEA, { mode: "flat", tex: (x, y) => (Math.hypot((x - MID) / 22, tilt(x, y) / 5.2) > 0.88 ? 0 : -1) });
      add(c, oval(MID, 19, 11.3, 11.3), ORANGE, { tex: (x, y) => { const band = (y + Math.round((x - MID) * 0.24) + 40) % 7; return band < 2 ? "#ff6f9c" : band === 2 ? -1 : 0; } });
      add(c, (x, y) => ring(x, y) && tilt(x, y) > 0, SEA, { mode: "flat", tex: (x, y) => (Math.hypot((x - MID) / 22, tilt(x, y) / 5.2) > 0.88 ? 0 : -1) });
      dots(c, [[41, 13], [42, 12], [43, 12], [41, 14]], "#ffffff");
      stud(c, 72, 25, CHROME, 2.6);
    },
  },

  laboratory: {
    inside: STEEL, glow: ["#fbffe0", "#c8ff70", "#45c060"],
    sky: { back: "#d9f5b0", ray: "#c6eb92", near: "#f6ffd8", core: "#dcffa0", spark: "#5cae3c" },
    base(c) {
      add(c, front(), STEEL, { mode: "wall" });
      rim(c, STEEL);
      // The tank: bright liquid, bubbles, and something looking back.
      add(c, round(25, 59, 70, 85, 3), SLIME, { mode: "flat", tex: (x, y) => {
        const wave = 63 + Math.round(Math.sin(x * 0.45) * 1.1);
        if (y < wave) return "#2d3b52";
        if (y === wave) return SLIME[0];
        if (y === wave + 1) return SLIME[1];
        return x > 65 || y > 82 ? 1 : x < 28 ? -1 : 0;
      } });
      for (const [x, y, r] of [[31, 78, 2.2], [35, 70, 1.4], [30, 69, 0.9], [64, 79, 1.6], [62, 70, 2.2], [66, 73, 0.9], [38, 81, 1]]) { add(c, oval(x, y, r, r), SLIME, { mode: "flat", tex: () => -1, line: 0 }); dots(c, [[Math.round(x - r / 2), Math.round(y - r / 2)]], "#ffffff"); }
      add(c, oval(MID + 0.5, 73.5, 8.6, 8.6), CREAM, { ink: SLIME[4] });
      add(c, oval(MID + 0.5, 73.5, 4.8, 4.8), VIOLET);
      add(c, oval(MID + 0.5, 73.5, 2, 2.6), NIGHT, { mode: "flat", line: 0, tex: () => INK });
      dots(c, [[46, 71], [47, 71], [46, 72]], "#ffffff");
      dots(c, [[41, 70], [42, 69], [41, 77], [42, 78], [54, 78], [55, 77]], "#f0808a");
      dots(c, [[28, 61], [29, 61], [28, 62], [28, 66], [28, 67], [28, 68]], "#eaffd0");
      for (const x of [20.5, 74.5]) for (const y of [60, 72, 85]) stud(c, x, y, STEEL, 1.3);
      // Copper pipes down both sides.
      pair(c, any(rect(11, 62, 15, 84), rect(11, 60, 19, 64), rect(11, 82, 19, 86)), CLAY, { mode: "wall" });
      pair(c, rect(10, 71, 16, 74), GOLD, { mode: "wall" });
    },
    lid(c) {
      // Hazard stripes, two coils, and a flask at full boil.
      add(c, poly([[20, 45], [25, 35.5], [70.5, 35.5], [76, 45]]), STEEL, { mode: "barrel" });
      add(c, round(12, 44, 83, 54, 2), GOLD, { mode: "wall", tex: (x, y) => ((x + y) % 12 < 6 ? (y < 46 ? "#5c566c" : "#34303f") : 0) });
      pair(c, any(rect(22, 30, 32, 36), rect(24, 26, 30, 31)), VIOLET, { mode: "wall" });
      pair(c, any(rect(22, 32, 32, 33), rect(23, 28, 31, 29)), CLAY, { mode: "flat", tex: () => -1, line: 0 });
      pair(c, oval(27, 20.5, 4.6, 4.6), CHROME);
      add(c, any(dome(MID, 36, 13.5, 19, 2.2), rect(43, 10, 52, 20)), SEA, { mode: "ball", tex: (x, y) => {
        const wave = 25 + Math.round(Math.sin(x * 0.6) * 0.9);
        return y >= wave ? SLIME[y === wave ? 0 : x > 55 || y > 34 ? 3 : 2] : x > 56 ? "#a8dce4" : "#e2faf6";
      } });
      add(c, round(41, 8, 54, 11, 1), CHROME, { mode: "wall" });
      for (const [x, y] of [[43, 31], [50, 29], [47, 33], [54, 32]]) dots(c, [[x, y], [x + 1, y], [x, y + 1]], SLIME[0]);
      dots(c, [[38, 26], [38, 27], [39, 24], [39, 23], [45, 14], [45, 15], [45, 16]], "#ffffff");
      // Sparks between the coils and the glass.
      for (const side of [0, 1]) art(c, ["y....", ".yy..", "..yy.", "....y"], 31, 14, { y: "#fff27a" }, { line: 1, mirror: side === 1 });
    },
  },

  ancient: {
    inside: GOLD, glow: ["#fffbe0", "#ffe27a", "#f0903c"],
    sky: { back: "#fae0a8", ray: "#f4d08a", near: "#fff6d4", core: "#ffe9a8", spark: "#c98226" },
    base(c) {
      add(c, front(), SANDSTONE, { mode: "wall", tex: (x, y) => (noise(x, y, 2) > 0.93 ? 1 : 0) });
      rim(c, GOLD);
      // Little carvings beside the scarab.
      const carve = { d: SANDSTONE[4], b: LAPIS[2], r: CLAY[2] };
      art(c, ["..d..", ".d.d.", ".d.d.", "ddddd", "..d..", "..d.."], 26, 61, carve, { line: 0 });
      art(c, ["ddddd", "d.b.d", ".ddd.", ".d..d"], 65, 61, carve, { line: 0 });
      art(c, ["d..d.", ".dd.d", "....."], 26, 79, carve, { line: 0 });
      art(c, [".d.d.", "d.d.d"], 65, 79, carve, { line: 0 });
      add(c, rect(17, 84, 78, 89), LAPIS, { mode: "wall", tex: (x, y) => ((x + (y > 86 ? 3 : 0)) % 6 < 2 ? GOLD[y > 86 ? 3 : 1] : 0) });
      // Painted columns with flared tops.
      pair(c, any(rect(14, 60, 22, 90), rect(12, 56, 24, 59), rect(13, 58, 23, 61), rect(12, 88, 24, 91)), GOLD, { mode: "wall", tex: (x, y) => (y > 62 && y < 87 && Math.floor(y / 4) % 2 ? [LAPIS, CLAY][Math.floor(y / 8) % 2][x < 17 || (x > 72 && x < 75) ? 1 : 2] : 0) });
      // The winged scarab.
      for (const [reach, top, colors] of [[21, 66, LAPIS], [17, 69, SEA], [12, 72, CLAY]]) pair(c, (x, y) => { const u = MID - x; return u > 0 && u < reach && y > top + (u / reach) ** 2 * -4 + 2 && y < top + 8 - (u / reach) * 5; }, colors, { tex: (x) => (x % 3 === 0 ? 1 : 0) });
      add(c, oval(MID, 72.5, 7.4, 8.6), LAPIS);
      dots(c, Array.from({ length: 9 }, (_, i) => [47, 72 + i]).concat(Array.from({ length: 9 }, (_, i) => [48, 72 + i])), GOLD[1]);
      add(c, oval(MID, 66.5, 5, 3), GOLD);
      add(c, oval(MID, 60, 3.6, 3.6), RED);
    },
    lid(c) {
      // A stepped pyramid with a shining cap.
      const steps = [[21, 41, 74, 45], [26, 35, 69, 41], [31, 29, 64, 35], [36, 23, 59, 29]];
      steps.forEach(([l, t, r, b], i) => add(c, rect(l, t, r, b), SANDSTONE, { mode: "wall", tex: (x, y) => ((x + (i % 2) * 5) % 11 === 0 && y > t + 1 ? 1 : 0) }));
      add(c, rect(43, 30, 52, 45), CLAY, { mode: "wall", tex: (x, y) => (y % 3 === 0 ? 1 : 0) });
      add(c, round(12, 44, 83, 54, 1), GOLD, { mode: "wall", tex: (x, y) => { if (y < 47 || y > 52) return 0; return [LAPIS[2], LAPIS[3], 0, CLAY[2], CLAY[3], 0][x % 6]; } });
      add(c, poly([[36, 23.5], [47.5, 9], [59.9, 23.5]]), GOLD, { tex: (x) => (x < 48 ? -0.6 : 1) });
      add(c, oval(MID, 18.6, 4, 2.3), CREAM, { mode: "flat", line: 1 });
      add(c, oval(MID, 18.6, 1.6, 1.8), LAPIS, { mode: "flat", line: 0 });
      // Braziers on the corners.
      pair(c, any(poly([[17, 34], [28, 34], [25.5, 40], [19.5, 40]]), rect(21, 39, 24, 44)), GOLD);
      pair(c, any(oval(22.3, 30, 4, 4.4), poly([[19, 29], [22, 20], [26.4, 29]])), ORANGE, { mode: "flat", tex: (x, y) => (oval(22.3, 31, 2, 3.6)(x, y) || oval(72.7, 31, 2, 3.6)(x, y) ? "#fff27a" : -0.4) });
    },
  },

  "odd-jobs": {
    inside: STEEL, glow: ["#fffbe0", "#ffe27a", "#ff9638"],
    sky: { back: "#ffd6a4", ray: "#ffc588", near: "#fff2d0", core: "#ffe49a", spark: "#e0691c" },
    base(c) {
      // A steel toolbox with a hazard stripe and a tool belt.
      add(c, front(), RED, { mode: "wall" });
      rim(c, STEEL);
      add(c, rect(17, 60, 78, 65), GOLD, { mode: "wall", tex: (x, y) => ((x + y) % 10 < 5 ? "#34303f" : 0) });
      add(c, rect(17, 85, 78, 89), STEEL, { mode: "wall" });
      pair(c, any(rect(14, 80, 24, 91), rect(14, 78, 18, 80)), STEEL, { mode: "wall" });
      pair(c, any(rect(14, 57, 24, 62), rect(14, 60, 18, 66)), STEEL, { mode: "wall" });
      for (const x of [17, 78]) for (const y of [60, 86]) stud(c, x, y, GOLD, 1.2);
      // Leather pockets, each with a job in it.
      pair(c, any(rect(25, 73, 35, 83), rect(24, 71, 36, 74)), WOOD, { mode: "wall", tex: (x, y) => ((y === 81 || x === 26 || x === 69) && (x + y) % 2 ? WOOD[0] : 0) });
      add(c, any(rect(28, 65, 30, 70), rect(27, 62, 31, 66)), SEA, { mode: "wall" });
      add(c, any(rect(64, 66, 66, 70), poly([[62, 66.5], [62, 60], [68.6, 60], [68.6, 66.5]])), CREAM, { mode: "wall", tex: (x, y) => (y < 63 ? LAPIS[2] : 0) });
      // The badge: hammer and wrench.
      add(c, oval(MID, 73, 12.4, 12.4), STEEL);
      add(c, oval(MID, 73, 9.8, 9.8), ORANGE, { mode: "flat", tex: (x, y) => (x + y < 112 ? -1 : 0) });
      add(c, rod(43, 78, 52, 69, 1.3), STEEL);
      add(c, both(oval(53, 68, 3.6, 3.6), rod(53.5, 67.5, 57, 64, 1.2)), STEEL);
      add(c, rod(52.5, 78.5, 44, 70, 1.3), WOOD);
      add(c, rod(40.4, 70.6, 45.4, 65.6, 1.9), STEEL);
    },
    lid(c) {
      // Tools poke out behind the handle.
      add(c, rod(31, 36, 25, 20, 1.6), WOOD);
      add(c, any(rod(19, 20.5, 30, 16.5, 2.8), rod(29, 16, 33, 18.5, 1.6)), STEEL);
      add(c, rod(64, 36, 69, 23, 1.8), LAPIS);
      add(c, both(oval(70.6, 18, 5.4, 5.4), rod(71.5, 16, 74, 9, 2)), CHROME);
      add(c, rod(56, 36, 58, 18, 1.4), GOLD); add(c, poly([[55, 19], [58.4, 10], [61.4, 19.6]]), CREAM, { tex: (x, y) => (y < 14 ? INK : 0) });
      add(c, rod(39, 36, 38, 20, 1.5), RED); add(c, any(rect(35, 13, 41, 20)), SEA, { mode: "wall", tex: (x, y) => (y > 18 ? STEEL[2] : y < 15 ? -1 : 0) });
      add(c, both(round(33, 24, 62, 38, 4), round(38, 29, 57, 40, 2)), STEEL, { mode: "wall" });
      add(c, round(39, 22, 56, 29, 2), NIGHT, { mode: "barrel", tex: (x, y) => (x % 4 === 0 ? "#22202e" : ["#7a7690", "#5c566c", "#46415a", "#34303f"][clamp(Math.floor((y - 22) / 2), 0, 3)]) });
      add(c, poly([[17, 45], [25, 35.5], [70.5, 35.5], [79, 45]]), RED, { mode: "barrel" });
      dots(c, [[30, 38], [31, 38], [32, 38], [33, 38], [35, 38]], RED[0]);
      add(c, round(12, 44, 83, 54, 2), RED, { mode: "wall" });
      add(c, rect(12, 51, 83, 54), STEEL, { mode: "wall" });
      pair(c, any(rect(25, 45, 32, 53), rect(26, 52, 31, 58)), CHROME, { mode: "wall" });
      pair(c, rect(27, 48, 30, 50), STEEL, { mode: "flat", line: 0, tex: () => 2 });
      art(c, ["....y....", "....y....", "...yyy...", "yyyyyyyyy", ".yyyyyyo.", "..yyyoo..", "..yyyyo..", ".yy...oo.", ".y.....o."], 43, 43, { y: GOLD[1], o: GOLD[3] });
    },
  },

  jungle: {
    inside: STONE, glow: ["#fbffe0", "#d8ff8a", "#5cc060"],
    sky: { back: "#c4edbc", ray: "#aee2a8", near: "#f0ffd4", core: "#dcf8a4", spark: "#2f9a54" },
    base(c) {
      // Temple blocks, with moss in the joints.
      add(c, front(), STONE, { mode: "wall", tex: (x, y) => {
        const row = Math.floor((y - 53) / 9);
        const joint = (y - 53) % 9 === 0 || (x + (row % 2) * 7) % 15 === 0;
        if (joint) return noise(x >> 1, y >> 1, 3) > 0.55 ? MOSS[3] : 2;
        return (y - 53) % 9 === 1 ? -1 : noise(x, y, 7) > 0.94 ? 1 : 0;
      } });
      rim(c, STONE);
      // A carved guardian with emerald eyes and a gold headdress.
      add(c, round(33, 62, 62, 87, 4), STONE, { tex: () => -0.4 });
      add(c, any(rect(31, 58, 64, 64), poly([[36, 59], [39.5, 53.6], [43, 59]]), poly([[43.5, 59], [47.6, 51], [51.6, 59]]), poly([[52, 59], [55.5, 53.6], [59, 59]])), GOLD, { tex: (x, y) => (y > 60 && y < 63 && x % 6 < 3 ? CLAY[2] : 0) });
      pair(c, round(36, 68, 44, 73, 2), LEAF, { mode: "flat", tex: (x, y) => (y < 70 ? "#e4ffb0" : "#8cf07c") });
      dots(c, [[40, 70], [40, 71], [40, 72], [41, 70], [41, 71], [41, 72], [54, 70], [54, 71], [54, 72], [55, 70], [55, 71], [55, 72]], INK);
      pair(c, rect(35, 65, 45, 66), STONE, { mode: "flat", tex: () => 1 });
      add(c, poly([[45.5, 69], [50, 69], [52, 78], [43.4, 78]]), STONE, { tex: () => -0.5 });
      add(c, round(38, 80, 57, 85, 2), STONE, { mode: "flat", tex: (x, y) => ((x - 38) % 5 === 4 || y === 83 ? INK : CREAM[y < 82 ? 1 : 3]) });
      // Vines down both corners.
      pair(c, (x, y) => y > 55 && y < 84 && Math.abs(x - 19 - Math.sin(y * 0.35) * 2) < 1.3, LEAF, { mode: "flat", tex: () => 1 });
      for (const [x, y, way] of [[14, 61, -1], [24, 66, 1], [14, 72, -1], [24, 77, 1], [18, 84, -1]]) for (const side of [0, 1]) { const leaf = (u, v) => oval(x, y, 4.4, 2.6)(u, v + (u - x) * 0.35 * way); add(c, side ? flip(leaf) : leaf, LEAF); }
      for (const [x, y] of [[22, 87], [74, 86]]) { for (let i = 0; i < 5; i += 1) add(c, oval(x + Math.cos(i * 1.257 - 1.57) * 3.2, y + Math.sin(i * 1.257 - 1.57) * 3.2, 2.2, 2.2), CORAL); stud(c, x, y, GOLD, 1.2); }
    },
    lid(c) {
      // Broad leaves behind a mossy slab, and a golden frog on top.
      const leaf = (ax, ay, bx, by, wide) => (x, y) => { const len = Math.hypot(bx - ax, by - ay); const t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / len ** 2; const off = Math.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / len; return t >= 0 && t <= 1 && off < wide * Math.sin(Math.PI * t ** 0.7) && !(off > wide * 0.45 && Math.floor(t * 9) % 2 === 0); };
      for (const [bx, by, wide, colors] of [[9, 30, 6, LEAF], [17, 15, 7, MOSS], [32, 9, 6.5, LEAF]]) for (const side of [0, 1]) { const test = leaf(44, 42, bx, by, wide); add(c, side ? flip(test) : test, colors, { tex: (x, y) => { const u = side ? 95 - x : x; return Math.abs((u - 44) * (by - 42) - (y - 42) * (bx - 44)) / Math.hypot(bx - 44, by - 42) < 0.7 ? -1.5 : 0; } }); }
      add(c, poly([[21, 45], [26, 36.5], [69.5, 36.5], [75, 45]]), STONE, { mode: "barrel", tex: (x, y) => (noise(x, y, 5) > 0.9 ? 1 : 0) });
      add(c, round(12, 44, 83, 54, 1), STONE, { mode: "wall", tex: (x, y) => { const u = (x - 12) % 12; const v = y - 46; if (v < 0 || v > 6) return 0; return (v === 0 && u < 9) || (u === 0 && v < 7) || (v === 6 && u < 7) || (u === 8 && v < 5) || (v === 4 && u > 3 && u < 9) ? 2 : 0; } });
      const moss = drip([[15, 8], [24, 5], [33, 7], [62, 5], [71, 8], [80, 6]], 2);
      add(c, (x, y) => x >= 12 && x <= 83 && y >= 42 && y <= 43 + moss(x), MOSS, { tex: (x, y) => (noise(x, y, 6) > 0.8 ? -1 : 0) });
      // The frog.
      pair(c, oval(36.5, 36, 5.6, 5), GOLD); pair(c, round(31, 39, 39, 41, 1), GOLD);
      add(c, oval(MID, 33.5, 11, 9), GOLD);
      add(c, oval(MID, 37, 7, 4.6), GOLD, { line: 0, tex: () => -1 });
      add(c, oval(MID, 25, 11.6, 7.6), GOLD);
      pair(c, oval(39.5, 18.5, 4.4, 4.4), GOLD); pair(c, oval(39.5, 18.5, 2.6, 2.6), LEAF, { mode: "flat", tex: () => -1 });
      dots(c, [[39, 18], [40, 18], [39, 19], [40, 19], [55, 18], [56, 18], [55, 19], [56, 19]], INK);
      dots(c, [...Array.from({ length: 11 }, (_, i) => [42 + i, 28]), [41, 27], [53, 27], [40, 26], [54, 26]], GOLD[4]);
      gem(c, 47.5, 36, LEAF, 3, 3.4);
    },
  },

  mystic: {
    inside: GOLD, glow: ["#fff4ff", "#f0b0ff", "#9a5ce0"],
    sky: { back: "#ecd6f8", ray: "#dfc0f2", near: "#fff2ff", core: "#ffe6b8", spark: "#9a5cd0" },
    base(c) {
      add(c, front(), VIOLET, { mode: "wall", tex: (x) => ((x - 17) % 9 === 0 ? 1 : 0) });
      rim(c, GOLD);
      // Moons that wax and wane along the foot.
      add(c, rect(17, 81, 78, 89), NIGHT, { mode: "wall" });
      add(c, rect(17, 80, 78, 81), GOLD, { mode: "wall", line: 0 });
      [[27, -2.4], [35, -1.2], [60, 1.2], [68, 2.4]].forEach(([x, cut]) => add(c, both(oval(x, 85.5, 2.7, 2.7), oval(x + cut * -1.1, 85.5, 2.7 - Math.abs(cut) * 0.1, 2.7)), CREAM, { mode: "flat", line: 0 }));
      add(c, oval(MID, 85.5, 2.8, 2.8), CREAM, { line: 0 });
      // Gold filigree in the corners.
      const curl = ["ggggggg.", "g.....gg", "g.gg...g", "g.g.g.gg", "g..gggg.", "gg......", ".g......"];
      for (const mirror of [false, true]) art(c, curl, 26, 58, { g: GOLD[1] }, { line: 0, mirror });
      dots(c, [[29, 72], [29, 71], [29, 73], [28, 72], [30, 72], [66, 72], [66, 71], [66, 73], [65, 72], [67, 72]], GOLD[0]);
      pair(c, any(rect(14, 57, 22, 90), rect(12, 87, 24, 91), rect(13, 56, 23, 59)), GOLD, { mode: "wall", tex: (x, y) => (y > 62 && y < 84 && (x + y) % 6 < 2 ? 1 : 0) });
      pair(c, (x, y) => Math.abs(x - 18) / 3 + Math.abs(y - 72) / 6 <= 1, SEA);
      // The crystal ball.
      add(c, (x, y) => { const a = Math.atan2(y - 69, x - MID); return Math.hypot(x - MID, y - 69) < 12.6 + Math.cos(a * 8) * 1.9; }, GOLD);
      add(c, oval(MID, 69, 9.4, 9.4), VIOLET, { tex: (x, y) => { const swirl = Math.sin(Math.atan2(y - 69, x - MID) * 2 + Math.hypot(x - MID, y - 69) * 0.7); return swirl > 0.35 ? "#ffb0f4" : swirl > 0 ? "#c878ec" : "#7a4cc8"; } });
      add(c, (x, y) => { const [u, v] = [Math.abs(x - MID), Math.abs(y - 69)]; return u * v < 2.2 && u + v < 6.6; }, CREAM, { mode: "flat", line: 0 });
      dots(c, [[41, 64], [42, 63], [43, 62], [41, 65]], "#ffffff");
    },
    lid(c) {
      // A night-sky lid, crystals, and a crescent moon.
      const crystal = (x, tip, half, lean) => (u, v) => { const t = (43 - v) / (43 - tip); const off = Math.abs(u - x - lean * t); return v <= 43 && t <= 1 && off < half * (t > 0.7 ? (1 - t) / 0.3 : 0.75 + t * 0.35); };
      const facet = (x, tip, lean) => (u, v) => { const mid = x + lean * ((43 - v) / (43 - tip)); return u < mid - 1.5 ? -1 : u > mid + 1 ? 1 : 0; };
      for (const [x, tip, half, lean, colors] of [[25, 22, 4, -8, SEA], [70, 22, 4, 8, SEA], [33, 15, 4.6, -5, VIOLET], [62, 15, 4.6, 5, VIOLET], [38, 24, 3.6, -1, PINK], [57, 24, 3.6, 1, PINK]]) add(c, crystal(x, tip, half, lean), colors, { tex: facet(x, tip, lean) });
      const moon = both(oval(MID, 19, 11.6, 11.6), oval(52.5, 15, 9.6, 9.6));
      add(c, moon, GOLD);
      add(c, (x, y) => { const [u, v] = [Math.abs(x - 52.5), Math.abs(y - 15.5)]; return Math.sqrt(u) + Math.sqrt(v) < 2.85; }, GOLD, { mode: "flat", tex: (x, y) => (Math.abs(x - 52.5) + Math.abs(y - 15.5) < 4 ? -2 : -1) });
      add(c, dome(MID, 46, 33, 17), NIGHT, { mode: "barrel", tex: (x, y) => (noise(x, y, 21) > 0.975 ? "#ffffff" : 0) });
      const stars = [[25, 41], [32, 36], [40, 39], [47, 34], [55, 39], [63, 35], [70, 41]];
      stars.slice(1).forEach(([x, y], i) => { const [a, b] = stars[i]; for (let n = 1; n < 6; n += 1) if (n % 2) dots(c, [[Math.round(a + ((x - a) * n) / 6), Math.round(b + ((y - b) * n) / 6)]], "#a49af0"); });
      for (const [x, y] of stars) { dots(c, [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]], GOLD[1]); dots(c, [[x, y]], "#ffffff"); }
      add(c, round(12, 45, 83, 54, 2), GOLD, { mode: "wall", tex: (x, y) => (y > 47 && y < 52 ? VIOLET[(x - 14) % 8 < 1 ? 1 : x > 76 ? 4 : 3] : 0) });
      for (let x = 23; x < 74; x += 8) if (Math.abs(x - MID) > 6) dots(c, [[x, 49], [x + 1, 49], [x, 50], [x + 1, 50]], GOLD[0]);
      gem(c, 47.5, 49.5, SEA, 5, 4);
    },
  },

  haunted: {
    inside: PLUM, glow: ["#f4ffd8", "#a8f078", "#6a4cb0"],
    sky: { back: "#ffd3b0", ray: "#ffc096", near: "#fff0cc", core: "#ffdd94", spark: "#6a3f96" },
    base(c) {
      // Old planks, cobwebs, and a pumpkin that never goes out.
      add(c, front(), PLUM, { mode: "wall", tex: (x, y) => ((y - 53) % 8 === 0 ? 1.6 : (y - 53) % 8 === 1 ? -1 : Math.sin(x * 0.5 + Math.floor((y - 53) / 8) * 9) > 0.93 ? 1 : 0) });
      rim(c, PLUM);
      const web = (x, y) => {
        const [u, v] = [Math.min(x, SIZE - 1 - x) - 23, y - 57];
        const [far, angle] = [Math.hypot(u, v), Math.atan2(v, u) / (Math.PI / 2)];
        if (u < 0 || v < 0 || far > 15) return false;
        const sag = 1 - Math.sin(((angle * 3) % 1) * Math.PI) * 0.14;
        return [0, 1 / 3, 2 / 3, 1].some((at) => Math.abs(angle - at) * far * 1.57 < 0.5) || [5, 9.5, 14].some((ring) => Math.abs(far / sag - ring) < 0.55);
      };
      tint(c, web, () => "#b7a8d6");
      add(c, rect(17, 85, 78, 89), GOLD, { mode: "wall", tex: (x, y, step) => PLUM[clamp(Math.round(step) - 1, 0, 4)] });
      pair(c, any(rect(13, 57, 21, 91), rect(12, 88, 23, 91)), PLUM, { mode: "wall", tex: () => -1 });
      for (const x of [17, 78]) { add(c, any(oval(x, 65, 3.6, 3.4), rect(x - 2, 66, x + 2, 69)), CREAM); dots(c, [[x - 2, 65], [x + 1, 65], [x - 1, 65], [x + 2, 65], [x, 67]], INK); for (const y of [76, 83]) stud(c, x, y, GOLD, 1.2); }
      add(c, rod(47, 63, 49.5, 58, 2, 1.4), LEAF);
      add(c, oval(MID, 74, 15, 10.8, 2.5), ORANGE, { tex: (x, y) => { const at = Math.abs(x - MID) / Math.sqrt(1.15 - ((y - 74) / 11) ** 2); return Math.abs(at - 4) < 0.6 || Math.abs(at - 9.5) < 0.6 ? 1 : 0; } });
      const lit = (x, y) => (y > 78 ? "#ffd44f" : "#fff27a");
      pair(c, poly([[37, 74], [40, 67.5], [44.8, 74]]), GOLD, { mode: "flat", tex: lit });
      add(c, poly([[45.6, 77], [47.6, 73.6], [50, 77]]), GOLD, { mode: "flat", tex: lit });
      add(c, both((x, y) => y >= 78 && y <= 83 - (Math.abs(x - MID) / 11) ** 2 * 3 && Math.abs(x - MID) < 11, any(rect(42, 78, 43, 79), rect(52, 78, 53, 79), rect(47, 81, 48, 84))), GOLD, { mode: "flat", tex: lit });
    },
    lid(c) {
      // Bat wings, a shingled roof, candles, and a skull keeping watch.
      const wing = (x, y) => { const u = 38 - x; if (u < 0 || u > 30) return false; const top = 28 - Math.sin((u / 30) * 2.4) * 15 + (u > 22 ? (u - 22) * 0.7 : 0); return y > top && y < 38 - ((u % 10) - 5) ** 2 * -0.12 - u * 0.12 - 3; };
      pair(c, wing, CRIMSON, { tex: (x) => ((x < 48 ? 38 - x : x - 57) % 10 < 1 ? 1.5 : 0) });
      add(c, poly([[14, 46], [28, 32.5], [67.5, 32.5], [82, 46]]), PLUM, { mode: "flat", tex: (x, y) => { const row = Math.floor((y - 32) / 4); const at = (x + (row % 2) * 4) % 8; return (y - 32) % 4 === 3 || at === 0 ? 1.4 : (y - 32) % 4 === 0 ? -1 : x > 66 ? 1 : 0; } });
      add(c, round(12, 45, 83, 54, 1), PLUM, { mode: "wall", tex: (x, y) => (y > 47 && y < 52 ? 1 : -1) });
      for (let x = 17; x < 80; x += 9) { dots(c, [[x, 49], [x + 1, 49], [x, 50], [x + 1, 50]], ORANGE[1]); dots(c, [[x + 1, 50]], ORANGE[3]); }
      pair(c, rect(21, 28, 27, 39), CREAM, { mode: "wall" }); pair(c, any(rect(19, 38, 29, 41), rect(20, 28, 28, 29), rect(20, 30, 21, 33)), CREAM, { mode: "flat", tex: () => 0.6 });
      pair(c, any(oval(24, 23, 3, 3.6), poly([[21.4, 22], [24.4, 14.6], [26.8, 22]])), SLIME, { mode: "flat", tex: (x, y) => (oval(24, 24, 1.6, 2.6)(x, y) || oval(71, 24, 1.6, 2.6)(x, y) ? "#fbffe0" : 0) });
      add(c, any(oval(MID, 21.5, 13.2, 11.6, 2.4), round(40, 28, 55, 36, 2)), CREAM);
      pair(c, oval(41.7, 23, 3.9, 4.2, 2.6), PLUM, { mode: "flat", tex: () => INK, line: 0 });
      dots(c, [[41, 23], [42, 23], [41, 24], [42, 24], [53, 23], [54, 23], [53, 24], [54, 24]], SLIME[1]);
      dots(c, [[47, 27], [48, 27], [46, 28], [47, 28], [48, 28], [49, 28], ...[43, 47, 51].flatMap((x) => [[x + (x > 47 ? 1 : 0), 32], [x + (x > 47 ? 1 : 0), 33], [x + (x > 47 ? 1 : 0), 34], [x + (x > 47 ? 1 : 0), 35]])], INK);
      dots(c, [[55, 13], [54, 14], [55, 15], [54, 16]], CREAM[4]);
    },
  },

  beach: {
    inside: SAND, glow: ["#fffde8", "#fff09a", "#ffb84a"],
    sky: { back: "#fff0b0", ray: "#ffe490", near: "#fffbe0", core: "#c8f4ee", spark: "#2ea6b8" },
    base(c) {
      // A sandcastle with the tide coming in.
      add(c, front(), SAND, { mode: "wall", tex: (x, y) => { const n = noise(x, y, 8); return n > 0.93 ? 1 : n < 0.05 ? -1 : 0; } });
      rim(c, SAND);
      const windows = (x) => { add(c, any(oval(x, 64, 2.2, 2.6), rect(x - 2, 64, x + 2, 68)), SAND, { mode: "flat", tex: () => 2 }); };
      windows(30); windows(65);
      pair(c, any(rect(12, 58, 23, 90), rect(11, 54, 14, 59), rect(16, 54, 19, 59), rect(21, 54, 24, 59)), SAND, { mode: "wall", tex: (x, y) => (noise(x, y, 11) > 0.92 ? 1 : 0) });
      for (const x of [17.5, 77.5]) add(c, any(oval(x, 67, 1.6, 2), rect(x - 1.5, 67, x + 1.5, 71)), SAND, { mode: "flat", tex: () => 2 });
      // Waves along the foot.
      const sea = (x) => 80 + Math.sin(x * 0.42) * 1.8;
      add(c, (x, y) => x >= 10 && x <= 85 && y >= sea(x) && y <= 91, SEA, { mode: "flat", tex: (x, y) => { const d = y - sea(x); return d < 2 ? "#ffffff" : d < 3 ? SEA[0] : d < 4 ? -1 : Math.sin(x * 0.42 + 2) * 1.5 + 87 > y ? 0 : 1; } });
      // One big shell with a pearl.
      const shell = (x, y) => { const [u, v] = [x - MID, y - 81]; const a = Math.atan2(-v, u); return v < 1 && Math.hypot(u, v * 1.02) < 15.4 + Math.abs(Math.cos(a * 5)) * 1.4; };
      add(c, shell, CORAL, { tex: (x, y) => { const a = Math.atan2(81 - y, x - MID); return Math.abs(Math.sin(a * 5)) < 0.22 ? 1.2 : Math.hypot(x - MID, y - 81) > 13.4 ? -1 : 0; } });
      add(c, round(38, 80, 57, 84, 2), CORAL, { mode: "wall" });
      stud(c, MID, 78.5, CREAM, 3.6);
    },
    lid(c) {
      // A striped umbrella over the battlements.
      add(c, rect(46, 22, 49, 45), CREAM, { mode: "wall" });
      add(c, (x, y) => { const u = Math.abs(x - MID); return y < 32 - (((u + 4) % 13) < 6.5 ? 0 : 1) && oval(MID, 32, 34, 20, 2.1)(x, y); }, ORANGE, { mode: "ball", tex: (x, y, step) => { const spread = Math.sqrt(Math.max(0.02, 1 - ((32 - y) / 20) ** 2)); const slice = Math.floor(((x - MID) / (34 * spread) + 1) * 3.5); return slice % 2 ? CREAM[clamp(Math.round(step) - 1, 0, 3)] : 0; } });
      add(c, (x, y) => { const u = x + 0.5 - 14; return u >= 0 && u < 68 && y >= 30 && y <= 32 + Math.sin(((u % 9.7) / 9.7) * Math.PI) * 2.6; }, CORAL, { mode: "flat", tex: (x) => (x > 72 ? 1 : 0) });
      stud(c, MID, 11, GOLD, 2.4);
      add(c, any(rect(16, 41, 79, 47), ...[18, 27, 36, 54, 63, 72].map((x) => rect(x, 37, x + 5, 42))), SAND, { mode: "wall", tex: (x, y) => (noise(x, y, 14) > 0.92 ? 1 : 0) });
      add(c, round(12, 45, 83, 54, 2), SAND, { mode: "wall", tex: (x, y) => (y > 47 && y < 50 && (x - 12) % 8 < 4 ? 1 : noise(x, y, 12) > 0.93 ? 1 : 0) });
      const star = (cx, cy, r) => (x, y) => { const a = Math.atan2(y - cy, x - cx) + Math.PI / 2; return Math.hypot(x - cx, y - cy) < r * (0.62 + 0.38 * Math.cos(a * 5)); };
      add(c, star(28, 47, 7.4), CORAL); dots(c, [[28, 47], [28, 44], [30, 46], [26, 46], [27, 49], [30, 49]], CORAL[0]);
      add(c, both(oval(66, 48, 5, 4.4), rect(60, 51, 72, 56)), SEA, { tex: (x) => (x % 3 === 0 ? 1 : 0) });
    },
  },

  "deep-sea": {
    inside: GOLD, glow: ["#f0fff8", "#a0f4e8", "#3f9ac0"],
    sky: { back: "#c6ebf6", ray: "#aee0f0", near: "#f0ffff", core: "#d0fff0", spark: "#2a86b4" },
    base(c) {
      // A sunken chest: soaked planks, gold bands, coral.
      add(c, front(), TEAL, { mode: "wall", tex: (x, y) => ((y - 53) % 9 === 0 ? 1.4 : (y - 53) % 9 === 1 ? -1 : Math.sin(x * 0.4 + Math.floor((y - 53) / 9) * 5) > 0.92 ? 1 : 0) });
      rim(c, GOLD);
      add(c, rect(17, 84, 78, 89), GOLD, { mode: "wall" });
      pair(c, rect(27, 53, 32, 89), GOLD, { mode: "wall" });
      for (const x of [29.5, 65.5]) for (const y of [60, 71, 86]) stud(c, x, y, GOLD, 1.3);
      pair(c, any(rect(14, 55, 21, 60), rect(14, 83, 22, 91), rect(14, 55, 17, 91)), GOLD, { mode: "wall" });
      // The lock plate and its anchor.
      add(c, round(36, 57, 59, 82, 4), GOLD);
      add(c, round(39, 60, 56, 79, 3), LAPIS, { mode: "flat", tex: (x, y) => (y < 63 ? 1 : 0) });
      add(c, any(both(oval(MID, 63.5, 2.8, 2.8), oval(MID, 63.5, 1.1, 1.1)), rect(47, 66, 48, 76), rect(43, 67, 52, 68), both(oval(MID, 71, 7, 6.6), any(oval(MID, 69.6, 5.6, 5), rect(38, 55, 58, 71)))), CREAM, { mode: "flat" });
      // Coral climbing one side, barnacles and weed on the other.
      const branch = (list) => any(...list.map(([a, b, x, y, r]) => rod(a, b, x, y, r, r * 0.8)));
      add(c, branch([[16, 90, 17, 72, 2.4], [17, 82, 10, 74, 2], [10, 74, 10, 68, 1.8], [17, 76, 23, 70, 2], [23, 70, 23, 65, 1.7], [17, 73, 16, 63, 1.8]]), CORAL, { tex: (x, y) => ((x * 3 + y * 5) % 11 === 0 ? -1.4 : 0) });
      for (const [x, height, phase] of [[73, 26, 0], [78, 32, 2], [83, 20, 4]]) add(c, (u, v) => v <= 90 && v > 90 - height && Math.abs(u - x - Math.sin(v * 0.3 + phase) * 1.8) < 1.9 * (0.55 + (v - 90 + height) / height / 1.6), LEAF);
      for (const [x, y, r] of [[25, 87, 2.8], [31, 88, 2.2], [66, 88, 2.6]]) { add(c, oval(x, y, r, r), CREAM, { tex: () => 0.6 }); dots(c, [[Math.round(x), Math.round(y)]], INK); }
    },
    lid(c) {
      // A rounded lid with a giant clam and its pearl.
      add(c, dome(MID, 47, 33, 17, 2.8), TEAL, { mode: "barrel", tex: (x, y) => ((y - 30) % 6 === 0 ? 1.2 : 0) });
      pair(c, (x, y) => y > 32 && y < 47 && Math.abs(x - 28.5 + (y - 46) * -0.12) < 2.9, GOLD, { mode: "wall" });
      const scallop = (cy, r, flat) => (x, y) => { const [u, v] = [x - MID, (y - cy) / flat]; const a = Math.atan2(v, u); return Math.hypot(u, v) < r + Math.abs(Math.cos(a * 4.5)) * 1.8; };
      const ribs = (cy, flat) => (x, y) => { const a = Math.atan2((y - cy) / flat, x - MID); return Math.abs(Math.sin(a * 4.5)) < 0.24 ? 1.3 : 0; };
      add(c, both(scallop(26, 18.6, 0.82), rect(0, 27, 95, 60)), PINK, { tex: ribs(26, 0.82) });
      add(c, both(oval(MID, 27, 15.6, 11), rect(0, 28, 95, 60)), VIOLET, { mode: "flat", line: 0, tex: (x, y) => (y < 20 ? 0 : -1) });
      add(c, both(scallop(27, 18.6, 0.62), rect(0, -20, 95, 27)), PINK, { tex: ribs(27, 0.62) });
      stud(c, MID, 23.5, CREAM, 6.4); dots(c, [[44, 20], [45, 20], [44, 21], [45, 19]], "#ffffff"); dots(c, [[51, 27], [50, 28], [51, 26]], "#d8c4ec");
      add(c, round(12, 45, 83, 54, 2), GOLD, { mode: "wall", tex: (x, y) => { if (y < 47 || y > 52) return 0; return (y - 49.5) - Math.sin(x * 0.55) * 2 > 0 ? SEA[x > 75 ? 4 : 3] : SEA[x > 75 ? 3 : 1]; } });
      const branch = any(rod(76, 46, 78, 33, 2.2, 1.7), rod(77, 40, 84, 33, 1.8, 1.5), rod(77, 42, 71, 35, 1.8, 1.5), rod(84, 33, 84, 27, 1.6, 1.4), rod(78, 34, 76, 26, 1.7, 1.4));
      add(c, branch, CORAL, { tex: (x, y) => ((x * 3 + y * 5) % 11 === 0 ? -1.4 : 0) });
      add(c, (x, y) => { const a = Math.atan2(y - 47, x - 20) + Math.PI / 2; return Math.hypot(x - 20, y - 47) < 6.8 * (0.62 + 0.38 * Math.cos(a * 5)); }, ORANGE);
    },
  },

  breakfast: {
    inside: WAFFLE, glow: ["#fffde8", "#ffeb8a", "#ffb03c"],
    sky: { back: "#fff3c4", ray: "#ffe9a4", near: "#fffdf0", core: "#ffe08a", spark: "#e08a2c" },
    base(c) {
      // A waffle box with syrup running down it.
      add(c, round(15, 53, 80, 90, 3), WAFFLE, { mode: "wall", tex: (x, y) => { const [u, v] = [(x - 15) % 9, (y - 54) % 9]; if (u < 3 || v < 3) return (u === 0 && v >= 3) || (v === 0 && u >= 3) ? -1 : 0; return u === 3 || v === 3 ? 2 : u === 8 || v === 8 ? 0.6 : 1; } });
      rim(c, WAFFLE);
      const pour = drip([[19, 17], [28, 11], [37, 22], [57, 9], [66, 20], [76, 14]], 6);
      add(c, (x, y) => x >= 15 && x <= 80 && y >= 53 && y <= 55 + pour(x), SYRUP, { mode: "flat", tex: (x, y) => (pour.shine(x, y - 55) ? -2 : y - 55 > pour(x) - 2 || x > 77 ? 1 : 0) });
      // Sunny side up, and pleased about it.
      add(c, (x, y) => { const a = Math.atan2(y - 74, x - MID); return Math.hypot((x - MID) / 1.18, y - 74) < 12.4 + Math.sin(a * 3 + 1) * 1.5 + Math.cos(a * 5) * 0.9; }, CREAM);
      add(c, oval(MID, 73.5, 8.4, 8), GOLD, { ink: GOLD[3] });
      dots(c, [[42, 69], [43, 68], [44, 68], [42, 70]], "#ffffff");
      dots(c, [[44, 73], [44, 74], [51, 73], [51, 74], [46, 76], [47, 77], [48, 77], [49, 76]], INK);
      dots(c, [[42, 75], [43, 75], [52, 75], [53, 75]], "#ff8a5c");
      // Berries by the plate.
      for (const [x, y] of [[23, 85], [29, 87]]) { add(c, oval(x, y, 3.7, 3.7), LAPIS); dots(c, [[x, y - 1], [x - 1, y], [x + 1, y], [x, y + 1]], LAPIS[4]); }
      add(c, (x, y) => { const v = y - 80; return v >= 0 && v < 11 && Math.abs(x - 70) < 5.6 * Math.sqrt(1 - (v / 11) ** 2) + 0.4; }, RED, { tex: (x, y) => ((x * 2 + y * 3) % 7 === 0 ? "#ffe48a" : 0) });
      add(c, any(rod(70, 80, 65.5, 78.5, 1.3), rod(70, 80, 74.5, 78.5, 1.3), rod(70, 80, 70, 76, 1.1)), LEAF);
    },
    lid(c) {
      // Pancakes, more syrup, and butter.
      const cakes = [[12, 45, 83, 54], [16, 37, 79, 46], [20, 29, 75, 38]];
      for (const [l, t, r, b] of cakes) add(c, round(l, t, r, b, 4), PANCAKE, { mode: "wall", tex: (x, y) => { const v = y - t; return v < 3 ? 1 : v < 7 ? -1 : 1; } });
      add(c, oval(MID, 29.5, 27, 5.6), PANCAKE, { mode: "flat", tex: (x, y) => (oval(MID, 29, 24, 4)(x, y) ? 1 : 0) });
      const pour = drip([[27, 13], [37, 20], [55, 23], [67, 12]], 4);
      add(c, any(oval(MID, 29, 22, 3.8), (x, y) => x >= 22 && x <= 73 && y >= 29 && y <= 28 + pour(x)), SYRUP, { mode: "flat", tex: (x, y) => (oval(MID, 28.4, 20, 2.6)(x, y) || pour.shine(x, y - 28) ? (y < 28 ? -1 : y > 31 ? -2 : -0.6) : y - 28 > pour(x) - 2 ? 1 : 0) });
      add(c, poly([[37, 21], [47, 16.5], [59.5, 20], [49.5, 25]]), GOLD, { mode: "flat", tex: () => -1.4 });
      add(c, poly([[37, 21], [49.5, 25], [49.5, 30.6], [37, 26.6]]), GOLD, { mode: "flat", tex: () => -1 });
      add(c, poly([[49.5, 25], [59.5, 20], [59.5, 25.6], [49.5, 30.6]]), GOLD, { mode: "flat", tex: () => 0 });
      // A strawberry and blueberries beside the butter.
      add(c, oval(66.5, 23.5, 3.9, 3.9), LAPIS); dots(c, [[66, 22], [65, 23], [67, 23], [66, 24]], LAPIS[4]);
      add(c, (x, y) => { const v = y - 15; return v >= 0 && v < 13 && Math.abs(x - 30.5) < 6.8 * Math.sqrt(1 - (v / 13) ** 2) + 0.4; }, RED, { tex: (x, y) => ((x * 2 + y * 3) % 7 === 0 ? "#ffe48a" : 0) });
      add(c, any(rod(30.5, 15, 25, 13.5, 1.5), rod(30.5, 15, 36, 13.5, 1.5), rod(30.5, 15, 30.5, 10, 1.2)), LEAF);
    },
  },

  sweets: {
    inside: PINK, glow: ["#fffdf5", "#ffe0f0", "#ff9ec8"],
    sky: { back: "#ffe0ec", ray: "#ffcfe2", near: "#fffafc", core: "#fff0c8", spark: "#e0609c" },
    base(c) {
      // A layer cake between candy cane posts.
      add(c, front(), PINK, { mode: "wall", tex: (x, y) => (y > 70 && y < 75 ? CREAM[x > 70 ? 3 : y === 71 ? 0 : 1] : y === 75 ? 1 : 0) });
      const candy = ["#ff5c7c", "#ffe27a", "#7ce0c0", "#7cc4ff", "#ffffff"];
      [[27, 67], [31, 78], [28, 82], [35, 81], [64, 66], [66, 79], [61, 82], [68, 83], [34, 66], [60, 68]].forEach(([x, y], i) => dots(c, i % 2 ? [[x, y], [x + 1, y]] : [[x, y], [x, y + 1]], candy[i % 5]));
      rim(c, CREAM);
      const icing = drip([[25, 13], [34, 9], [61, 9], [70, 13]], 5);
      add(c, (x, y) => x >= 17 && x <= 78 && y >= 53 && y <= 54 + icing(x), CREAM, { mode: "flat", tex: (x, y) => (y - 54 > icing(x) - 2 ? 1 : -1) });
      add(c, (x, y) => x >= 14 && x <= 81 && y >= 84 && y <= 90 && oval(14 + Math.floor((x - 14) / 6.2) * 6.2 + 3.1, 87.5, 3.7, 3.8)(x, y), MINT, { mode: "flat", tex: (x, y) => (y < 86 ? -1 : y > 89 ? 1 : 0) });
      pair(c, round(13, 55, 20, 90, 2), RED, { mode: "wall", tex: (x, y, step) => ((x + y) % 10 < 5 ? CREAM[clamp(Math.round(step) - 1, 0, 4)] : 0) });
      // A wrapped heart of a sweet.
      pair(c, poly([[39, 72], [26.5, 64], [29.5, 72], [26.5, 80]]), MINT, { tex: (x, y) => ((y + 1) % 4 === 0 ? 1 : 0) });
      add(c, oval(MID, 72, 11.6, 11.6), CREAM);
      add(c, (x, y) => { const [u, v] = [(x - MID) / 6.4, (71.4 - y) / 6]; return (u * u + v * v - 0.95) ** 3 - u * u * v ** 3 * 1.4 < 0; }, RED, { tex: (x, y) => (x + y < 113 && x > 40 ? -0.6 : 0) });
      dots(c, [[42, 68], [43, 67], [42, 69], [43, 68]], "#ffffff");
    },
    lid(c) {
      // Whipped cream in a swirl, a cherry, a lollipop and wafers.
      add(c, rod(27, 42, 22, 24, 1.3), CREAM);
      add(c, oval(20.5, 21.5, 8.2, 8.2), PINK, { tex: (x, y) => { const s = Math.sin(Math.atan2(y - 21.5, x - 20.5) + Math.hypot(x - 20.5, y - 21.5) * 0.95); return s > 0.1 ? CREAM[x + y > 46 ? 2 : 0] : 0; } });
      add(c, rod(67, 42, 74, 14, 2.9), WAFFLE, { tex: (x, y) => ((x + y) % 5 === 0 || (x - y + 90) % 5 === 0 ? 1.4 : 0) });
      add(c, rod(62, 40, 64, 18, 2.4), SYRUP, { tex: (x, y) => ((y + x) % 7 < 2 ? CREAM[1] : 0) });
      for (const [cx, cy, rx, ry, way] of [[MID, 41, 29, 8, 0], [MID, 33, 21, 7.4, 1], [MID, 25.6, 13.4, 6.4, 0], [MID, 19.5, 6.6, 4.6, 1]]) add(c, oval(cx, cy, rx, ry, 2.5), way ? CREAM : PINK, { tex: (x, y) => (Math.abs(((x + (y - cy) * 1.9 + 200) % 12) - 6) < 1 ? 1 : 0) });
      [[27, 41], [36, 44], [58, 43], [68, 40], [33, 33], [44, 35], [55, 32], [62, 34], [43, 26], [53, 27], [48, 42]].forEach(([x, y], i) => dots(c, i % 2 ? [[x, y], [x + 1, y]] : [[x, y], [x, y + 1]], ["#ff5c7c", "#ffd44f", "#4fc4a4", "#5cb0f8"][i % 4]));
      add(c, rod(48, 12, 52, 5.6, 0.8), MOSS);
      add(c, oval(MID, 14, 5.2, 4.9), RED); dots(c, [[45, 11], [46, 11], [45, 12]], "#ffffff");
      const icing = drip([[18, 7], [28, 5], [39, 8], [50, 5], [60, 8], [70, 5], [79, 7]], 2);
      add(c, round(12, 44, 83, 54, 3), WAFFLE, { mode: "wall", tex: (x, y) => (noise(x, y, 17) > 0.93 ? 1 : 0) });
      add(c, (x, y) => round(12, 43, 83, 60, 3)(x, y) && y <= 45 + icing(x), CREAM, { mode: "flat", tex: (x, y) => (x > 77 || y - 45 > icing(x) - 2 ? 1 : -1) });
    },
  },
};

/** The parts the opening animation moves, on the same canvas as the color boxes. */
export function themedParts(name) {
  const box = THEMED[name];
  const openBase = blank();
  box.base(openBase);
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
  box.lid(lid);
  const lidOff = outline(turn(lid, 20, MID, 46 - TOP, 6, -14), 1);
  return { base: outline(base), openBase: outline(openBase), mouth: outline(mouth, 2), lid: outline(lid), lidOff };
}
export const themedClosed = ({ base, lid }) => under(base, lid);
export const themedOpen = ({ lidOff, mouth, openBase }) => under(under(lidOff, mouth), openBase);
