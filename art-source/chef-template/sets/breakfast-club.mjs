// Breakfast Club: joins the Butter Pat Helmet and the Honey Drip pair.
import { clock, COLORS, costume, face, horn, INK, mod, oval, robe, sway, themed, THEMES, torso } from "../costume-kit.mjs";

Object.assign(THEMES, {
  waffle: { label: "Waffle", cell: (x, y) => (mod(x, 6) < 2 || mod(y, 6) < 2 ? null : ["#c17f3c", "#935a2a"]) },
  crumb: { label: "Crumb", cell: (x, y) => (mod(x * 5 + y * 7 + x * y, 19) === 0 ? ["#e0c08a", "#c9a06a"] : null) },
});
const drip = (base, amp = 3) => (dx) => base + Math.sin(dx * 0.42) * amp + Math.sin(dx * 0.19 + 1) * amp * 0.6;
const ring = (p, x, y, color, r = 4.6) => p.add((dx, v) => { const d = Math.hypot(dx - x, v - y); return d < r && d > 1.2; }, color, { flat: true });

Object.assign(THEMES, {
  feathers: { label: "Feathers", cell(x, y) { const row = Math.floor(y / 5); const [u, v] = [Math.abs(mod(x + (mod(row, 2) ? 3 : 0), 6) - 2.5), mod(y, 5)]; return Math.hypot(u, v) > 3.9 ? ["#b8641a", "#8a4418"] : u < 1 && v < 2 ? ["#ffe9a0", "#ffd070"] : null; } },
});

