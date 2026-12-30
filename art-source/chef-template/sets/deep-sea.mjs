// Deep Sea: joins the Shark Bite Hood, Kraken Overalls and Catch of the Day Cap.
import { COLORS, INK, THEMES, costume, face, horn, mod, oval, robe, themed, torso, wide } from "../costume-kit.mjs";

Object.assign(THEMES, {
  sailor: { label: "Sailor Stripe", cell: (x, y) => (mod(y, 5) < 2 ? ["#2f4474", "#212f55"] : null) },
  merScale: { label: "Merfolk Scale", cell(x, y) { const [u, v] = [Math.abs(mod(x + (mod(Math.floor(y / 4), 2) ? 3 : 0), 6) - 2.5), mod(y, 4)]; return Math.hypot(u, v) > 3.1 ? ["#1d6f88", "#154f68"] : v === 0 && u < 1 ? ["#c8fff0", "#8fe0d0"] : null; } },
  planks: { label: "Planks", cell: (x, y) => (mod(y, 6) === 0 ? ["#6d4027", "#4c2b1b"] : null) },
});
const SKULL = [".www.", "wwwww", "wkwkw", "wwwww", ".w.w."];

export default [
  ...costume("common", {
    hat: ["Deckhand’s Cap", (p) => {
      p.dome("linen", { rx: 23, top: 4, base: 22 });
      p.add((dx, y) => y > 14 + Math.sin(dx * 0.25) * 0.8 && y < 27 && Math.abs(dx) < 27.5, "linen", { cy: 19, rx: 29, ry: 10, shine: false });
      p.fill((dx, y) => Math.abs(y - 21) < 1 && Math.abs(dx) < 26, "#2f4474", "#212f55");
    }],
    clothes: ["Deckhand’s Stripes", (p) => {
      p.body(themed("linen", "sailor"), 80);
      p.collar("navy", 69);
      p.add((dx, y) => y > 65 && y < 76 && Math.abs(dx) < 1.4 + (y - 65) * 0.34, "ember", { flat: true });
      p.trousers("navy", 78);
    }, { wear: { sleeves: "linen", legs: "navy" } }],
  }),
  ...costume("common", {
    hat: ["Ship Captain’s Cap", (p) => {
      p.dome("linen", { rx: 31, top: 3, base: 21 });
      p.band("navy", 17, 25, 28);
      p.add((dx, y) => oval(dx, y, 0, 27, 24, 4.6, 2.4), "coal", { cy: 26, rx: 25, ry: 5 });
      p.fill((dx, y) => Math.abs(y - 23) < 0.8 && Math.abs(dx) < 26, "#f2b632", "#c17a22");
      p.art(["..y..", ".yyy.", "..y..", "y.y.y", "yyyyy", ".yyy."], 40, 11, COLORS, true);
    }],
    clothes: ["Ship Captain’s Coat", (p) => {
      p.body("navy", 85, { lines: (dx, y) => Math.abs(dx) < 0.5 && y > 70 });
      p.add((dx, y) => y > 58 && y < 71 - Math.abs(dx) * 1.4 && Math.abs(dx) < 8, "linen", { flat: true });
      p.tie("coal");
      p.studs([[4, 72], [4, 77], [4, 82]], "#fff0a0", "#c17a22");
      p.pair((dx, y) => y > 59 && y < 64 && dx > 10 && dx < 16, "gold", { flat: true });
    }, { wear: { sleeves: "navy", legs: "linen" } }],
  }),
  ...costume("uncommon", {
    hat: ["Pirate Captain’s Tricorn", (p) => {
      p.add(horn([18, 12], [34, 6], [36, -5], 4.4, 2.4), "ember", { cx: 28, cy: 4, rx: 12, ry: 12, shine: false });
      p.add((dx, y) => oval(dx, y, 0, 24, 25, 25, 2.2) && y < 24, "soot", { cy: 18, rx: 26, ry: 24 });
      p.add((dx, y) => { const d = Math.abs(dx); return d < 38 && y < 28 - (d / 38) ** 2 * 6 && y > 21 - 13 * Math.max(0, 1 - d / 15) - (d / 38) ** 2 * 11; }, "soot", { cy: 20, rx: 39, ry: 16 });
      p.fill((dx, y) => { const d = Math.abs(dx); const edge = 21 - 13 * Math.max(0, 1 - d / 15) - (d / 38) ** 2 * 11; return d < 36 && y > edge + 1.4 && y < edge + 3; }, "#f2b632", "#c17a22");
      p.art(SKULL, 40, 15, { ...COLORS, k: INK });
    }],
    clothes: ["Pirate Captain’s Coat", (p) => {
      p.body("linen", 80);
      p.trousers("soot", 78);
      p.coat("velvet", (y) => 5 + Math.abs(y - 70) * 0.22, 86);
      p.pair((dx, y) => torso(85)(dx, y) && y > 60 && Math.abs(dx - 6.4 - Math.abs(y - 70) * 0.22) < 1.6, "gold", { flat: true });
      p.belt("leather", 74.5);
      p.block(-3, 73, 3, 80, "gold");
      p.add((dx, y) => y > 58 && y < 71 && Math.abs(dx) < 5 - Math.abs(y - 65) * 0.4, "linen", { flat: true });
    }, { wear: { sleeves: "velvet", legs: "soot" } }],
  }),
  ...costume("uncommon", {
    hat: ["Brass Diver’s Helmet", (p) => {
      const port = (dx, y) => oval(dx, y, 0, 42, 20.5, 17);
      p.block(-5, -3, 5, 6, "copper");
      p.pair((dx, y) => oval(dx, y, 32, 40, 5, 9), "copper", { cx: 32, cy: 39, rx: 6, ry: 10 });
      p.hood("copper", { open: port, rx: 32.5, top: 2, bottom: 65, n: 2.2 });
      p.add((dx, y) => oval(dx, y, 0, 42, 24.6, 21) && !port(dx, y), "gold", { flat: true });
      for (let i = 0; i < 8; i += 1) { const a = (i + 0.5) * Math.PI / 4; p.dots([[22.4 * Math.cos(a) - 0.5, 42 + 19 * Math.sin(a) - 0.5]], "#97502f"); }
      p.add((dx, y) => oval(dx, y, 0, 13, 7, 5), "ice", { flat: true, lines: (dx) => mod(Math.floor(dx + 40), 4) === 0 });
    }],
    clothes: ["Brass Diver’s Suit", (p) => {
      p.body("khaki", 86.5);
      p.add((dx, y) => y > 57 && oval(dx, y, 0, 60, 17, 9.6, 2.4), "copper", { cy: 62, rx: 18, ry: 11 });
      p.studs([[4, 66], [11, 64]], "#fff0a0", "#97502f");
      p.belt("leather", 76);
      p.pair((dx, y) => dx > 5 && dx < 11.5 && y > 74 && y < 82, "iron", { flat: true });
    }, { wear: { sleeves: "khaki", legs: "khaki", gloves: "leather" } }],
  }),
  ...costume("uncommon", {
    hat: ["Octopus Hat", (p) => {
      // Curling arms hang past the ears.
      for (const side of [-1, 1]) for (const [a, b, c] of [[[22, 20], [38, 26], [31, 44]], [[24, 18], [44, 16], [38, 30]]]) p.add(horn(...[a, b, c].map(([x, y]) => [x * side, y]), 5, 2.2), "plum", { cx: 28 * side, cy: 26, rx: 11, ry: 14, shine: false });
      p.add((dx, y) => oval(dx, y, 0, 13, 27, 18.5, 2.2) && y < 26, "plum", { cy: 13, rx: 29, ry: 20 });
      for (let i = -3; i <= 3; i += 1) p.add((dx, y) => oval(dx, y, i * 8, 25, 4.6, 4.4), "plum", { flat: true });
      p.pair((dx, y) => oval(dx, y, 9, 13, 4.4, 5.4), "linen", { flat: true });
      p.pair((dx, y) => oval(dx, y, 8.6, 13.6, 2, 3), "coal", { flat: true });
      p.dots([[-2, 18], [-1, 19], [0, 19], [1, 18]], INK);
      p.dots([[-17, 6], [-15, 3], [16, 5], [19, 8]], "#e0b0e0");
    }],
    clothes: ["Octopus Suit", (p) => {
      p.pair(horn([12, 78], [30, 88], [30, 70], 4, 2), "plum", { cx: 22, cy: 78, rx: 12, ry: 10, shine: false });
      p.body("plum", 86.5);
      p.add((dx, y) => oval(dx, y, 0, 71, 9.5, 12) && y > 58, "candy", { cy: 69, rx: 11, ry: 14, shine: false });
      for (const y of [66, 71, 76]) p.pair((dx, v) => oval(dx, v, 3.6, y, 2, 2), "plum", { flat: true });
    }, { wear: { sleeves: "plum", legs: "plum", gloves: "candy" } }],
  }),
  ...costume("uncommon", {
    hat: ["Pufferfish Hood", (p) => {
      for (let i = 0; i < 13; i += 1) { const a = Math.PI * (0.86 + (i / 12) * 1.28); const [cx, cy] = [Math.cos(a), Math.sin(a)]; p.add((dx, y) => { const r = Math.hypot(dx, y - 35); const off = Math.abs(dx * -cy + (y - 35) * cx); return r > 27 && r < 39 && dx * cx + (y - 35) * cy > 0 && off < (39 - r) * 0.34; }, "mustard", { flat: true }); }
      p.hood("lemon", { rx: 31, top: 4 });
      p.pair((dx, y) => oval(dx, y, 14, 15, 5.6, 5.6), "linen", { flat: true });
      p.pair((dx, y) => oval(dx, y, 14, 15.6, 2.8, 3), "coal", { flat: true });
      p.dots([[-6, 9], [-3, 13], [3, 9], [6, 13], [0, 7], [-24, 24], [23, 24], [-26, 32], [25, 32]], "#b88420");
    }],
    clothes: ["Pufferfish Suit", (p) => {
      p.pair((dx, y) => { const t = (dx - 15) / 12; return t > 0 && t < 1 && Math.abs(y - 72) < 3 + t * 5 - (mod(Math.floor(y), 4) < 2 ? 1 : 0); }, "tangerine", { flat: true });
      p.body("lemon", 86.5);
      p.add((dx, y) => oval(dx, y, 0, 71, 11.5, 12) && y > 58, "linen", { cy: 69, rx: 13, ry: 14, shine: false });
      p.dots([[-5, 68], [0, 71], [5, 68], [-4, 75], [4, 75], [0, 79]], "#d9cdb8");
    }, { wear: { sleeves: "lemon", legs: "lemon", gloves: "tangerine" } }],
  }),
  ...costume("rare", {
    hat: ["Coral Crown", (p) => {
      for (const side of [-1, 1]) for (const [a, b, c, color] of [[[5, 18], [7, 8], [4, -3], "strawberry"], [[13, 19], [20, 8], [17, -1], "melon"], [[21, 21], [31, 14], [29, 4], "strawberry"], [[17, 12], [24, 8], [25, 2], "melon"]]) p.add(horn(...[a, b, c].map(([x, y]) => [x * side, y]), 3.4, 2), color, { cx: 14 * side, cy: 8, rx: 12, ry: 14, shine: false });
      p.add((dx, y) => { const line = 35 - Math.sqrt(Math.max(0, 1 - (dx / 30) ** 2)) * 16; return Math.abs(dx) < 27.5 && y > line - 2.4 && y < line + 3; }, "gold", { flat: true });
      for (const [x, y] of [[-20, 23], [-11, 20], [11, 20], [20, 23]]) p.ball(x, y, 2.6, 2.6, "ermine", { flat: true });
      p.art([".ccc.", "cwccC", "ccccC", ".cCC."], 40, 17, COLORS, true);
    }, { open: true }],
    clothes: ["Merfolk Scales", (p) => {
      p.pair((dx, y) => dx > 11 && dx < 27 && y > 78 + Math.abs(dx - 20) * 0.3 - 2 && y < 88 - Math.abs(dx - 17) * 0.4, "glow", { flat: true, lines: (dx) => mod(Math.floor(dx), 4) === 0 });
      p.robe(themed("blueberry", "merScale"));
      p.add((dx, y) => y > 57 && y < 69 + Math.sin(dx * 1.1) * 1.2 && Math.abs(dx) < 16, "glow", { cy: 62, rx: 18, ry: 11, shine: false });
      p.belt("gold", 75);
      p.ball(0, 77, 3.2, 3.2, "ermine");
    }, { wear: { sleeves: "glow", legs: "blueberry" } }],
  }),
  ...costume("rare", {
    hat: ["Treasure Chest Hat", (p) => {
      // The lid stands open behind a heap of gold.
      p.add((dx, y) => Math.abs(dx) < 27 && y > -4 && y < 12 && !(Math.abs(dx) > 23 && y < -1), themed("leather", "planks"), { cy: 4, rx: 28, ry: 12, shine: false });
      p.add((dx, y) => oval(dx, y, 0, 14, 23.5, 9.5, 2), "gold", { cy: 11, rx: 25, ry: 10, lines: (dx, y) => Math.hypot(mod(dx, 7) - 3.5, mod(y, 5) - 2.5) > 3.4 });
      for (const [x, y, color] of [[-13, 9, "ember"], [2, 6, "glow"], [14, 9, "sky"]]) p.ball(x, y, 3.4, 3.2, color);
      p.add((dx, y) => Math.abs(dx) < 28 && y > 13 && y < 29, themed("leather", "planks"), { cy: 20, rx: 29, ry: 12, shine: false });
      p.pair((dx, y) => Math.abs(dx - 21) < 2.8 && y > 13 && y < 29, "gold", { flat: true });
      p.block(-4.4, 13, 4.4, 22, "gold");
      p.dots([[-1, 16], [0, 16], [-1, 17], [0, 17], [-1, 18], [0, 18]], INK);
    }],
    clothes: ["Treasure Hunter’s Vest", (p) => {
      p.body(themed("linen", "sailor"), 80);
      p.trousers("cocoa", 78);
      p.coat("leather", (y) => 4 + Math.max(0, 68 - y) * 0.4, 82);
      for (const [x, y] of [[-10, 68], [-8, 72], [9, 70], [11, 74]]) p.ball(x, y, 2.4, 2.4, "gold", { flat: true });
      p.belt("ember", 75.5);
      p.art(["yy..yy", ".yyyy.", ".yyyy.", "yy..yy"], 40, 76, COLORS, true);
    }, { wear: { sleeves: "linen", legs: "cocoa" } }],
  }),
];
