// Sweet Tooth: joins the Cupcake Cap.
import { COLORS, costume, horn, INK, mod, oval, robe, themed, THEMES, torso, wide } from "../costume-kit.mjs";
import "./breakfast-club.mjs"; // registers the waffle cloth

const SPRINKLE = [["#6acaff", "#3a7ca5"], ["#ffd44f", "#e09a2c"], ["#fffdf2", "#d9cdb8"], ["#7dbe62", "#4f8a48"], ["#a866a8", "#70407a"]];
const GUMBALLS = ["ember", "lemon", "sky", "slime", "candy", "purple", "tangerine"];
Object.assign(THEMES, {
  sprinkles: { label: "Sprinkles", cell(x, y) { const [i, j] = [Math.floor(x / 5), Math.floor(y / 5)]; const n = mod(i * 7 + j * 11 + i * j * 3, 10); const [u, v] = [mod(x, 5), mod(y, 5)]; return n < 8 && (n % 2 ? u === 1 + (n % 3) && v > 0 && v < 3 : v === 1 + (n % 3) && u > 0 && u < 3) ? SPRINKLE[n % 5] : null; } },
  candyStripe: { label: "Candy Stripe", cell: (x, y) => (mod(x + y, 8) < 4 ? ["#ff5468", "#c8405a"] : null) },
  roofTile: { label: "Wafer Roof", cell(x, y) { const [u, v] = [Math.abs(mod(x + (mod(Math.floor(y / 5), 2) ? 3 : 0), 6) - 2.5), mod(y, 5)]; return Math.hypot(u, v - 1) > 3.1 ? ["#8f2440", "#6d1a34"] : v === 1 && u < 1 ? ["#ffb0b8", "#e07a88"] : null; } },
});
const drips = (base, amp) => (dx) => base + Math.sin(dx * 0.55) * amp + Math.cos(dx * 0.21) * amp * 0.5;

