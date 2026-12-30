// Mad Scientist: the lab, its staff and its accidents.
import { COLORS, costume, eyes, INK, mod, oval, themed, THEMES, torso, wide } from "../costume-kit.mjs";

Object.assign(THEMES, {
  bubbles: { label: "Bubbles", cell(x, y) {
    for (const [cx, cy, r] of [[4, 3, 2.2], [11, 8, 1.6], [6, 12, 1.2]]) {
      const d = Math.hypot(mod(x, 14) - cx, mod(y, 15) - cy);
      if (d < r) return d < r - 1 ? ["#f4ffd8", "#c8f09a"] : ["#c0ff80", "#7fc850"];
    }
    return null;
  } },
  hazardTape: { label: "Hazard Tape", cell: (x, y) => (mod(x + y, 6) < 3 ? ["#373b49", "#262934"] : null) },
});
const BOLT = ["..yy.", ".yy..", "yyyy.", "..yy.", ".yy..", ".y..."];
const goggles = (p, y, strap = "charcoal", lens = "glow") => {
  p.band(strap, y - 2.6, y + 2.6, 28.4, { flat: true });
  p.pair((dx, v) => oval(dx, v, 10, y, 9.4, 7.6), "copper", { cx: 10, cy: y, rx: 10, ry: 8 });
  p.pair((dx, v) => oval(dx, v, 10, y, 6.6, 5), lens, { cx: 10, cy: y, rx: 8, ry: 6 });
};

