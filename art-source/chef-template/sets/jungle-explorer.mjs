// Jungle Explorer: the expedition, the locals and what they found in the temple.
import { COLORS, costume, eyes, face, horn, INK, mod, oval, themed, THEMES, torso } from "../costume-kit.mjs";
import { motes } from "./motion.mjs";

Object.assign(THEMES, {
  tigerStripe: { label: "Tiger Stripe", cell(x, y) { const d = Math.abs(x + 0.5 - 40); return mod(y + d * 0.35 + 1.5 * Math.sin(d * 0.5), 9) < 2.4 && d > 7 ? [INK, INK] : null; } },
  furSpots: { label: "Fur Spots", cell(x, y) { const [u, v] = [mod(x + (mod(Math.floor(y / 7), 2) ? 5 : 0), 10), mod(y, 7)]; return u > 1 && u < 5 && v > 1 && v < 5 && !(u === 4 && v === 2) ? ["#6d4027", "#4c2b1b"] : null; } },
  frogSpots: { label: "Frog Spots", cell(x, y) { const [u, v] = [mod(x + (mod(Math.floor(y / 9), 2) ? 6 : 0), 12) - 5, mod(y, 9) - 4]; return u * u + v * v < 7 ? ["#262431", "#17151f"] : null; } },
  leaves: { label: "Leaves", cell: (x, y) => { const [u, v] = [Math.abs(mod(x + (mod(Math.floor(y / 6), 2) ? 4 : 0), 8) - 3.5), mod(y, 6)]; return u > 3.4 - Math.max(0, v - 2) * 0.9 ? ["#2a5636", "#1f4229"] : u < 0.6 && v < 4 ? ["#a4d47c", "#74ad62"] : null; } },
  moss: { label: "Mossy Stone", cell: (x, y) => { const n = Math.sin(x * 0.45 + 2 * Math.sin(y * 0.3)) + Math.sin(y * 0.5); return n > 1.1 ? ["#5c9a4a", "#3f7038"] : null; } },
});
const ears = (p, x, y, r, outer, inner) => {
  p.pair((dx, v) => oval(dx, v, x, y, r, r), outer, { cx: x, cy: y, rx: r * 1.1, ry: r * 1.1, shine: false });
  p.pair((dx, v) => oval(dx, v, x, y, r - 2.6, r - 2.6), inner, { flat: true });
};
const belly = (p, cloth, bottom = 81) => p.add((dx, y) => oval(dx, y, 0, 70, 9.5, bottom - 70) && y > 58, cloth, { cy: 68, rx: 11, ry: 13, shine: false });