export default [
  ...costume("uncommon", {
    hat: ["Gumball Machine Hat", (p) => {
      const glass = (dx, y) => oval(dx, y, 0, 12, 26, 17, 2.2) && y < 23;
      p.add(glass, "ice", { cy: 11, rx: 27, ry: 20, shine: false });
      let i = 0;
      for (const [y, half, off] of [[3, 14, 0], [8, 18.5, 3.4], [13, 21.5, 0], [18, 18.5, 3.4]]) for (let x = -21 + off; x <= half; x += 6.8) if (Math.abs(x) <= half) p.ball(x, y, 3.5, 3.4, GUMBALLS[(i = (i * 3 + 1 + Math.round(y)) % 7)], { flat: true });
      p.fill((dx, y) => glass(dx, y) && !oval(dx, y, 2.4, 13, 25, 16.6, 2.2) && dx < -8 && y > -3, "#ffffff");
      p.add((dx, y) => y > -6 && y < 0 && Math.abs(dx) < 11 + y * 0.4, "ember", { flat: true });
      p.add((dx, y) => y > 21 && y < 29 && Math.abs(dx) < 25 + (y - 21) * 0.5, "ember", { cy: 23, rx: 29, ry: 7 });
      p.fill((dx, y) => Math.abs(y - 25.5) < 0.6 && Math.abs(dx) < 25, "#ffd44f", "#e09a2c");
    }],
    clothes: ["Gumball Machine Suit", (p) => {
      p.body("ember", 86.5);
      p.add((dx, y) => Math.abs(dx) < 10.5 && y > 61 && y < 73.4, "chrome", { cy: 66, rx: 12, ry: 9, shine: false });
      p.ball(0, 67.2, 4.2, 4.2, "iron"); p.pole([-2.6, 69.8], [2.6, 64.6], "chrome", 1.6);
      p.art(["www.www", "..w.w.w", ".ww.w.w", "..w.w.w", "www.www"].slice(0, 0).concat(["y.y", "yyy", "y.y"]), 31, 78, COLORS);
      p.block(-8, 75, 8, 85.4, "chrome");
      p.fill((dx, y) => Math.abs(dx) < 5.6 && y > 77 && y < 83.4, "#373b49");
      p.ball(-2.4, 81.4, 2.6, 2.4, "sky", { flat: true }); p.ball(2.6, 81, 2.6, 2.6, "candy", { flat: true });
      // A few got away.
      for (const [x, y, cloth] of [[30, 82, "lemon"], [36, 84, "slime"], [-31, 83.4, "purple"]]) p.ball(x, y, 3.2, 3.2, cloth, { flat: true });
    }, { wear: { sleeves: "ember", legs: "ember", gloves: "linen" } }],
  }),
  ...costume("uncommon", {
    hat: ["Triple Scoop Hat", (p) => {
      p.pole([19, 12], [31, -3], themed("toast", "candyStripe"), 2.8); // a wafer roll
      p.ball(-14, 16, 14.5, 13, "candy"); p.ball(14, 16, 14.5, 13, "mint");
      p.dots([[-20, 12], [-22, 17], [-15, 20], [-23, 21], [-12, 24]], COLORS.r);
      p.dots([[17, 14], [21, 18], [13, 21], [23, 13], [18, 23]], COLORS.N);
      p.add((dx, y) => oval(dx, y, 0, 9, 14.5, 12.5) || (Math.abs(dx) < 14 && y > 9 && y < drips(18, 1.8)(dx)), "cream", { cy: 7, rx: 16, ry: 14 });
      // Hot fudge, whipped cream and a cherry.
      p.add((dx, y) => (oval(dx, y, 0, 6, 12, 8) && y < 6) || (Math.abs(dx) < 11.8 && y > 5 && y < 8 + Math.max(0, Math.sin(dx * 0.8)) * 6), "cocoa", { cy: 4, rx: 13, ry: 9 });
      p.add((dx, y) => oval(dx, y, 0, 0.4, 7, 3) || oval(dx, y, 0, -2, 4, 2.6), "ermine", { flat: true });
      p.ball(0, -3.4, 3, 2.6, "ember");
      p.add((dx, y) => Math.abs(dx) < 28 && y > 22.4 && y < 29.4, themed("toast", "waffle"), { flat: true });
    }],
    clothes: ["Waffle Cone Suit", (p) => {
      p.body("linen", 80);
      p.add((dx, y) => y > 62 && y < 87 && Math.abs(dx) < 16.6 - Math.max(0, y - 68) * 0.3, themed("toast", "waffle"), { cy: 70, rx: 18, ry: 24, shine: false });
      p.add((dx, y) => y > 58 && Math.abs(dx) < 16.4 && y < drips(69, 2.4)(dx), themed("candy", "sprinkles"), { cy: 62, rx: 18, ry: 11 });
      p.add((dx, y) => y > 58 && Math.abs(dx) < 13 && y < drips(62.4, 1.6)(dx * 1.4 + 3), "cocoa", { flat: true });
      // A soft serve in hand.
      p.add((dx, y) => y > 70 && y < 86 && Math.abs(dx - 31) < (87 - y) * 0.36, themed("toast", "waffle"), { flat: true });
      for (const [y, r] of [[69, 6.8], [64.4, 5.2], [60.4, 3.4]]) p.add((dx, v) => oval(dx, v, 31, y, r, 3.2), "mint", { flat: true });
    }, { wear: { sleeves: "candy", legs: "toast" } }],
  }),
  ...costume("rare", {
    hat: ["Gingerbread House Hat", (p) => {
      const slope = (y) => (y + 6) * 1.42;
      p.add((dx, y) => dx > 15 && dx < 23 && y > -4 && y < 14, themed("linen", "candyStripe"), { flat: true });
      p.add((dx, y) => dx > 13.6 && dx < 24.4 && y > -6 && y < -1.4, "ermine", { flat: true });
      p.add((dx, y) => Math.abs(dx) < 25.5 && y > 10 && y < 29.4, "toast", { cy: 20, rx: 27, ry: 14, shine: false });
      p.add((dx, y) => y > -5.6 && y < 17 && Math.abs(dx) < slope(y), themed("strawberry", "roofTile"), { cy: 8, rx: 34, ry: 18, shine: false });
      // Piped icing on the gables, with gumdrops along it.
      p.add((dx, y) => { const d = Math.abs(dx); return y > -6 && d < slope(y) + 1.6 && d > slope(y) - 5 - Math.abs(Math.sin(y * 0.9)) * 2 && y < 17 + Math.abs(Math.sin(d * 0.6)) * 2.4; }, "ermine", { flat: true });
      p.add((dx, y) => y > 13.6 && y < 16.4 + Math.abs(Math.sin(dx * 0.5)) * 2.6 && Math.abs(dx) < 32, "ermine", { flat: true });
      for (const [x, y, cloth] of [[-24, 12.6, "basil"], [-14.5, 5.6, "ember"], [14.5, 5.6, "lemon"], [24, 12.6, "sky"]]) p.ball(x, y, 2.8, 2.8, cloth, { flat: true });
      p.art(["rr.rr", "rwrrR", "rrrrR", ".rrR.", "..R.."], 40, 6, COLORS, true);
      // Lit windows and a chocolate door.
      p.pair((dx, y) => Math.abs(dx - 15.5) < 4.8 && y > 18.6 && y < 27.6, "lemon", { flat: true, lines: (dx, y) => Math.floor(Math.abs(dx)) === 15 || Math.floor(y) === 23 });
      p.add((dx, y) => Math.abs(dx) < 5.4 && y > 18.4 && y < 29.4, "cocoa", { flat: true });
      p.dots([[2, 24]], COLORS.y);
    }],
    clothes: ["Gingerbread Baker’s Suit", (p) => {
      // A candy cane for a walking stick.
      const cane = horn([28, 60], [28, 46], [36, 52], 2.8, 2.8);
      p.add((dx, y) => cane(dx, y) || (Math.abs(dx - 28) < 2.8 && y > 57 && y < 87) || oval(dx, y, 36.4, 56, 2.8, 4), themed("linen", "candyStripe"), { flat: true });
      p.body("toast", 86.5);
      const squiggle = (at) => (dx, y) => torso(86)(dx, y) && Math.abs(dx) < wide(y) - 1.4 && Math.floor(y) === at + (mod(Math.floor(dx + 40), 4) < 2 ? 0 : 1);
      p.fill((dx, y) => [79, 82].some((at) => squiggle(at)(dx, y)), "#fffdf2", "#e8dcc4");
      p.pair((dx, y) => dx > 0 && dx < 9 && y > 58 && Math.abs(y - 63) < 1 + dx * 0.44, themed("linen", "candyStripe"), { flat: true });
      p.ball(0, 63, 2.6, 2.6, "basil", { flat: true });
      for (const [y, cloth] of [[69.4, "ember"], [75.4, "lemon"]]) p.ball(0, y, 2.9, 2.7, cloth);
      for (const [x, y] of [[-10, 71], [10, 71]]) p.art(["w.w", ".w.", "w.w"], 40 + x, y, COLORS);
    }, { wear: { sleeves: "toast", legs: "toast", gloves: "ermine" } }],
  }),
  ...costume("legendary", {
    hat: ["Candy Castle Crown", (p) => {
      // A tiered cake with ice cream cone towers, piped icing and lit candles.
      for (const side of [-1, 1]) {
        p.add((dx, y) => Math.abs(dx - side * 25) < 6 && y > 9 && y < 27, themed("linen", "candyStripe"), { flat: true });
        p.add((dx, y) => y > -5 && y < 11 && Math.abs(dx - side * 25) < (y + 5) * 0.52, themed("toast", "waffle"), { flat: true });
        p.add((dx, y) => Math.abs(dx - side * 25) < 7.6 && y > 9 && y < 11.6 + Math.abs(Math.sin(dx * 0.9)) * 2, "ermine", { flat: true });
        p.ball(side * 25, -3.6, 2.6, 2.4, side > 0 ? "sky" : "lemon", { flat: true });
        p.fill((dx, y) => Math.abs(dx - side * 25) < 1.4 && y > 15 && y < 20, INK);
      }
      p.add((dx, y) => Math.abs(dx) < 10.5 && y > 1 && y < 12, "mint", { cy: 5, rx: 12, ry: 8 });
      p.add((dx, y) => Math.abs(dx) < 17 && y > 10 && y < 22, themed("candy", "sprinkles"), { cy: 14, rx: 19, ry: 10 });
      p.band("cream", 20, 29.4, 28.5);
      for (const [y, half] of [[2.6, 9.6], [11.6, 16], [21.6, 26]]) p.add((dx, v) => Math.abs(dx) < half + 1.4 && v > y - 2 && v < y + 1.4 + Math.abs(Math.sin(dx * 0.62)) * 2.4, "ermine", { flat: true });
      for (const [x, cloth] of [[-6, "sky"], [6, "candy"]]) { p.block(x - 1.7, -2, x + 1.7, 3, cloth); p.dots([[x - 1, -4], [x, -4], [x - 1, -3], [x, -3]], COLORS.y); }
      p.ball(0, -1.8, 3.2, 3, "ember");
      for (const [x, cloth] of [[-20, "tangerine"], [-10, "sky"], [0, "ember"], [10, "sky"], [20, "tangerine"]]) p.ball(x, 26.4, 2.6, 2.5, cloth, { flat: true });
    }],
    clothes: ["Candy Castle Regalia", (p) => {
      // A swirled lollipop scepter.
      p.pole([27, 87], [32, 62], "ermine", 1.9);
      p.ball(32, 56, 7.4, 7.4, "candy", { shine: false });
      p.fill((dx, y) => { const r = Math.hypot(dx - 32, y - 56); return r < 6 && mod(Math.atan2(y - 56, dx - 32) + r * 0.75, Math.PI * 2 / 3) < 0.9; }, "#fffdf2", "#ecc8d6");
      const wave = (dx, y) => y > 61 && Math.abs(dx) < 23 + (y - 62) * 0.32 && y < 86;
      p.add(wave, "mint", { cy: 72, rx: 31, ry: 26, shine: false });
      p.add((dx, y) => wave(dx, y) && y > 81 - Math.abs(Math.sin(dx * 0.5)) * 2, themed("linen", "candyStripe"), { flat: true });
      p.robe(themed("candy", "sprinkles"));
      p.add((dx, y) => robe(dx, y) && y > 66 && Math.abs(dx) < 5.6, "cream", { flat: true });
      p.add((dx, y) => robe(dx, y) && y > 82.4 - Math.abs(Math.sin(dx * 0.6)) * 2, "ermine", { flat: true });
      p.add((dx, y) => y > 57 && y < 67 + Math.abs(Math.sin(dx * 0.5)) * 2.4 && Math.abs(dx) < 16, "ermine", { cy: 62, rx: 18, ry: 11, shine: false });
      p.belt("gold", 74);
      p.ball(0, 76, 3, 3, "sky"); p.ball(0, 71, 2.2, 2.2, "ember", { flat: true });
      p.art(["rr.rr", "rwrrR", "rrrrR", ".rrR.", "..R.."], 40, 62, COLORS, true);
      for (const [x, cloth] of [[-10, "lemon"], [10, "slime"]]) p.ball(x, 64, 2.4, 2.4, cloth, { flat: true });
    }, { wear: { sleeves: "candy", legs: "cream", gloves: "ermine" } }],
  }),
];
