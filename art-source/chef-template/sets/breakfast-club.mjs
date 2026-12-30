// Breakfast Club: joins the Butter Pat Helmet and the Honey Drip pair.
import { COLORS, INK, THEMES, costume, face, mod, oval, themed, torso, wide } from "../costume-kit.mjs";

Object.assign(THEMES, {
  waffle: { label: "Waffle", cell: (x, y) => (mod(x, 6) < 2 || mod(y, 6) < 2 ? null : ["#c17f3c", "#935a2a"]) },
  diner: { label: "Diner Check", cell: (x, y) => (mod(Math.floor(x / 3) + Math.floor(y / 3), 2) ? ["#d8412f", "#9c2a2a"] : null) },
});
const drip = (base, amp = 3) => (dx) => base + Math.sin(dx * 0.42) * amp + Math.sin(dx * 0.19 + 1) * amp * 0.6;

export default [
  ...costume("common", {
    hat: ["Cereal Bowl Hat", (p) => {
      for (const [x, y, color] of [[-17, 5, "tangerine"], [-9, 2, "lemon"], [0, 4, "berry"], [9, 1, "tangerine"], [17, 5, "lemon"], [-4, -1, "tangerine"], [5, -2, "lemon"]]) p.add((dx, v) => { const r = Math.hypot(dx - x, v - y); return r < 4.6 && r > 1.2; }, color, { flat: true });
      p.add((dx, y) => oval(dx, y, 0, 8, 27, 4.6), "linen", { flat: true });
      for (const [x, y, color] of [[-13, 7, "berry"], [12, 7, "tangerine"], [-1, 8, "lemon"]]) p.add((dx, v) => { const r = Math.hypot(dx - x, (v - y) * 1.3); return r < 4.4 && r > 1.2; }, color, { flat: true });
      p.add((dx, y) => y > 8.5 && y < 29 && Math.abs(dx) < 29 * Math.sqrt(Math.max(0, 1 - ((y - 8) / 27) ** 2)), "sky", { cy: 14, rx: 31, ry: 18 });
      p.fill((dx, y) => Math.abs(y - 16) < 1.2 && Math.abs(dx) < 26, "#ffffff", "#d5e3e8");
    }],
    clothes: ["Cereal Box Apron", (p) => {
      p.body("linen", 80);
      p.add((dx, y) => Math.abs(dx) < 14.6 && y > 58 && y < 85, "tangerine", { cy: 68, rx: 16, ry: 28, shine: false });
      p.fill((dx, y) => (dx / 10.5) ** 2 + ((y - 67) / 4) ** 2 < 1, "#ffd44f", "#e09a2c");
      p.dots([-7, -6, -4, -3, -1, 0, 2, 3, 5, 6].map((x) => [x, 66]).concat([-7, -4, -1, 2, 5].map((x) => [x, 67]), [-7, -6, -3, -1, 0, 3, 5, 6].map((x) => [x, 68])), INK);
      p.add((dx, y) => (dx / 8.4) ** 2 + ((y - 76) / 6) ** 2 < 1 && y > 75, "sky", { flat: true });
      p.dots([[-4, 74], [-1, 73], [2, 74], [4, 73]], COLORS.y);
    }, { wear: { legs: "charcoal" } }],
  }),
  ...costume("common", {
    hat: ["Toast Hat", (p) => {
      p.add((dx, y) => (oval(Math.abs(dx), y, 11, 7, 14, 9, 2.4) || (Math.abs(dx) < 21.5 && y > 6 && y < 28)), "toast", { cy: 14, rx: 27, ry: 18, shine: false });
      p.add((dx, y) => (oval(Math.abs(dx), y, 11, 7.6, 11, 6.2, 2.4) || (Math.abs(dx) < 18.5 && y > 7 && y < 25)), "cream", { flat: true });
      p.add((dx, y) => { const d = Math.abs(dx); return d < 14 && y > 6 + Math.sin(dx * 0.6) && y < 17 + Math.sin(dx * 0.8) * 2; }, "strawberry", { cy: 9, rx: 15, ry: 9 });
    }],
    clothes: ["Jam Jar Apron", (p) => {
      p.body("linen", 80);
      p.trousers("charcoal", 79);
      p.add((dx, y) => Math.abs(dx) < 14.5 - Math.max(0, y - 82) * 0.8 && y > 65 && y < 85.5, "strawberry", { cy: 72, rx: 16, ry: 16 });
      p.add((dx, y) => Math.abs(dx) < 13 && y > 58 && y < 67, themed("linen", "diner"), { flat: true });
      p.block(-9, 71, 9, 80, "cream");
      p.art([".E.E.", "rrErr", "rwrrR", ".rrR.", "..R.."], 40, 73, COLORS);
    }, { wear: { legs: "charcoal" } }],
  }),
  ...costume("uncommon", {
    hat: ["Cracked Egg Hat", (p) => {
      const crack = (dx) => 23 + (Math.abs(mod(dx + 40, 9) - 4.5) - 2.2) * 1.9;
      p.add((dx, y) => oval(dx, y, 0, 27, 29.5, 29, 2.1) && y < crack(dx), "ermine", { cy: 20, rx: 31, ry: 28 });
      p.fill((dx, y) => [[-14, 9], [-13, 10], [-13, 11], [-12, 12], [-13, 13], [-12, 14], [-11, 13]].some(([a, b]) => Math.floor(dx) === a && Math.floor(y) === b), "#d9cdb8");
    }],
    clothes: ["Fried Egg Suit", (p) => {
      p.body("charcoal", 86.5);
      p.add((dx, y) => { const a = Math.atan2(y - 72, dx); return Math.hypot(dx, (y - 72) * 1.05) < 13.6 + Math.sin(a * 3 + 1) * 1.8 + Math.sin(a * 5) * 0.9; }, "ermine", { cy: 70, rx: 18, ry: 16, shine: false });
      p.ball(1, 71, 6.4, 6, "lemon");
    }, { wear: { sleeves: "charcoal", legs: "charcoal" } }],
  }),
  ...costume("uncommon", {
    hat: ["Avocado Hood", (p) => {
      const open = face(0);
      p.add((dx, y) => (oval(dx, y, 0, 39, 31.5, 27, 2.3) || oval(dx, y, 0, 20, 20, 23, 2)) && y < 64 && !open(dx, y), "forest", { cy: 34, rx: 33, ry: 36 });
      p.add((dx, y) => (oval(dx, y, 0, 40.5, 28, 24, 2.3) || oval(dx, y, 0, 21, 16, 19.5, 2)) && y < 63 && !open(dx, y), "slime", { cy: 34, rx: 30, ry: 32, shine: false });
      p.add((dx, y) => (oval(dx, y, 0, 41.5, 26, 22, 2.3) || oval(dx, y, 0, 22, 12.6, 16, 2)) && y < 62 && !open(dx, y), "butter", { flat: true });
      p.block(-1.8, -5, 1.8, 0, "cocoa");
    }],
    clothes: ["Avocado Suit", (p) => {
      p.body("forest", 86.5);
      p.add((dx, y) => oval(dx, y, 0, 70, 13.5, 13.5, 2.3) && y > 58, "butter", { cy: 68, rx: 15, ry: 15, shine: false });
      p.ball(0, 72, 7, 7, "cocoa");
    }, { wear: { sleeves: "forest", legs: "forest", gloves: "slime" } }],
  }),
  ...costume("uncommon", {
    hat: ["Moka Pot Hat", (p) => {
      p.add((dx, y) => { const r = Math.hypot(dx - 25, (y - 11) * 0.9); return r < 9.5 && r > 5 && dx > 19; }, "coal", { flat: true });
      p.add((dx, y) => { const t = (-16 - dx) / 12; return t > 0 && t < 1 && Math.abs(y - 9 + t * 5) < 3.4 * (1 - t * 0.6); }, "chrome", { flat: true });
      p.add((dx, y) => y > 1 && y < 19 && Math.abs(dx) < 17.5 + Math.abs(y - 18) * 0.34, "chrome", { cy: 9, rx: 24, ry: 14, lines: (dx, y) => Math.abs(Math.abs(dx) - 7 - Math.abs(y - 18) * 0.14) < 0.5 });
      p.add((dx, y) => y > -2 && y < 3 && Math.abs(dx) < 14 + y * 2.4, "chrome", { flat: true });
      p.ball(0, -2.4, 3, 2.8, "coal");
      p.add((dx, y) => y > 17 && y < 29 && Math.abs(dx) < 19 + (y - 17) * 0.62, "chrome", { cy: 22, rx: 28, ry: 10, lines: (dx, y) => Math.abs(Math.abs(dx) - 8 - (y - 17) * 0.3) < 0.5 });
    }],
    clothes: ["Barista Apron", (p) => {
      p.body("bone", 84);
      p.add((dx, y) => y > 62 && y < 86 && Math.abs(dx) < (y < 71 ? 10 : 15.6), "cocoa", { cy: 70, rx: 17, ry: 24, shine: false });
      p.pair((dx, y) => Math.abs(dx - 8.6) < 1.8 && y > 57 && y < 65, "leather", { flat: true });
      p.art(["..s.s...", "...s.s..", "wwwwww..", "wwwwwwww", "wwwwww.w", "wwwwwwww", ".wwww..."], 40, 70, COLORS, true);
    }, { wear: { sleeves: "bone", legs: "charcoal" } }],
  }),
  ...costume("rare", {
    hat: ["Pancake Stack Hat", (p) => {
      for (const [y, rx] of [[24, 31], [17.5, 30], [11, 30.5]]) p.add((dx, v) => oval(dx, v, 0, y, rx, 5.4, 3), "toast", { cy: y - 1, rx: rx + 1, ry: 6, shine: false });
      p.add((dx, y) => oval(dx, y, 0, 9, 25, 5, 2.4) || (Math.abs(dx) < 25 && y > 8 && y < drip(15, 4)(dx)), "gold", { cy: 9, rx: 27, ry: 9 });
      p.add((dx, y) => Math.abs(dx) < 7.4 && y > -1 && y < 9, "butter", { cy: 3, rx: 9, ry: 6 });
      for (const [x, y] of [[-14, 5], [14, 5]]) p.ball(x, y, 3.6, 3.6, "blueberry");
    }],
    clothes: ["Syrup Stack Apron", (p) => {
      p.body(themed("toast", "waffle"), 85);
      p.add((dx, y) => torso(85)(dx, y) && y < drip(74, 3.4)(dx), "gold", { cy: 64, rx: 18, ry: 14 });
      p.block(-5, 67, 5, 74, "butter");
    }, { wear: { sleeves: "linen", legs: "cocoa" } }],
  }),
];