export default [
  ...costume("uncommon", {
    hat: ["Lab Goggles", (p) => goggles(p, 21), { open: true }],
    clothes: ["Lab Coat", (p) => {
      p.body("sky", 82);
      p.collar("sky", 67);
      p.coat("linen", (y) => 3 + Math.max(0, 72 - y) * 0.35, 86);
      p.pair((dx, y) => y > 59 && y < 72 && dx > 3 + (72 - y) * 0.35 && dx < 11.5 - Math.max(0, y - 64) * 0.7, "linen", { flat: true });
      p.dots([[9, 72], [9, 73], [11, 72], [11, 73]], COLORS.r);
      p.dots([[12, 72], [12, 73]], COLORS.b);
      p.block(7.5, 73.5, 14.5, 79, "linen");
    }, { wear: { legs: "charcoal" } }],
  }),
  ...costume("uncommon", {
    hat: ["Night Shift Cap", (p) => {
      p.dome("teal", { rx: 28.5, top: 4, base: 25 });
      p.band("teal", 20.5, 26, 28);
      p.add((dx, y) => oval(dx, y, 0, 27.5, 25, 4.6, 2.4), "charcoal", { cy: 27, rx: 26, ry: 5 });
      p.block(-9, 9, 9, 17, "linen");
      p.art(["k.k.kk", "kkk.k.", "k.k.kk"], 40, 12, COLORS);
    }],
    clothes: ["Night Shift Coveralls", (p) => {
      p.body("teal", 86, { lines: (dx) => Math.abs(dx) < 0.6 });
      p.collar("teal", 68);
      p.belt("charcoal", 76);
      p.art(["..sss", ".s..s", ".sss.", ".s...", "s...."], 50, 75, COLORS, true);
      p.block(-14, 69, -6, 73.5, "linen");
    }, { wear: { sleeves: "teal", legs: "teal", gloves: "tangerine" } }],
  }),
  ...costume("uncommon", {
    hat: ["Hazmat Hood", (p) => {
      const window = (dx, y) => Math.abs(dx) < 21 && y > 29 && y < 51;
      p.hood("lemon", { open: window, rx: 31.5, top: 4, bottom: 64, n: 2.7 });
      p.add((dx, y) => Math.abs(dx) < 23.5 && y > 26.5 && y < 53.5 && !window(dx, y), "charcoal", { flat: true });
      p.pair((dx, y) => oval(dx, y, 8, 57.5, 5.6, 4.8), "iron", { cx: 8, cy: 57, rx: 6, ry: 5, lines: (dx, y) => Math.abs(y - 57.5) < 0.6 && Math.abs(Math.abs(dx) - 8) < 3 });
      p.art(["..k..", ".kkk.", "k.k.k", "kk.kk"], 40, 14, COLORS);
    }],
    clothes: ["Hazmat Suit", (p) => {
      p.body("lemon", 86, { lines: (dx) => Math.abs(dx) < 0.6 });
      p.add((dx, y) => y > 74 && y < 80 && Math.abs(dx) < wide(y), themed("lemon", "hazardTape"), { flat: true });
      p.block(-13.5, 65, -5, 72, "linen");
      p.art([".r.r.", "..r..", ".r.r."], 30.5, 67, COLORS);
    }, { wear: { sleeves: "lemon", legs: "lemon", gloves: "charcoal" } }],
  }),
  ...costume("uncommon", {
    hat: ["Beaker Hat", (p) => {
      // Glass with green liquid, a rim, and bubbles rising.
      p.add((dx, y) => y > 2 && y < 28 && Math.abs(dx) < 21 + Math.max(0, y - 18) * 0.5, "ice", { cy: 14, rx: 24, ry: 20 });
      p.add((dx, y) => y > 12 + Math.sin(dx * 0.35) * 1.2 && y < 27 && Math.abs(dx) < 19.4 + Math.max(0, y - 18) * 0.5, themed("slime", "bubbles"), { cy: 18, rx: 22, ry: 14, shine: false });
      p.add((dx, y) => oval(dx, y, 0, 2.5, 24.5, 3.4, 3), "ice", { flat: true });
      for (const [x, y, r] of [[-7, -2, 3], [4, -3, 2.4], [11, 0, 2]]) p.ball(x, y, r, r, "slime");
      for (const y of [8, 12, 16, 20]) p.dots([[14, y], [15, y], [16, y], [17, y]], "#ffffff");
    }],
    clothes: ["Test Tube Bandolier", (p) => {
      p.body("soot", 84);
      p.strap(1, "leather", 3);
      p.strap(-1, "leather", 3);
      [["berry", -10, 63], ["slime", -4.5, 68], ["glow", 5, 68], ["tangerine", 10.5, 63], ["plum", 0, 73]].forEach(([color, x, y]) => {
        p.add((dx, v) => Math.abs(dx - x) < 2.4 && v > y && v < y + 8.6 - (Math.abs(dx - x) > 1.4 ? 1 : 0), color, { flat: true });
        p.dots([[x - 1, y], [x, y]], COLORS.w);
      });
    }, { wear: { sleeves: "linen", legs: "charcoal", gloves: "slime" } }],
  }),
  ...costume("uncommon", {
    hat: ["Lightning Coil Hat", (p) => {
      p.dome("charcoal", { rx: 28, top: 10, base: 28 });
      p.add((dx, y) => y > 3 && y < 21 && Math.abs(dx) < 9 + (y - 3) * 0.35, "copper", { cy: 10, rx: 14, ry: 14, lines: (dx, y) => mod(Math.floor(y), 4) === 0 });
      p.ball(0, 0, 6.4, 5.6, "chrome");
      p.art(BOLT, 24, 2, COLORS, true);
      p.art(BOLT.map((row) => [...row].reverse().join("")), 56, 2, COLORS, true);
      p.band("copper", 23, 28, 28, { flat: true });
    }],
    clothes: ["Lightning Coil Vest", (p) => {
      p.body("linen", 82);
      p.coat("charcoal", (y) => 4 + Math.max(0, 68 - y) * 0.4, 84);
      p.pair((dx, y) => torso(82)(dx, y) && Math.abs(dx - 10.5) < 3.4 && y > 65, "copper", { cx: 10, cy: 70, rx: 4, ry: 12, lines: (dx, y) => mod(Math.floor(y), 4) === 0 });
      p.art(BOLT, 40, 67, COLORS, true);
      p.belt("copper", 78);
    }, { wear: { legs: "charcoal", gloves: "charcoal" } }],
  }),
  ...costume("rare", {
    hat: ["Stitched Monster Mask", (p) => {
      p.pair((dx, y) => dx > 26 && dx < 36 && Math.abs(y - 49) < (dx > 32 ? 4.6 : 2.4), "iron", { cx: 31, cy: 48, rx: 6, ry: 5 });
      const holes = eyes(7, 6.4);
      p.add((dx, y) => Math.abs(dx) < 30 - Math.max(0, y - 52) * 0.9 && y > 8 && y < 63 && !holes(dx, y), "basil", { cy: 34, rx: 32, ry: 36 });
      // Flat hair with a jagged fringe, a heavy brow and stitches.
      p.add((dx, y) => Math.abs(dx) < 31 && y > 4 && y < 20 + (mod(Math.floor(dx + 30), 10) < 5 ? 5 : 0) + (Math.abs(dx) > 26 ? 12 : 0), "coal", { cy: 12, rx: 32, ry: 14 });
      p.add((dx, y) => Math.abs(dx) < 20 && y > 29.5 && y < 35 && !holes(dx, y), "basil", { flat: true });
      for (let i = 0; i < 9; i += 1) { p.dots([[-23 + i, 50 + Math.floor(i / 3)]], INK); if (i % 3 === 1) p.dots([[-23 + i, 49 + Math.floor(i / 3)], [-23 + i, 51 + Math.floor(i / 3)], [-23 + i, 48 + Math.floor(i / 3)]], INK); }
      p.dots(Array.from({ length: 13 }, (_, i) => [i - 6, 56]), INK);
      p.dots([[-6, 55], [6, 55], [-3, 57], [0, 57], [3, 57]], INK);
    }],
    clothes: ["Stitched Monster Jacket", (p) => {
      p.body("basil", 82);
      p.add((dx, y) => torso(80)(dx, y) && y > 58 && !(Math.abs(dx) < 4 && y < 74), "linen", { flat: true });
      p.coat("soot", (y) => 5 + Math.max(0, 70 - y) * 0.4, 85);
      p.pair((dx, y) => y > 59 && y < 74 && Math.abs(dx - 9 - (66 - y) * 0.4) < 2.6, "charcoal", { flat: true });
      for (const y of [76, 79]) p.dots([[9, y], [10, y], [11, y], [10, y - 1], [10, y + 1]], COLORS.w);
      p.block(-13, 74, -7, 80, "burgundy");
      p.dots([[-14, 76], [-14, 78], [-6, 76], [-6, 78]], COLORS.w);
    }, { wear: { sleeves: "soot", legs: "soot", gloves: "basil" } }],
  }),
  ...costume("legendary", {
    hat: ["Glowing Brew Flask", (p) => {
      // A round flask of glowing brew with a steaming neck.
      for (const [x, y, r] of [[-7, -3, 3.6], [6, -4, 3], [0, -4.5, 3]]) p.ball(x, y, r, r, "glow");
      p.add((dx, y) => y > -1 && y < 12 && Math.abs(dx) < 7.5, "ice", { flat: true });
      p.add((dx, y) => oval(dx, y, 0, 20, 30.5, 15.5, 2.2) && y < 29, "ice", { cy: 18, rx: 32, ry: 18 });
      p.add((dx, y) => oval(dx, y, 0, 20, 28.4, 13.4, 2.2) && y > 14 + Math.sin(dx * 0.3) * 1.4 && y < 28, themed("slime", "bubbles"), { cy: 20, rx: 30, ry: 14, shine: false });
      p.add((dx, y) => oval(dx, y, 0, -0.5, 10.5, 2.8, 3), "gold", { flat: true });
      p.band("gold", 26, 31, 28.5);
      for (const x of [-20, -10, 0, 10, 20]) p.ball(x, 28.5, 1.9, 1.9, "glow", { flat: true });
      p.dots([[-20, 13], [-21, 14], [-22, 15], [-23, 16], [-19, 12], [-20, 14], [-21, 15]], "#ffffff");
    }],
    clothes: ["Glowing Brew Coat", (p) => {
      p.cape("violet");
      p.body(themed("slime", "bubbles"), 82);
      p.coat("coal", (y) => 5 + Math.abs(y - 74) * 0.28, 86.5);
      p.pair((dx, y) => torso(86)(dx, y) && y > 59 && Math.abs(dx - 6.6 - Math.abs(y - 74) * 0.28) < 1.7, "gold", { flat: true });
      p.collar("violet", 69);
      p.ball(0, 69, 3.4, 3.4, "gold");
      p.belt("violet", 77);
      p.pair((dx, y) => Math.abs(dx - 11) < 2.4 && y > 78 && y < 85, "glow", { flat: true });
      // A flask that will not stop bubbling, and a rack of samples.
      p.add((dx, y) => oval(dx, y, 31, 78, 8, 8) || (Math.abs(dx - 31) < 3 && y > 60 && y < 74), "ice", { cx: 31, cy: 72, rx: 9, ry: 14 });
      p.fill((dx, y) => oval(dx, y, 31, 78, 6.6, 6.6) && y > 75 + Math.sin(dx * 0.9) * 0.8, "#7fe04a", "#4fb03a");
      p.dots([[29, 79], [33, 81], [31, 77], [31, 72], [30, 68]], "#d8ff9a");
      p.block(26.6, 59, 35.4, 62.6, "coal");
      for (const [x, y, r] of [[29, 56, 2.6], [34, 53, 3], [30, 49, 2.2]]) p.ball(x, y, r, r, "slime", { flat: true });
      for (const [x, cloth] of [[-35, "candy"], [-30.4, "glow"], [-25.8, "lemon"]]) p.add((dx, y) => Math.abs(dx - x) < 2.4 && y > 68 && y < 84, cloth, { flat: true });
      p.block(-39, 74, -23, 78, "leather");
    }, { wear: { sleeves: "coal", legs: "coal", gloves: "slime" } }],
  }),
];
