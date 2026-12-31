// Odd Jobs: everyone who eats lunch between shifts.
import { COLORS, costume, mod, oval, themed, THEMES, torso, wide } from "../costume-kit.mjs";
import { burst } from "./motion.mjs";

Object.assign(THEMES, {
  redStripe: { label: "Red Stripe", cell: (x) => (mod(x, 6) < 3 ? ["#d8412f", "#9c2a2a"] : null) },
  blueStripe: { label: "Shirt Stripe", cell: (x) => (mod(x, 3) === 0 ? ["#9cc4ec", "#7fa6d0"] : null) },
  spangled: { label: "Star-Spangled", cell: (x, y) => (mod(x + (mod(Math.floor(y / 5), 2) ? 4 : 0), 8) === 2 && mod(y, 5) === 2 ? ["#fffdf2", "#d9cdb8"] : null) },
});
const overalls = (p, cloth, shirt) => {
  p.body(shirt, 80);
  p.pair((dx, y) => y > 58 && y < 68 && Math.abs(dx - 9) < 2.6, cloth, { flat: true });
  p.add((dx, y) => y > 65 && y < 86.5 && Math.abs(dx) < (y < 74 ? 11 : 16.6) && !(Math.abs(dx) < 1 && y > 82), cloth, { cy: 70, rx: 18, ry: 26, shine: false });
  p.studs([[8, 67]], "#fff0a0", "#c17a22");
};
const bill = (p, cloth, y = 27, rx = 25) => p.add((dx, v) => oval(dx, v, 0, y, rx, 4.6, 2.4), cloth, { cy: y - 0.6, rx: rx + 1, ry: 5 });

