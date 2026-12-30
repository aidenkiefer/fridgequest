// Beach Day: joins the Tropical Shirts, Duck Ring, Coconut Top and Snorkel Set.
import { COLORS, INK, THEMES, costume, face, mod, oval, themed, torso, wide } from "../costume-kit.mjs";

Object.assign(THEMES, {
  towel: { label: "Beach Towel", cell: (x, y) => [["#ff8b89", "#d64555"], null, ["#6acaff", "#3a7ca5"], null][mod(Math.floor(y / 4), 4)] },
  sandGrain: { label: "Sand", cell: (x, y) => { const n = mod(x * 7 + y * 13 + x * y, 17); return n === 0 ? ["#c4955a", "#a87a45"] : n === 5 ? ["#fff6da", "#e4bd80"] : null; } },
  segments: { label: "Umbrella", cell: (x, y) => (mod(Math.floor((Math.atan2(y - 26, x + 0.5 - 40) / Math.PI) * 9 + 40), 2) ? ["#fffdf2", "#d9cdb8"] : null) },
});

export default [
  ...costume("common", {
    hat: ["Lifeguard’s Visor", (p) => {
      p.band("ember", 19, 26, 28.4);
      p.add((dx, y) => oval(dx, y, 0, 27, 28, 5, 2.4), "ember", { cy: 26, rx: 29, ry: 6 });
      p.art([".ww.", "wwww", "wwww", ".ww."], 40, 20, COLORS);
    }, { open: true }],
    clothes: ["Lifeguard’s Tee and Shorts", (p) => {
      p.body("ember", 80);
      p.art([".ww.", "wwww", "wwww", ".ww."], 40, 71, COLORS);
      p.trousers("lemon", 78);
      p.fill((dx, y) => y > 61 && y < 70 && Math.abs(Math.abs(dx) - (70 - y) * 0.8) < 0.9, "#fffdf2");
      p.block(-2.4, 68, 2.4, 71.5, "chrome");
    }, { wear: { sleeves: "ember", legs: "lemon" } }],
  }),
  ...costume("common", {
    hat: ["Straw Sun Hat", (p) => {
      p.dome("sand", { rx: 24, top: 3, base: 24, lines: (dx, y) => mod(Math.floor(y), 5) === 2 && mod(Math.floor(dx + 40), 3) !== 0 });
      p.band("berry", 16.5, 22.5, 23.6, { flat: true });
      p.add((dx, y) => oval(dx, y, 0, 25.5, 39, 6.6, 2.3), "sand", { cy: 24, rx: 39, ry: 7, lines: (dx, y) => Math.abs(y - 26) < 0.5 && mod(Math.floor(dx + 40), 6) < 4 });
      p.art([".ww.ww.", "wwwwwww", ".wwyww.", "wwwwwww", ".ww.ww."], 57, 15, COLORS, true);
    }],
    clothes: ["Beach Towel Poncho", (p) => {
      p.add((dx, y) => y > 57 && y < 82 && Math.abs(dx) < 17.4 + Math.max(0, y - 66) * 0.12, themed("linen", "towel"), { cy: 68, rx: 20, ry: 28, shine: false });
      for (let x = -17; x < 17; x += 3) p.dots([[x, 82], [x, 83]], COLORS.w);
      p.trousers("teal", 82);
    }, { wear: { sleeves: "linen", legs: "teal" } }],
  }),
  ...costume("uncommon", {
    hat: ["Crab Hood", (p) => {
      // Two raised claws, eyes on stalks, and a shell around the face.
      p.pair((dx, y) => oval(dx, y, 31, 14, 8, 9) && !(Math.abs(dx - 31) < (14 - y) * 0.4), "strawberry", { cx: 30, cy: 13, rx: 9, ry: 10, shine: false });
      p.pair((dx, y) => Math.abs(dx - 29.5) < 2.6 && y > 21 && y < 34, "strawberry", { flat: true });
      p.pair((dx, y) => Math.abs(dx - 9) < 2 && y > 0 && y < 12, "strawberry", { flat: true });
      p.pair((dx, y) => oval(dx, y, 9, 1, 4.8, 4.8), "linen", { flat: true });
      p.pair((dx, y) => oval(dx, y, 9, 1.4, 2.2, 2.4), "coal", { flat: true });
      p.hood("strawberry", { rx: 30, top: 8 });
      p.dots([[-14, 15], [-10, 13], [12, 14], [15, 17], [2, 15]], "#ffc0a8");
    }],
    clothes: ["Crab Suit", (p) => {
      p.pair((dx, y) => [66, 72, 78].some((at) => Math.abs(y - at - (dx - 15) * 0.4) < 2) && dx > 14 && dx < 28, "strawberry", { flat: true });
      p.body("strawberry", 86.5);
      p.add((dx, y) => oval(dx, y, 0, 71, 11, 11) && y > 58, "cream", { cy: 69, rx: 12, ry: 13, shine: false, lines: (dx, y) => mod(Math.floor(y), 5) === 0 });
    }, { wear: { sleeves: "strawberry", legs: "strawberry", gloves: "strawberry" } }],
  }),
  ...costume("uncommon", {
    hat: ["Beach Umbrella Hat", (p) => {
      p.band("charcoal", 20, 25, 28, { flat: true });
      p.block(-1.8, 8, 1.8, 22, "iron");
      p.add((dx, y) => oval(dx, y, 0, 12, 38, 16, 2) && y < 12 + Math.abs(Math.sin(dx * 0.17)) * 2.4, themed("tangerine", "segments"), { cy: 8, rx: 38, ry: 18, shine: false });
      p.ball(0, -4, 2.4, 2.4, "gold", { flat: true });
    }, { open: true }],
    clothes: ["Life Jacket", (p) => {
      p.body("sky", 84);
      p.coat("hivis", () => 1, 79);
      for (const y of [68, 74]) { p.block(-14, y - 2.2, 14, y + 2.2, "charcoal"); p.block(-2.6, y - 2.4, 2.6, y + 2.4, "bone"); }
      p.trousers("navy", 79);
    }, { wear: { sleeves: "sky", legs: "navy" } }],
  }),
  ...costume("legendary", {
    hat: ["Sandcastle Crown", (p) => {
      // Three towers with flags, a wall, and a shell on the gate.
      const tower = (x, top, half) => (dx, y) => Math.abs(dx - x) < half && y > top && y < 27 && !(y < top + 3.4 && mod(Math.floor(dx - x + 40.5), 6) > 3);
      for (const [x, top, half] of [[-19, 9, 7.6], [19, 9, 7.6], [0, 3, 9.6]]) p.add(tower(x, top, half), themed("sand", "sandGrain"), { cx: x, cy: 14, rx: half + 2, ry: 14, shine: false });
      p.add((dx, y) => Math.abs(dx) < 30 && y > 18.5 && y < 29 && !(y < 21.5 && mod(Math.floor(dx + 40), 6) > 3), themed("sand", "sandGrain"), { cy: 23, rx: 32, ry: 9, shine: false });
      for (const [x, y, color] of [[-19, 1, "r"], [19, 1, "b"]]) p.art(["k" + color.repeat(5), "k" + color.repeat(3), "k", "k", "k", "k", "k", "k"].map((row) => row.padEnd(6, ".")), 40 + x + 3, y, COLORS);
      p.art(["..pp..", ".pwpp.", "pwppwp", "pwppwp", ".pppp.", "..PP.."], 40, 20, COLORS, true);
      for (const x of [-9, 9]) p.dots([[x, 13], [x, 14], [x - 1, 14]], INK);
      p.pair((dx, y) => oval(dx, y, 20, 24.5, 2.8, 2.8), "glow", { flat: true });
    }],
    clothes: ["Seashell Armor", (p) => {
      p.cape("glow");
      p.body(themed("sand", "sandGrain"), 86.5);
      // One big scallop across the chest.
      p.add((dx, y) => y > 58 && oval(dx, y, 0, 62, 15.6, 13.5, 2.2), "candy", { cy: 64, rx: 17, ry: 14, shine: false, lines: (dx, y) => [0, 5, 10].some((d) => Math.abs(Math.abs(dx) - d * ((78 - y) / 14)) < 0.5) });
      p.belt("gold", 77);
      p.ball(0, 79, 3.4, 3.4, "ermine");
      p.pair((dx, y) => oval(dx, y, 9, 79, 2.4, 2.4), "ermine", { flat: true });
    }, { wear: { sleeves: "sand", legs: "sand", gloves: "candy" } }],
  }),
];