export default [
  ...costume("uncommon", {
    hat: ["Field Researcher’s Hat", (p) => {
      p.dome("khaki", { rx: 26, top: 2, base: 25 });
      p.band("forest", 17.5, 23.5, 25.5, { flat: true });
      p.add((dx, y) => Math.abs(dx) < 37 && Math.abs(y - 25 - (dx / 37) ** 2 * 4) < 4, "khaki", { cy: 25, rx: 38, ry: 7 });
    }],
    clothes: ["Field Researcher’s Vest", (p) => {
      p.body("linen", 82);
      p.collar("linen", 67);
      p.coat("khaki", (y) => 3 + Math.max(0, 68 - y) * 0.4, 82);
      p.pair((dx, y) => dx > 6.5 && dx < 14.5 && y > 74 && y < 80, "khaki", { flat: true });
      // Binoculars on a cord.
      p.fill((dx, y) => y < 69 && y > 60 && Math.abs(Math.abs(dx) - 2.5 - (69 - y) * 0.5) < 0.9, INK);
      p.pair((dx, y) => dx > 0 && dx < 4.6 && y > 67 && y < 74.5, "soot", { flat: true });
      p.dots([[-3, 73], [2, 73]], COLORS.t);
    }, { wear: { legs: "olive" } }],
  }),
  ...costume("uncommon", {
    hat: ["Vine Swinger’s Headband", (p) => {
      p.add((dx, y) => Math.abs(dx) < 28.5 && Math.abs(y - 24 + Math.sqrt(Math.max(0, 1 - (dx / 32) ** 2)) * 5) < 2.4, "forest", { flat: true });
      for (const [x, y, side] of [[-22, 19, -1], [-13, 15, -1], [13, 15, 1], [23, 19, 1]]) p.add((dx, v) => (((dx - x) * 0.8 + (v - y) * 0.6 * side) / 6) ** 2 + (((v - y) * 0.8 - (dx - x) * 0.6 * side) / 3.2) ** 2 < 1, "basil", { flat: true });
      p.art([".pp.pp.", "pppppPp", ".ppypP.", "ppppPPp", ".pp.PP."], 40, 14, COLORS, true);
    }, { open: true }],
    clothes: ["Vine Swinger’s Leaf Tunic", (p) => {
      p.body("leather", 82);
      p.add((dx, y) => torso(84)(dx, y) && y < 81 + (mod(Math.floor(dx + 40), 6) < 3 ? 3 : 0), themed("forest", "leaves"), { cy: 69, rx: 18, ry: 28, shine: false });
      p.belt("leather", 74);
      p.strap(1, "olive", 2);
      p.block(-12, 77, -8, 83, "olive");
    }, { wear: { sleeves: "leather", legs: "cocoa" } }],
  }),
  ...costume("uncommon", {
    hat: ["Archaeologist’s Fedora", (p) => {
      p.add((dx, y) => y < 25 && y > 2 + Math.max(0, 6 - Math.abs(dx)) * 0.8 && oval(dx, y, 0, 25, 25.5, 25, 2.8), "cocoa", { cy: 20, rx: 27, ry: 24, lines: (dx, y) => Math.abs(dx) < 0.5 && y < 15 });
      p.band("soot", 17, 23.5, 25, { flat: true });
      p.add((dx, y) => Math.abs(dx) < 36 && Math.abs(y - 25.5 + (dx / 36) ** 2 * 2.5) < 4 - Math.abs(dx) * 0.02, "cocoa", { cy: 25, rx: 37, ry: 6 });
    }],
    clothes: ["Archaeologist’s Jacket", (p) => {
      p.body("bone", 82);
      p.collar("bone", 67);
      p.coat("leather", (y) => 4 + Math.max(0, 70 - y) * 0.45, 83);
      p.strap(-1, "olive", 2.2);
      p.block(6, 73.5, 15.5, 82, "olive");
      p.art(["y"], 51, 77, COLORS);
      p.art([".yy.", "ykky", "yyyy", ".kk."], 33, 72, COLORS, true);
    }, { wear: { sleeves: "leather", legs: "khaki" } }],
  }),
  ...costume("uncommon", {
    hat: ["Caveman’s Bone", (p) => {
      // A bone tied into the hair.
      p.add((dx, y) => (Math.abs(dx) < 20 && Math.abs(y - 15) < 3.2) || [[-21, 12], [-21, 18], [21, 12], [21, 18]].some(([x, v]) => oval(dx, y, x, v, 4.8, 4.4)), "bone", { cy: 13, rx: 27, ry: 9 });
      p.add((dx, y) => Math.abs(dx) < 4 && y > 8 && y < 22, "leather", { flat: true, lines: (dx, y) => mod(Math.floor(y), 4) === 0 });
    }, { open: true }],
    clothes: ["Caveman’s Fur Tunic", (p) => {
      p.add((dx, y) => torso(87)(dx, y) && y < 82 + (mod(Math.floor(dx + 40), 7) < 4 ? 3.4 : 0), themed("sand", "furSpots"), { cy: 69, rx: 18, ry: 30, shine: false });
      p.add((dx, y) => torso(84)(dx, y) && Math.abs(dx - (y - 66) * 1.4) < 3 && y < 74, "fur", { flat: true });
      p.belt("leather", 75);
      p.art(["w.w", "www", ".w.", ".w.", "www", "w.w"], 47, 74, COLORS, true);
    }, { wear: { sleeves: "sand", legs: "cocoa" } }],
  }),
  ...costume("uncommon", {
    hat: ["Monkey Hood", (p) => {
      ears(p, 30, 38, 9, "fur", "sand");
      const open = (dx, y) => oval(dx, y, 0, 50, 21, 11.5, 2.4) || oval(Math.abs(dx), y, 10, 40, 12, 10.5);
      p.hood("fur", { open, rx: 29.5, top: 5 });
      p.add((dx, y) => !open(dx, y) && (oval(dx, y, 0, 50, 23.4, 13.6, 2.4) || oval(Math.abs(dx), y, 10, 40, 14.4, 12.8)) && y < 62, "sand", { flat: true });
      p.add(horn([0, 9], [-3, 0], [6, -3], 3.4, 1.8), "fur", { flat: true });
    }],
    clothes: ["Monkey Suit", (p) => {
      p.add(horn([12, 82], [34, 86], [30, 68], 3, 2.4), "fur", { cx: 24, cy: 76, rx: 12, ry: 12, shine: false });
      p.body("fur", 86.5);
      belly(p, "sand");
    }, { wear: { sleeves: "fur", legs: "fur", gloves: "sand" } }],
  }),
  ...costume("uncommon", {
    hat: ["Toucan Hood", (p) => {
      p.hood("coal", { rx: 29.5, top: 6 });
      p.add(horn([0, 12], [-3, 2], [-9, -3], 4, 1.4), "coal", { flat: true });
      // Eyes above the face and a big beak between them.
      p.pair((dx, y) => oval(dx, y, 13, 16, 6.4, 6), "blueberry", { cx: 13, cy: 15, rx: 7, ry: 7 });
      p.pair((dx, y) => oval(dx, y, 13, 16, 3, 3), "coal", { flat: true });
      p.dots([[-14, 15], [12, 15]], "#ffffff");
      p.add((dx, y) => y > 12 && y < 32 && Math.abs(dx) < 7.6 - Math.max(0, y - 20) * 0.62, "tangerine", { cx: 0, cy: 19, rx: 9, ry: 12 });
      p.fill((dx, y) => y > 25 && y < 31 && Math.abs(dx) < 6.4 - Math.max(0, y - 20) * 0.62, INK);
    }],
    clothes: ["Toucan Suit", (p) => {
      p.body("coal", 86.5);
      p.add((dx, y) => y > 58 && y < 74 - (dx / 11) ** 2 * 7 && Math.abs(dx) < 12, "lemon", { cy: 64, rx: 14, ry: 12, shine: false });
      p.fill((dx, y) => y > 58 && Math.abs(y - 75.5 + (dx / 11) ** 2 * 7) < 1.4 && Math.abs(dx) < 12, "#d8412f", "#9c2a2a");
    }, { wear: { sleeves: "coal", legs: "blueberry", gloves: "blueberry" } }],
  }),
  ...costume("rare", {
    hat: ["Dart Frog Hood", (p) => {
      p.pair((dx, y) => oval(dx, y, 15.5, 8, 9.4, 9.4), "blueberry", { cx: 15, cy: 7, rx: 10, ry: 10 });
      p.hood(themed("blueberry", "frogSpots"), { rx: 30.5, top: 7 });
      p.pair((dx, y) => oval(dx, y, 15.5, 9, 6.4, 6.4), "linen", { flat: true });
      p.pair((dx, y) => oval(dx, y, 15.5, 9.6, 3.4, 3.8), "coal", { flat: true });
      p.dots([[-17, 7], [14, 7]], "#ffffff");
    }],
    clothes: ["Dart Frog Suit", (p) => {
      p.body(themed("blueberry", "frogSpots"), 86.5);
      belly(p, "ice");
    }, { wear: { sleeves: "blueberry", legs: "blueberry", gloves: "lemon" } }],
  }),
  ...costume("rare", {
    hat: ["Tiger Hood", (p) => {
      ears(p, 21, 11, 8.6, "tiger", "bone");
      p.hood(themed("tiger", "tigerStripe"), { rx: 30.5, top: 6 });
      p.fill((dx, y) => y > 10 && y < 20 && (Math.abs(dx) < 0.9 || Math.abs(Math.abs(dx) - 4) < 0.8 && y > 12), INK);
      p.pair((dx, y) => oval(dx, y, 24.5, 53, 5.6, 7.4) && !face()(dx, y), "bone", { flat: true });
      p.pair((dx, y) => y > 59 && y < 65 && Math.abs(dx - 9) < 2.6 - Math.max(0, y - 60) * 0.5, "linen", { flat: true });
    }],
    clothes: ["Tiger Suit", (p) => {
      p.add(horn([12, 82], [35, 88], [31, 66], 3.4, 3), themed("tiger", "tigerStripe"), { cx: 24, cy: 76, rx: 12, ry: 12, shine: false });
      p.body(themed("tiger", "tigerStripe"), 86.5);
      belly(p, "bone");
      p.art(["y", "l"], 40, 64, COLORS, true);
    }, { wear: { sleeves: "tiger", legs: "tiger", gloves: "bone" } }],
  }),
  ...costume("legendary", {
    hat: ["Temple Guardian’s Mask", (p) => {
      const open = eyes(7.4, 5.4);
      // Feathers, a mossy stone face and gold trim.
      [[-20, "ember"], [-10, "teal"], [0, "gold"], [10, "teal"], [20, "ember"]].forEach(([x, color]) => p.add((dx, y) => { const [u, v] = [dx - x * (1 + (12 - y) * 0.022), y - 6 - Math.abs(x) * 0.22]; return (u / 5) ** 2 + (v / 12) ** 2 < 1; }, color, { cx: x, cy: 4, rx: 6, ry: 12, shine: false, lines: (dx, y) => Math.abs(dx - x * (1 + (12 - y) * 0.022)) < 0.5 }));
      p.add((dx, y) => Math.abs(dx) < 31 - Math.max(0, y - 54) * 0.8 && y > 13 && y < 64 && !open(dx, y), themed("stone", "moss"), { cy: 36, rx: 33, ry: 34 });
      p.add((dx, y) => Math.abs(dx) < 29 && y > 17 && y < 25 && !open(dx, y), "gold", { flat: true });
      for (const x of [-18, 0, 18]) p.ball(x, 21, 2.6, 2.6, "glow", { flat: true });
      p.pair((dx, y) => oval(dx, y, 10.2, 40.5, 9.6, 7.8, 2.6) && !open(dx, y), "gold", { flat: true });
      p.block(-3.4, 42, 3.4, 51, "stone");
      p.add((dx, y) => Math.abs(dx) < 14 && y > 52.5 && y < 60, "bone", { flat: true, lines: (dx) => mod(Math.floor(dx + 40), 4) === 0 });
      p.pair((dx, y) => oval(dx, y, 31, 46, 4.6, 7), "gold", { cx: 31, cy: 45, rx: 5, ry: 8 });
      p.twinkle([[0, 22], [-18, 22], [18, 22]], "#d8fff0");
      motes(p, [[-34, 20], [35, 26], [-36, 44], [33, 10]], ["#d8ff7a", "#ffe48a"], 12);
    }],
    clothes: ["Temple Guardian’s Armor", (p) => {
      p.body("forest", 86.5);
      p.add((dx, y) => y > 76 && y < 86 && Math.abs(dx) < 16.8, themed("forest", "leaves"), { flat: true });
      p.add((dx, y) => torso(77)(dx, y), themed("stone", "moss"), { cy: 67, rx: 18, ry: 16, shine: false, lines: (dx, y) => (Math.abs(y - 70) < 0.5 || (Math.abs(Math.abs(dx) - 9) < 0.5 && y > 70)) });
      p.belt("gold", 75);
      p.ball(0, 67.5, 5.4, 5.4, "gold");
      p.ball(0, 67.5, 3.4, 3.4, "glow");
      // A torch of green fire, and a carved shield.
      p.pole([26, 87], [31, 66], "leather", 2.2);
      p.add((dx, y) => y > 62 && y < 69 && Math.abs(dx - 31.6) < 6 - (y - 62) * 0.4, "gold", { flat: true });
      p.add((dx, y) => y > 44 && y < 63 && Math.abs(dx - 32 - Math.sin(y * 0.6) * 1.2) < 6 * Math.sin(Math.min(1, (y - 43) / 20) * Math.PI * 0.72) ** 1.2, "slime", { flat: true });
      p.fill((dx, y) => y > 53 && y < 62 && Math.abs(dx - 32) < (y - 52) * 0.34, "#e8ffc0");
      p.add((dx, y) => oval(dx, y, -31, 74, 8, 12), themed("stone", "moss"), { cx: -31, cy: 71, rx: 9, ry: 13, shine: false });
      p.add((dx, y) => { const r = Math.hypot(dx + 31, (y - 74) * 0.9); return r < 5.6 && r > 2.8; }, "gold", { flat: true });
      p.dots([[-32, 73], [-31, 73], [-32, 74], [-31, 74]], "#5ff0c0");
      p.twinkle([[33, 55], [0, 70], [-31, 75]], "#e8ffd0");
    }, { wear: { sleeves: "stone", legs: "forest", gloves: "gold" } }],
  }),
];