export default [
  ...costume("uncommon", {
    hat: ["Construction Hard Hat", (p) => {
      p.dome("lemon", { rx: 29, top: 1, base: 25 });
      p.add((dx, y) => Math.abs(dx) < 4.4 && y > -1 && y < 23, "lemon", { flat: true, lines: (dx) => Math.abs(dx) < 0.6 });
      p.add((dx, y) => oval(dx, y, 0, 26, 34, 4.8, 2.4), "lemon", { cy: 25, rx: 35, ry: 5 });
    }],
    clothes: ["Construction Vest", (p) => {
      p.body("sky", 82);
      p.coat("hivis", (y) => 2.6 + Math.max(0, 70 - y) * 0.6, 83);
      p.pair((dx, y) => torso(82)(dx, y) && dx > 2.6 && Math.abs(y - 75) < 2.4, "slime", { flat: true });
      p.pair((dx, y) => torso(74)(dx, y) && y > 58 && Math.abs(dx - 11.5) < 1.9, "slime", { flat: true });
    }, { wear: { sleeves: "sky", legs: "suit", gloves: "leather" } }],
  }),
  ...costume("uncommon", {
    hat: ["Plumber’s Cap", (p) => {
      p.dome("blueberry", { rx: 29, top: 2, base: 25, lines: (dx) => Math.abs(dx) < 0.5 });
      bill(p, "blueberry");
      p.ball(0, 14.5, 6.4, 6.4, "linen", { shine: false });
      p.art(["..t..", ".ttt.", "ttttT", "twttT", ".tTT."], 40, 12, COLORS);
    }],
    clothes: ["Plumber’s Overalls", (p) => {
      overalls(p, "cocoa", "blueberry");
      p.art(["ss.ss", "ss.ss", ".sss.", "..s..", "..s..", "..S.."], 40, 69, COLORS, true);
    }, { wear: { sleeves: "blueberry", legs: "cocoa" } }],
  }),
  ...costume("uncommon", {
    hat: ["Fry Cook’s Paper Hat", (p) => {
      p.add((dx, y) => y < 28 && y > 6 + Math.abs(dx) * 0.16 && Math.abs(dx) < 27 - Math.max(0, 14 - y) * 0.3, "linen", { cy: 20, rx: 29, ry: 20 });
      p.add((dx, y) => y > 17 + Math.abs(dx) * 0.05 && y < 28 && Math.abs(dx) < 27.6, "linen", { flat: true });
      p.add((dx, y) => y > 20.5 && y < 25 && Math.abs(dx) < 26.6, "ember", { flat: true });
    }],
    clothes: ["Fry Cook’s Uniform", (p) => {
      p.body(themed("linen", "redStripe"), 84);
      p.add((dx, y) => y > 65 && y < 86 && Math.abs(dx) < (y < 74 ? 10 : 15), "linen", { cy: 72, rx: 16, ry: 22, shine: false });
      p.art([".y.y.y.", "yyyyyyy", "yyyyyyy", "rrrrrrr", "rrwwwrR", "rrrrrrR", ".rrrRR."], 40, 71, COLORS, true);
    }, { wear: { legs: "charcoal" } }],
  }),
  ...costume("uncommon", {
    hat: ["Teacher’s Book Stack", (p) => {
      // An apple on three books, balanced on the head.
      p.ball(0, 1.5, 7, 6.4, "strawberry");
      p.art(["..eE", ".eE.", "n..."], 42, -5, COLORS, true);
      [["forest", -24, 22, 7.5], ["mustard", -22, 25, 14], ["blueberry", -27, 24, 20.5]].forEach(([color, l, r, top]) => {
        p.block(l, top, r, top + 7.6, color);
        p.add((dx, y) => dx > l + 6 && dx < r + 0.5 && y > top + 1.6 && y < top + 6, "linen", { flat: true });
      });
    }],
    clothes: ["Teacher’s Cardigan", (p) => {
      p.body("linen", 82);
      p.collar("linen", 67);
      p.tie("burgundy");
      p.coat("mustard", (y) => 3 + Math.max(0, 76 - y) * 0.42, 83);
      p.dots([[4, 77], [4, 80]], COLORS.k);
      p.art(["y", "y", "o", "p"], 51, 69, { ...COLORS, p: "#442336" });
      p.block(8, 72.5, 14.5, 78, "mustard");
    }, { wear: { sleeves: "mustard", legs: "cocoa" } }],
  }),
  ...costume("uncommon", {
    hat: ["Doctor’s Head Mirror", (p) => {
      p.band("charcoal", 20, 25, 28, { flat: true });
      p.ball(0, 17, 9.6, 9.6, "chrome");
      p.ball(0, 17, 2.8, 2.8, "charcoal", { flat: true });
    }, { open: true }],
    clothes: ["Doctor’s Coat", (p) => {
      p.body("mint", 84);
      p.add((dx, y) => y > 58 && y < 68 - Math.abs(dx) * 1.3 && Math.abs(dx) < 6, "linen", { flat: true });
      p.coat("linen", (y) => 6 + Math.max(0, 68 - y) * 0.3, 86.5);
      // The stethoscope hangs from the neck.
      p.add((dx, y) => Math.abs(Math.hypot(dx, (y - 62) * 0.8) - 8.4) < 1.5 && y > 61, "soot", { flat: true });
      p.ball(4, 75, 3.4, 3.4, "chrome");
      p.dots([[-11, 70], [-10, 70], [-12, 70], [-11, 69], [-11, 71]], COLORS.r);
    }, { wear: { legs: "mint" } }],
  }),
  ...costume("uncommon", {
    hat: ["Miner’s Lamp Helmet", (p) => {
      p.dome("rust", { rx: 29, top: 3, base: 25 });
      p.add((dx, y) => oval(dx, y, 0, 26, 32, 4.4, 2.4), "rust", { cy: 25, rx: 33, ry: 5 });
      p.pair((dx, y) => dx > 6 && dx < 28 && Math.abs(y - 17) < 1.8, "leather", { flat: true });
      p.ball(0, 15, 8.4, 8.4, "iron");
      p.ball(0, 15, 5.8, 5.8, "comb");
      p.dots([[-3, 12], [-2, 12], [-3, 13]], "#ffffff");
    }],
    clothes: ["Miner’s Overalls", (p) => {
      overalls(p, "suit", "bone");
      p.block(-6, 69, 6, 77, "suit");
      p.art([".yl.", "ylly", "yyyo"], 40, 67, COLORS, true);
      p.dots([[-12, 78], [-11, 79], [10, 80], [11, 79], [-5, 82]], "#293858");
    }, { wear: { sleeves: "bone", legs: "suit", gloves: "leather" } }],
  }),
  ...costume("uncommon", {
    hat: ["Finance Bro’s Shades", (p) => {
      // Sunglasses, and a phone earpiece.
      p.add((dx, y) => Math.abs(dx) < 27 && Math.abs(y - 37) < 1.8, "coal", { flat: true });
      p.pair((dx, y) => oval(dx, y, 11, 41, 9.4, 7.6, 3) && y > 34.5, "coal", { cx: 11, cy: 40, rx: 11, ry: 9 });
      p.dots([[-15, 38], [-14, 38], [-16, 39], [-15, 39], [-17, 40], [7, 38], [8, 38], [6, 39], [7, 39], [5, 40]], "#7d8596");
      p.pair((dx, y) => dx > 25 && dx < 29.5 && y > 42 && y < 50, "linen", { flat: true });
    }, { open: true }],
    clothes: ["Finance Bro’s Fleece Vest", (p) => {
      p.body(themed("linen", "blueStripe"), 82);
      p.collar("linen", 68);
      p.coat("navy", (y) => 2 + Math.max(0, 74 - y) * 0.5, 82, {});
      p.dots(Array.from({ length: 6 }, (_, i) => [1, 75 + i]), COLORS.s);
      p.block(6, 69, 13.5, 73, "linen");
      p.dots([[7, 71], [8, 70], [9, 71], [10, 70], [11, 70]], COLORS.e);
      p.belt("leather", 80);
    }, { wear: { sleeves: "ice", legs: "khaki" } }],
  }),
  ...costume("uncommon", {
    hat: ["Fisher’s Sou’wester", (p) => {
      p.dome("lemon", { rx: 27.5, top: 2, base: 25, lines: (dx) => Math.abs(Math.abs(dx) - 9) < 0.5 });
      p.add((dx, y) => Math.abs(dx) < 35 && Math.abs(y - 24 - (dx / 35) ** 2 * 9) < 3.8, "lemon", { cy: 25, rx: 36, ry: 12 });
      p.art(["..tt..t", ".tttttt", "tktttt.", ".tttTTt", "..TT..T"], 40, 11, COLORS, true);
    }],
    clothes: ["Fisher’s Slicker", (p) => {
      p.body("lemon", 86.5, { lines: (dx) => Math.abs(dx) < 0.6 });
      p.collar("teal", 68);
      p.studs([[3.6, 70], [3.6, 76], [3.6, 82]], "#fff0a0", "#c17a22");
      p.block(6.5, 75, 14.5, 82, "lemon");
      p.art(["t.t", "ttt", ".t.", "ttt"], 51, 71, COLORS, true);
    }, { wear: { sleeves: "lemon", legs: "teal" } }],
  }),
  ...costume("rare", {
    hat: ["Firefighter’s Helmet", (p) => {
      p.dome("ember", { rx: 28.5, top: 1, base: 25, lines: (dx) => mod(Math.floor(Math.abs(dx)), 10) === 9 });
      p.add((dx, y) => Math.abs(dx) < 36 && Math.abs(y - 24.5 - (dx / 36) ** 2 * 7) < 3.6, "ember", { cy: 25, rx: 37, ry: 10 });
      p.add((dx, y) => Math.abs(dx) < 9.5 - Math.max(0, y - 14) * 0.7 && y > 1 && y < 23, "gold", { cy: 10, rx: 12, ry: 14, shine: false });
      p.art(["..r..", ".rr..", ".rorr", "roorR", "royoR", ".ryR."], 40, 6, COLORS, true);
    }],
    clothes: ["Firefighter’s Coat", (p) => {
      p.body("coal", 86.5, { lines: (dx) => Math.abs(dx) < 0.6 });
      for (const y of [71, 80]) {
        p.fill((dx, v) => Math.abs(dx) < wide(v) - 1 && Math.abs(v - y) < 2.4, "#ffe45c", "#d8b43a");
        p.fill((dx, v) => Math.abs(dx) < wide(v) - 1 && Math.abs(v - y) < 0.8, "#e8f1f4", "#a9bfca");
      }
      p.pair((dx, y) => Math.abs(dx - 3.6) < 1.8 && Math.abs(y - 75.5) < 1.8, "chrome", { flat: true });
      p.collar("ember", 67);
    }, { wear: { sleeves: "coal", legs: "coal", gloves: "ember" } }],
  }),
  ...costume("legendary", {
    hat: ["Commander in Chef’s Top Hat", (p) => {
      p.add((dx, y) => y > -5 && y < 23 && Math.abs(dx) < 22.5 - Math.max(0, y - 2) * 0.12, themed("linen", "redStripe"), { cy: 8, rx: 24, ry: 26, shine: false });
      p.add((dx, y) => y > 12.5 && y < 23 && Math.abs(dx) < 21.4, themed("navy", "spangled"), { flat: true });
      p.add((dx, y) => oval(dx, y, 0, 24.5, 33, 4.6, 2.4), "navy", { cy: 23.5, rx: 34, ry: 5 });
      p.art(["....y....", "....y....", "...yly...", "yyyylyyyy", ".yyllyyo.", "..yyyyo..", "..yyoyo..", ".yyo.oyo.", ".y.....o."], 40, 3, COLORS, true);
      burst(p, -31, 4, 0.4, "#e2472b"); burst(p, 31, 1, 0.9, "#4f8fe0"); burst(p, 33, 14, 0.15, "#ffd44f");
      p.twinkle([[0, 6], [-13, 14], [13, 14]]);
    }],
    clothes: ["Commander in Chef’s Suit", (p) => {
      p.body("linen", 82);
      p.tie("ember");
      p.coat("navy", (y) => 1 + Math.max(0, 77 - y) * 0.48, 86.5);
      p.strap(1, "gold", 3.4);
      p.pair((dx, y) => y > 58 && y < 74 && Math.abs(dx - 4.4 - (77 - y) * 0.42) < 2, "navy", { flat: true });
      p.art(["rwb", ".y.", "yly", ".y."], 50, 68, COLORS, true);
      p.art(["y.y", "yyy"], 30, 69, COLORS, true);
      p.studs([[3, 79]], "#fff0a0", "#c17a22");
      // A flag in one hand and a golden ladle in the other.
      p.pole([-26, 87], [-26, 47], "gold", 1.7);
      p.add((dx, y) => dx > -39.6 && dx < -26 && y > 49 + Math.sin(dx * 0.5) && y < 64 + Math.sin(dx * 0.5), "linen", { flat: true });
      p.fill((dx, y) => { const v = y - Math.sin(dx * 0.5); return dx > -38.4 && dx < -27.4 && v > 50.4 && v < 62.8 && Math.floor(v / 2) % 2 === 1; }, "#d8412f");
      p.fill((dx, y) => { const v = y - Math.sin(dx * 0.5); return dx > -33 && dx < -27.4 && v > 50.4 && v < 56.4; }, "#2f4474");
      p.dots([[-31, 52], [-29, 54], [-32, 55]], "#fffdf2");
      p.pole([27, 87], [31, 62], "gold", 2);
      p.add((dx, y) => y > 52 && y < 61.4 && oval(dx, y, 32, 53.4, 7, 8.4), "gold", { cx: 32, cy: 54, rx: 8, ry: 9 });
      p.fill((dx, y) => oval(dx, y, 32, 53.8, 5.4, 1.6), "#c17a22");
      p.sweep(0.3);
      p.twinkle([[33, 57], [12, 69]]);
    }, { wear: { sleeves: "navy", legs: "navy", gloves: "linen" } }],
  }),
];