export default [
  ...costume("uncommon", {
    hat: ["Cereal Bowl Hat", (p) => {
      p.pole([12, 10], [31, -3], "chrome", 2.2);
      for (const [x, y, color] of [[-17, 5, "tangerine"], [-9, 2, "lemon"], [0, 4, "berry"], [9, 1, "slime"], [17, 5, "lemon"], [-4, -1, "tangerine"], [5, -2, "sky"]]) ring(p, x, y, color);
      p.add((dx, y) => oval(dx, y, 0, 8, 27, 4.6), "ermine", { flat: true });
      for (const [x, y, color] of [[-13, 7, "berry"], [12, 7, "tangerine"], [-1, 8, "lemon"]]) ring(p, x, y, color, 4.2);
      p.add((dx, y) => y > 8.5 && y < 29 && Math.abs(dx) < 29 * Math.sqrt(Math.max(0, 1 - ((y - 8) / 27) ** 2)), "sky", { cy: 14, rx: 31, ry: 18 });
      p.add((dx, y) => y > 7 && Math.abs(dx + 16) < 9 && y < 12 + Math.abs(Math.cos((dx + 16) * 0.5)) * 4 && y > 8, "ermine", { flat: true });
      for (const [x, y] of [[-1, 18], [10, 18], [20, 15], [-11, 21]]) p.art([".y.", "yyy", ".y."], 40 + x, y, COLORS);
    }],
    clothes: ["Cereal Box Apron", (p) => {
      p.body("linen", 80);
      p.add((dx, y) => Math.abs(dx) < 15 && y > 58 && y < 86, "ember", { cy: 68, rx: 16, ry: 28, shine: false });
      // A sunrise, a bowl, and the prize inside.
      p.fill((dx, y) => Math.abs(dx) < 13.6 && y > 60 && y < 79 && mod(Math.floor((Math.atan2(y - 78, dx) / Math.PI) * 14 + 40), 2) === 0, "#ff9a4a", "#e2712c");
      p.add((dx, y) => (dx / 11) ** 2 + ((y - 66.5) / 4) ** 2 < 1, "lemon", { flat: true });
      p.art(["k.k.k.k.k...k", ".k..k.k.kk.kk", ".k..kkk.k.k.k"], 40, 65, COLORS);
      p.add((dx, y) => (dx / 9) ** 2 + ((y - 76) / 7) ** 2 < 1 && y > 75.4, "sky", { flat: true });
      for (const [x, color] of [[-5, "berry"], [0, "slime"], [5, "lemon"]]) p.ball(x, 74.6, 2.6, 2.4, color, { flat: true });
    }, { wear: { legs: "charcoal" } }],
  }),
  ...costume("uncommon", {
    hat: ["Hatching Chick Hat", (p) => {
      const edge = (dx) => 17 + (Math.abs(mod(dx + 40, 9) - 4.5) - 2.2) * 1.9;
      // The chick, with the top of the shell still on its head.
      p.ball(0, 12, 17, 13, "lemon");
      p.pair((dx, y) => oval(dx, y, 7.4, 9.6, 2.4, 3), "coal", { flat: true });
      p.dots([[-8, 8], [6, 8]], "#ffffff");
      p.add((dx, y) => Math.abs(dx) < 4 - Math.abs(y - 13) * 0.9 + 0.6 && Math.abs(y - 13) < 3, "tangerine", { flat: true });
      p.dots([[-12, 13], [-11, 13], [10, 13], [11, 13]], COLORS.p);
      p.add((dx, y) => oval(dx, y, 1, 4, 13.5, 10.6) && y < 2 + (Math.abs(mod(dx + 40, 6) - 3) - 1.5) * 1.3, "ermine", { cx: 1, cy: 0, rx: 14, ry: 8, shine: false });
      p.add((dx, y) => oval(dx, y, 0, 17, 29.5, 15, 2.6) && y > edge(dx) && y < 29.5, "ermine", { cy: 20, rx: 31, ry: 14, shine: false });
      p.fill((dx, y) => [[-19, 22], [-18, 23], [-18, 24], [-17, 25], [16, 21], [17, 22], [16, 23], [17, 24], [18, 24]].some(([a, b]) => Math.floor(dx) === a && Math.floor(y) === b), "#b8a88e");
      p.pair((dx, y) => oval(dx, y, 17, 17, 5.4, 3.4) && y < 20, "lemon", { flat: true });
    }],
    clothes: ["Sizzling Skillet Suit", (p) => {
      p.pole([14, 74], [35, 66], "coal", 3.2);
      p.dots([[34, 65], [33, 66]], "#8c97a6");
      p.body("ember", 86.5);
      p.add((dx, y) => oval(dx, y, 0, 72, 16.6, 13.8), "coal", { cy: 70, rx: 18, ry: 15 });
      p.add((dx, y) => oval(dx, y, 0, 72, 14, 11.4), "charcoal", { flat: true });
      // Bacon on one side, an egg on the other.
      for (const x of [-9.4, -4]) {
        p.add((dx, y) => Math.abs(dx - x - Math.sin(y * 0.8) * 1.1) < 2.6 && y > 64 && y < 80.6, "velvet", { flat: true });
        p.fill((dx, y) => Math.abs(dx - x - Math.sin(y * 0.8) * 1.1) < 0.7 && y > 65 && y < 79.6, "#ffc8b8");
      }
      p.add((dx, y) => { const a = Math.atan2(y - 72, dx - 5.4); return Math.hypot(dx - 5.4, y - 72) < 7.2 + Math.sin(a * 3 + 1) * 1.1; }, "ermine", { flat: true });
      p.ball(5.6, 71.6, 3.8, 3.6, "gold");
      p.dots([[-1, 63], [12, 63], [1, 82], [-12, 79]], "#ffd44f");
    }, { wear: { sleeves: "ember", legs: "ember", gloves: "linen" } }],
  }),
  ...costume("uncommon", {
    hat: ["Avocado Hood", (p) => {
      const pear = (dx, y, inset) => oval(dx, y, 0, 39, 31.5 - inset, 27 - inset * 0.9, 2.3) || oval(dx, y, 0, 20, 20 - inset, 23 - inset, 2);
      const open = face(0);
      p.add((dx, y) => pear(dx, y, 0) && y < 64 && !open(dx, y), "forest", { cy: 34, rx: 33, ry: 36 });
      p.fill((dx, y) => pear(dx, y, 3) && y < 62 && !face(1)(dx, y), "#8fc95a", "#6fa844");
      p.fill((dx, y) => pear(dx, y, 5) && y < 61 && !face(1)(dx, y), "#ffe9a0", "#e8cc7c");
      p.block(-1.8, -6, 1.8, 0, "cocoa");
      p.add((dx, y) => dx > 1 && dx < 13 && Math.abs(y + 2 - (dx - 7) * 0.1) < 3.4 - Math.abs(dx - 7) * 0.45, "basil", { flat: true });
      p.dots([[-12, 12], [-10, 9], [-26, 32], [-27, 36]], "#74ad62");
    }],
    clothes: ["Avocado Toast Suit", (p) => {
      p.body("forest", 86.5);
      p.add((dx, y) => (Math.abs(dx) < 14.4 && y > 64 && y < 85.4) || oval(Math.abs(dx), y, 7.6, 65, 8.4, 6.6), "toast", { cy: 70, rx: 17, ry: 20, shine: false });
      p.fill((dx, y) => (Math.abs(dx) < 11.8 && y > 64 && y < 83), "#fff0c4", "#e8d3a0");
      // Fanned slices, half a tomato and chili flakes.
      for (const x of [-7, -1.4, 4.2]) {
        p.add((dx, y) => { const u = dx - x - (y - 74) * -0.3; return Math.abs(u) < 3.6 * Math.sqrt(Math.max(0, 1 - ((y - 73.6) / 7.6) ** 2)); }, "forest", { flat: true });
        p.fill((dx, y) => { const u = dx - x - (y - 74) * -0.3; return Math.abs(u) < 2 * Math.sqrt(Math.max(0, 1 - ((y - 73.6) / 6) ** 2)); }, "#d8e87a", "#b4cc5c");
      }
      p.ball(8.6, 79, 3.4, 3.2, "ember");
      p.dots([[-9, 67], [-3, 65], [8, 67], [10, 73], [-10, 80], [1, 82], [-5, 82]], COLORS.r);
    }, { wear: { sleeves: "forest", legs: "forest", gloves: "slime" } }],
  }),
  ...costume("rare", {
    hat: ["Pancake Stack Hat", (p) => {
      p.pole([19, 8], [30, -4], "chrome", 2.1); // a fork stuck in the side
      for (const [y, rx] of [[25, 31], [19.4, 29.6], [13.8, 30.6], [8.4, 29]]) p.add((dx, v) => oval(dx, v, 0, y, rx, 5, 3), "toast", { cy: y - 1, rx: rx + 1, ry: 6, shine: false });
      for (const [y, rx] of [[25, 27], [19.4, 26], [13.8, 27]]) p.fill((dx, v) => Math.abs(v - y - 1) < 0.6 && Math.abs(dx) < rx, "#f8d392", "#e0b070");
      const pour = (dx) => 11 + Math.max(0, Math.sin(dx * 0.36 + 0.6)) * 9 + Math.max(0, Math.sin(dx * 0.21 + 2)) * 5;
      p.add((dx, y) => oval(dx, y, 0, 6.4, 25, 4.6, 2.4) || (Math.abs(dx) < 25 && y > 6 && y < pour(dx)), "gold", { cy: 9, rx: 27, ry: 11 });
      p.add((dx, y) => Math.abs(dx) < 7.6 && y > -3 && y < 6.6, "butter", { cy: 1, rx: 9, ry: 6 });
      p.ball(-14, 2.4, 3.6, 3.4, "blueberry"); p.ball(-19.6, 5, 3, 2.8, "blueberry");
      p.add((dx, y) => Math.abs(dx - 13) < 5 - Math.max(0, y - 1) * 0.7 && y > -3 && y < 7, "ember", { flat: true });
      p.dots([[11, 0], [14, 0], [13, 2]], COLORS.y); p.dots([[11, -4], [12, -3], [13, -3], [14, -4]], COLORS.e);
    }],
    clothes: ["Syrup Stack Suit", (p) => {
      // A fork in one hand, a syrup jug in the other.
      p.pole([-27, 87], [-32, 62], "chrome", 2);
      for (const x of [-37, -32.4, -27.8]) p.pole([x, 58], [x, 50], "chrome", 1.7);
      p.block(-39, 56, -26, 61.4, "chrome");
      p.add((dx, y) => { const r = Math.hypot(dx - 36, y - 71); return r < 4 && r > 1.4; }, "gold", { flat: true });
      p.add((dx, y) => oval(dx, y, 30, 78, 7.6, 8) || (Math.abs(dx - 30) < 3.4 && y > 64 && y < 72), "ember", { cx: 30, cy: 75, rx: 9, ry: 11 });
      p.block(26.4, 62, 33.6, 66, "bone"); p.block(25, 75, 35, 82, "cream");
      p.art(["g.g", "ggg", ".g."], 70, 77, { g: "#a4643a" });
      p.body(themed("toast", "waffle"), 86.5);
      p.add((dx, y) => torso(86)(dx, y) && y < drip(74, 4)(dx), "gold", { cy: 64, rx: 18, ry: 14 });
      p.block(-5, 66, 5, 73.6, "butter");
      p.ball(-10, 67, 2.8, 2.8, "blueberry"); p.ball(10, 69, 2.8, 2.8, "ember");
    }, { wear: { sleeves: "toast", legs: "cocoa", gloves: "linen" } }],
  }),
  ...costume("rare", {
    clothes: ["Buttered Toaster Suit", (p) => {
      // Goes with the Butter Pat Stockpot Helmet.
      p.pole([-26, 87], [-31, 70], "leather", 2.1); p.add((dx, y) => y > 50 && y < 71 && dx > -36 && dx < -28 + (y > 56 ? 0 : (y - 56) * 0.6), "chrome", { cx: -32, cy: 58, rx: 5, ry: 10 });
      p.add((dx, y) => dx > -37 && dx < -27 && y > 52 && y < 57, "butter", { flat: true });
      p.body("linen", 80);
      p.pair((dx, y) => (dx > 1.6 && dx < 13.6 && y > 58 && y < 68) || oval(dx, y, 7.6, 60, 7, 4), "toast", { cx: 7, cy: 62, rx: 8, ry: 8, shine: false });
      p.add((dx, y) => oval(dx, y, 0, 76, 18.4, 11.4, 4) && y > 65, "chrome", { cy: 73, rx: 19, ry: 13 });
      p.fill((dx, y) => oval(dx, y, 0, 76, 15.6, 9, 4) && Math.abs(dx + 5 + (y - 74) * 0.5) < 2, "#ffffff"); 
      p.block(-14, 64, 14, 68, "coal");
      p.add((dx, y) => Math.abs(dx) < 9 && y > 64.4 && y < 69 + Math.max(0, Math.sin(dx * 0.7 + 1)) * 5, "butter", { flat: true });
      p.block(14, 70, 21, 74.4, "ember"); p.ball(-9, 79, 3.4, 3.4, "coal"); p.dots([[-9, 77], [-9, 78]], "#fffdf2");
      p.art(["r..r", "rrrr", ".rr."], 46, 78, COLORS);
      p.pair((dx, y) => dx > 9 && dx < 15 && y > 84.4, "coal", { flat: true });
    }, { wear: { sleeves: "linen", legs: "coal", gloves: "ember" } }],
  }),
  ...costume("legendary", {
    hat: ["Golden Rooster Crest", (p) => {
      // Sunrise behind a crowing rooster. The rays take turns.
      for (let i = 0; i < 9; i += 1) {
        const a = Math.PI * (1.02 + (i / 8) * 0.96); const [ux, uy] = [Math.cos(a), Math.sin(a)]; const reach = 39 + (i % 2 ? 1 : -1) * sway(1) * 2.4;
        p.add((dx, y) => { const along = dx * ux + (y - 34) * uy; return along > 24 && along < reach && Math.abs(dx * -uy + (y - 34) * ux) < 1.6 + (along - 24) * 0.2; }, i % 2 ? "tangerine" : "lemon", { flat: true });
      }
      p.hood(themed("gold", "feathers"), { rx: 29.5, top: 9, bottom: 63 });
      for (const [x, y, rx, ry] of [[-11, 6, 4.6, 6], [-4.6, 1.4, 4.8, 7], [3, -0.4, 5, 7.4], [10.4, 3.4, 4.6, 6.6]]) p.add((dx, v) => oval(dx, v, x, y, rx, ry), "ember", { cx: x, cy: y - 1, rx: rx + 1, ry: ry + 1 });
      p.add((dx, y) => Math.abs(dx) < 14 && y > 6 && y < 12, "ember", { flat: true });
      p.pair((dx, y) => oval(dx, y, 12, 17, 4.4, 4.6), "ermine", { flat: true }); p.fill((dx, y) => oval(Math.abs(dx), y, 11.4, 17.4, 2.2, 2.6), INK); p.dots([[-12, 15], [10, 15]], "#ffffff");
      p.add((dx, y) => y > 15 && y < 25 && Math.abs(dx) < 6 - Math.abs(y - 18) * 0.7, "tangerine", { cy: 17, rx: 7, ry: 6, lines: (dx, y) => Math.floor(y) === 19 });
      p.pair((dx, y) => oval(dx, y, 3, 26, 2.8, 4), "ember", { flat: true });
      p.pair((dx, y) => { const wave = Math.sin(y * 0.9) * 1.6; return dx > 25 + wave && dx < 32 + wave && y > 44 && y < 66; }, "tangerine", { cx: 28, cy: 50, rx: 5, ry: 14, shine: false });
      p.sweep(0.4);
    }],
    clothes: ["Sunrise Rooster Coat", (p) => {
      // A fan of tail feathers, and an alarm clock that is no longer needed.
      const tail = [["teal", [12, 80], [40, 80], [34, 50], 5], ["ember", [12, 82], [44, 88], [38, 62], 4.6], ["gold", [12, 84], [40, 96], [39, 74], 4.2]];
      for (const [cloth, a, b, c, r] of tail) p.add(horn(a, b, [c[0] + sway(1, 0.1) * 0.8, c[1]], r, 2), cloth, { cx: 28, cy: 70, rx: 14, ry: 18, shine: false });
      const shake = clock.frame % 8 < 4 ? (clock.frame % 2 ? 0.8 : -0.8) : 0;
      p.pair((dx, y) => false, "gold");
      for (const d of [-5, 5]) p.ball(-31 + d + shake, 68, 3.8, 3.2, "gold");
      p.ball(-31 + shake, 77, 8, 8, "ember"); p.ball(-31 + shake, 77, 5.6, 5.6, "ermine", { flat: true });
      p.dots([[-31 + shake, 77], [-31 + shake, 76], [-31 + shake, 75], [-31 + shake, 74], [-30 + shake, 77], [-29 + shake, 78]], INK);
      p.robe(themed("gold", "feathers"));
      p.pair((dx, y) => robe(dx, y) && dx > 7 + Math.max(0, y - 70) * 0.22, themed("ember", "feathers"), { cx: 12, cy: 70, rx: 10, ry: 26, shine: false });
      p.pair((dx, y) => robe(dx, y) && dx > 11 + Math.max(0, y - 74) * 0.2 && y > 70, themed("teal", "feathers"), { flat: true });
      p.add((dx, y) => y > 57 && y < 68 + (mod(Math.floor(dx + 40), 6) < 3 ? 2 : 0) - Math.abs(dx) * 0.2 && Math.abs(dx) < 16, "ermine", { cy: 62, rx: 18, ry: 11, shine: false });
      p.add((dx, y) => oval(dx, y, 0, 77, 7, 7) && y < 77, "tangerine", { flat: true });
      p.fill((dx, y) => { const a = Math.atan2(y - 77, dx); const r = Math.hypot(dx, y - 77); return y < 76 && r > 8 && r < 11 + sway(2) && mod(Math.floor((a / Math.PI) * 9 + 20), 2) === 0; }, "#fffdf2");
      p.belt("ember", 77);
      if (shake) p.fx.dots([[-41 + 1, 66], [-40, 65], [-22, 66], [-21, 65], [-31, 62], [-31, 61]], "#ffd44f");
    }, { wear: { sleeves: "gold", legs: "tangerine", gloves: "tangerine" } }],
  }),
];
