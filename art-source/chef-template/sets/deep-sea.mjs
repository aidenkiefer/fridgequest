// Deep Sea: joins the Shark Bite Hood, Kraken Overalls and Catch of the Day Cap.
import { COLORS, costume, horn, INK, mod, oval, themed, THEMES, torso } from "../costume-kit.mjs";
import { bubbles } from "./motion.mjs";

Object.assign(THEMES, {
  merScale: { label: "Merfolk Scale", cell(x, y) { const [u, v] = [Math.abs(mod(x + (mod(Math.floor(y / 4), 2) ? 3 : 0), 6) - 2.5), mod(y, 4)]; return Math.hypot(u, v) > 3.1 ? ["#1d6f88", "#154f68"] : v === 0 && u < 1 ? ["#c8fff0", "#8fe0d0"] : null; } },
  planks: { label: "Planks", cell: (x, y) => (mod(y, 6) === 0 || (mod(y, 6) === 3 && mod(x * 3 + y, 11) < 3) ? ["#6d4027", "#4c2b1b"] : null) },
  verdigris: { label: "Verdigris", cell: (x, y) => (Math.sin(x * 0.42 + 1) + Math.sin(y * 0.37 + x * 0.12) > 1.35 ? ["#5cb09a", "#3a7f72"] : null) },
});
const teeth = (dx, width = 6) => Math.abs(mod(dx + 40, width) - width / 2) / (width / 2); // 0 at a point, 1 between teeth

export default [
  ...costume("uncommon", {
    hat: ["Pirate Captain’s Tricorn", (p) => {
      p.add(horn([18, 12], [34, 6], [36, -5], 4.4, 2.4), "ember", { cx: 28, cy: 4, rx: 12, ry: 12, shine: false });
      p.add(horn([15, 12], [27, 3], [26, -5], 3.6, 2), "lemon", { cx: 22, cy: 3, rx: 10, ry: 10, shine: false });
      p.add((dx, y) => oval(dx, y, 0, 24, 25, 25, 2.2) && y < 24, "soot", { cy: 18, rx: 26, ry: 24 });
      const brim = (d) => 21 - 13 * Math.max(0, 1 - d / 15) - (d / 38) ** 2 * 11;
      p.add((dx, y) => { const d = Math.abs(dx); return d < 38 && y < 28 - (d / 38) ** 2 * 6 && y > brim(d); }, "soot", { cy: 20, rx: 39, ry: 16 });
      p.fill((dx, y) => { const d = Math.abs(dx); return d < 36 && y > brim(d) + 1.4 && y < brim(d) + 3; }, "#f2b632", "#c17a22");
      p.art(["w.....w", ".wwwww.", ".wkwkw.", ".wwwww.", "..www..", "w.w.w.w"], 40, 14, { ...COLORS, k: INK });
    }],
    clothes: ["Pirate Captain’s Coat", (p) => {
      // A cutlass on one side and a parrot on the other.
      p.rod((grow) => horn([-26, 80], [-39, 72], [-35, 50], 3 + grow, 2 + grow), "chrome");
      p.add((dx, y) => Math.hypot(dx + 27, y - 80) < 4.4, "gold", { flat: true });
      p.add((dx, y) => oval(dx, y, 30, 61, 5.6, 8.6) || oval(dx, y, 31, 51, 5, 5.2) || (y > 66 && y < 78 && Math.abs(dx - 32 - (y - 66) * 0.25) < 3), "ember", { cx: 30, cy: 58, rx: 8, ry: 16, shine: false });
      p.add((dx, y) => oval(dx, y, 32.6, 62, 3.6, 6.6), "glow", { flat: true });
      p.add((dx, y) => oval(dx, y, 36, 52.6, 2.8, 3.4), "gold", { flat: true });
      p.dots([[31, 49], [32, 49], [31, 50], [32, 50]], "#fffdf2"); p.dots([[32, 50]], INK);
      p.body("linen", 80);
      p.trousers("soot", 78);
      p.coat(themed("velvet", "brocade"), (y) => 5 + Math.abs(y - 70) * 0.22, 86);
      p.pair((dx, y) => torso(85)(dx, y) && y > 60 && Math.abs(dx - 6.4 - Math.abs(y - 70) * 0.22) < 1.6, "gold", { flat: true });
      p.belt("leather", 74.5);
      p.block(-3.4, 72.6, 3.4, 80, "gold");
      p.fill((dx, y) => Math.abs(dx) < 1 && y > 75 && y < 78, INK);
      p.add((dx, y) => y > 58 && y < 71 && Math.abs(dx) < 5 - Math.abs(y - 65) * 0.4, "linen", { flat: true, lines: (dx, y) => Math.floor(y) === 66 });
    }, { wear: { sleeves: "velvet", legs: "soot" } }],
  }),
  ...costume("uncommon", {
    hat: ["Sunken Diver’s Helmet", (p) => {
      const port = (dx, y) => oval(dx, y, 0, 42, 20.5, 17);
      p.block(-5, -4, 5, 5, "copper");
      p.pair((dx, y) => oval(dx, y, 32, 40, 5.4, 9), "gold", { cx: 32, cy: 39, rx: 6, ry: 10 });
      p.hood(themed("copper", "verdigris"), { open: port, rx: 32.5, top: 2, bottom: 65, n: 2.2 });
      p.add((dx, y) => oval(dx, y, 0, 42, 24.6, 21) && !port(dx, y), "gold", { flat: true });
      for (let i = 0; i < 8; i += 1) { const a = (i + 0.5) * Math.PI / 4; p.dots([[22.4 * Math.cos(a) - 0.5, 42 + 19 * Math.sin(a) - 0.5]], "#97502f"); }
      p.fill((dx, y) => port(dx, y) && !oval(dx, y, 1.6, 43.4, 20.5, 17), "#e4f8ff");
      // Life has moved in: a barred window, a starfish and seaweed.
      p.add((dx, y) => oval(dx, y, 0, 12, 7, 5), "ice", { flat: true, lines: (dx) => mod(Math.floor(dx + 40), 4) === 0 });
      p.art(["...o...", "...o...", "ooooooo", ".olool.", "..ooo..", ".oo.oo.", ".o...o."], 59, 10, COLORS, true);
      for (const [x, bend] of [[-25, -34], [-20, -14]]) p.rod((grow) => horn([x + 1, 22], [bend, 12], [x - 3, -2], 2.8 + grow, 2.2 + grow), "slime");
    }],
    clothes: ["Sunken Diver’s Suit", (p) => {
      // An air hose loops round the back. The other hand carries an anchor.
      p.add((dx, y) => { const r = Math.hypot((dx + 27) / 10, (y - 71) / 12.5); return r < 1.14 && r > 0.78; }, "ember", { cx: -27, cy: 70, rx: 14, ry: 16, shine: false, lines: (dx, y) => mod(Math.floor(Math.atan2(y - 71, dx + 27) * 6), 2) === 0 && Math.hypot((dx + 27) / 10, (y - 71) / 12.5) > 0.98 });
      p.pole([31, 60], [31, 82], "iron", 2);
      p.add((dx, y) => { const r = Math.hypot(dx - 31, y - 59); return r < 4 && r > 1.4; }, "iron", { flat: true });
      p.pole([26, 66], [36, 66], "iron", 1.8);
      p.add((dx, y) => { const r = Math.hypot(dx - 31, y - 76); return r < 9 && r > 5.4 && y > 76; }, "iron", { flat: true });
      p.body("khaki", 86.5);
      p.add((dx, y) => y > 57 && oval(dx, y, 0, 60, 17, 9.6, 2.4), themed("copper", "verdigris"), { cy: 62, rx: 18, ry: 11 });
      p.studs([[4, 66], [11, 64]], "#fff0a0", "#97502f");
      p.belt("leather", 77);
      p.pair((dx, y) => dx > 6 && dx < 12.5 && y > 75 && y < 83, "iron", { flat: true });
      p.ball(0, 73.6, 4, 4, "ermine");
      p.dots([[0, 73], [0, 72], [-1, 73], [1, 71]], COLORS.r);
    }, { wear: { sleeves: "khaki", legs: "khaki", gloves: "leather" } }],
  }),
  ...costume("rare", {
    hat: ["Octopus Chef Hat", (p) => {
      for (const side of [-1, 1]) for (const [a, b, c] of [[[22, 20], [38, 26], [31, 44]], [[24, 18], [44, 16], [38, 30]]]) p.add(horn(...[a, b, c].map(([x, y]) => [x * side, y]), 5, 2.2), "plum", { cx: 28 * side, cy: 26, rx: 11, ry: 14, shine: false });
      p.add((dx, y) => oval(dx, y, 0, 15, 27, 15, 2.2) && y < 26, "plum", { cy: 14, rx: 29, ry: 17 });
      // A tiny toque, tipped to one side.
      p.add((dx, y) => oval(dx, y, 9, -2.4, 4.6, 3.6) || oval(dx, y, 15, -2.6, 4.6, 3.4) || (Math.abs(dx - 12) < 5 && y > -2 && y < 4.6), "ermine", { cx: 12, cy: -1, rx: 9, ry: 6, shine: false });
      for (let i = -3; i <= 3; i += 1) p.add((dx, y) => oval(dx, y, i * 8, 25, 4.8, 4.8), "plum", { flat: true });
      for (let i = -3; i <= 3; i += 1) p.dots([[i * 8 - 1, 26], [i * 8, 26], [i * 8 - 1, 27], [i * 8, 27]], "#ffb6d4");
      p.pair((dx, y) => oval(dx, y, 9.4, 14, 5, 5.6), "linen", { flat: true });
      p.pair((dx, y) => oval(dx, y, 9, 14.8, 2.8, 3.4), "coal", { flat: true });
      p.dots([[-10, 12], [8, 12]], "#ffffff");
      p.dots([[-2, 18], [-1, 19], [0, 19], [1, 18]], INK);
      p.dots([[-17, 8], [-15, 5], [-19, 11], [19, 10], [21, 13]], "#e0b0e0");
    }],
    clothes: ["Octopus Chef Suit", (p) => {
      // Every spare arm has a job: whisk, spoon, and a pinch of salt.
      p.pole([-33, 66], [-33, 54], "chrome", 1.9);
      p.add((dx, y) => { const r = Math.hypot((dx + 33) / 5.4, (y - 47) / 8); return r < 1 && (r > 0.7 || Math.abs(dx + 33) < 1); }, "chrome", { flat: true });
      p.pole([33, 68], [33, 54], "toast", 2);
      p.ball(33, 50, 5.4, 6.4, "toast");
      for (const side of [-1, 1]) {
        p.add(horn([12 * side, 70], [32 * side, 80], [33 * side, 62], 4, 2.4), "plum", { cx: 24 * side, cy: 72, rx: 12, ry: 12, shine: false });
        p.add(horn([12 * side, 80], [30 * side, 90], [37 * side, 78], 4, 2), "plum", { cx: 24 * side, cy: 82, rx: 14, ry: 8, shine: false });
      }
      p.body("plum", 86.5);
      p.add((dx, y) => y > 62 && y < 85 && Math.abs(dx) < (y < 70 ? 8.6 : 13), "ermine", { cy: 70, rx: 15, ry: 22, shine: false });
      p.add((dx, y) => y > 58 && y < 67 && Math.abs(dx) < 11 - Math.abs(y - 62), "tangerine", { flat: true });
      p.art([".kkk.", "kvvvk", "vvvvv", "v.v.v", "v.v.v"].map((row) => row.replaceAll("k", "v")), 40, 72, COLORS, true);
    }, { wear: { sleeves: "plum", legs: "plum", gloves: "candy" } }],
  }),
  ...costume("rare", {
    hat: ["Mimic Chest Hat", (p) => {
      // The lid is a jaw, and something in there is looking back.
      p.add((dx, y) => Math.abs(dx) < 26 && y > 0 && y < 18, "coal", { flat: true });
      p.add((dx, y) => oval(dx, y, 0, 6, 29, 11.6, 2.8) && y < 6, themed("leather", "planks"), { cy: 2, rx: 31, ry: 12, shine: false });
      p.pair((dx, y) => Math.abs(dx - 21) < 2.8 && oval(dx, y, 0, 6, 29, 11.6, 2.8) && y < 6, "gold", { flat: true });
      p.pair((dx, y) => oval(dx, y, 11, 11.4, 3.8, 3.4), "slime", { flat: true });
      p.dots([[-11, 11], [-11, 12], [10, 11], [10, 12]], INK);
      p.add((dx, y) => Math.abs(dx) < 28.5 && y > 16 && y < 29.5, themed("leather", "planks"), { cy: 22, rx: 30, ry: 12, shine: false });
      p.pair((dx, y) => Math.abs(dx - 21) < 2.8 && y > 16 && y < 29.5, "gold", { flat: true });
      p.fill((dx, y) => Math.abs(dx) < 25 && ((y > 5 && y < 10 - teeth(dx) * 5) || (y < 17 && y > 12 + teeth(dx + 3) * 5)), "#fffdf2", "#e4d6b8");
      p.add((dx, y) => (Math.abs(dx - 3) < 6 && y > 13 && y < 23) || oval(dx, y, 3, 23, 6, 5.4), "strawberry", { cx: 3, cy: 17, rx: 8, ry: 12, shine: false, lines: (dx, y) => Math.floor(dx) === 3 && y > 15 && y < 25 });
    }],
    clothes: ["Mimic Hoard Suit", (p) => {
      // A golden key in one hand and a coin pouch in the other.
      p.add((dx, y) => { const r = Math.hypot(dx - 31, y - 61); return r < 6.4 && r > 2.6; }, "gold", { flat: true });
      p.pole([30, 68], [28, 86], "gold", 2);
      p.block(28, 80, 36, 84, "gold"); p.block(29, 74, 34, 77.6, "gold");
      p.add((dx, y) => oval(dx, y, -31, 79, 7.6, 7.4) || (Math.abs(dx + 31) < 3 + Math.abs(y - 70) * 0.7 && y > 65 && y < 75), "khaki", { cx: -31, cy: 76, rx: 9, ry: 11 });
      p.art([".g.", "ggg", "g..", "ggg", "..g", "ggg", ".g."], 9, 76, { g: "#c17a22" });
      p.body(themed("leather", "planks"), 86.5);
      p.pair((dx, y) => torso(86)(dx, y) && Math.abs(dx - 11.5) < 2.4, "gold", { flat: true });
      p.add((dx, y) => Math.abs(dx) < 15.4 && y > 65 && y < 77.4, "coal", { flat: true });
      for (const [x, y] of [[-10, 66], [-3, 64.6], [5, 65], [11, 66.4], [1, 67.4], [-7, 68.4], [8, 69]]) p.ball(x, y, 3, 2.6, "gold", { flat: true });
      p.fill((dx, y) => Math.abs(dx) < 14.4 && y < 77 && y > 72 + teeth(dx) * 5, "#fffdf2", "#e4d6b8");
      p.ball(-7, 65, 2.6, 2.6, "ember", { flat: true }); p.ball(4.6, 68, 2.6, 2.6, "glow", { flat: true });
      p.add((dx, y) => (Math.abs(dx - 1) < 4 && y > 74 && y < 82) || oval(dx, y, 1, 82, 4, 3.4), "strawberry", { flat: true });
    }, { wear: { sleeves: "leather", legs: "leather", gloves: "slime" } }],
  }),
  ...costume("legendary", {
    hat: ["Coral Throne Crown", (p) => {
      const branch = (points, color, from = 3.6, to = 2.4) => { for (const side of [-1, 1]) p.rod((grow) => horn(...points.map(([x, y]) => [x * side, y]), from + grow, to + grow), color); };
      branch([[23, 21], [37, 17], [35, 3]], "strawberry"); branch([[29, 16], [29, 9], [25, 3]], "strawberry", 2.8);
      branch([[14, 18], [22, 7], [17, -4]], "melon"); branch([[18, 10], [24, 5], [25, -4]], "melon", 2.6);
      branch([[5, 17], [9, 8], [6, -4]], "strawberry");
      p.add((dx, y) => { const line = 35 - Math.sqrt(Math.max(0, 1 - (dx / 30) ** 2)) * 16; return Math.abs(dx) < 28 && y > line - 3.4 && y < line + 3.4; }, "gold", { cy: 22, rx: 30, ry: 12, shine: false });
      for (const [x, y] of [[-24, 26], [-17, 21.6], [17, 21.6], [24, 26]]) p.ball(x, y, 2.7, 2.7, Math.abs(x) > 20 ? "glow" : "ermine", { flat: true });
      // A scallop at the front, with a string of pearls across the brow.
      p.add((dx, y) => oval(dx, y, 0, 19, 9, 9.6) && y < 24, "glow", { cy: 15, rx: 10, ry: 10, shine: false, lines: (dx, y) => [0, 3.4, 6.4].some((d) => Math.abs(Math.abs(dx) - d * ((26 - y) / 14)) < 0.5) });
      p.ball(0, 23, 3.4, 3.4, "ermine");
      for (const [x, y] of [[-19, 28], [-14, 30], [-9, 30], [-5, 28], [5, 28], [9, 30], [14, 30], [19, 28]]) p.art(["ww", "wW"], 40 + x, y, COLORS, true);
      bubbles(p, [[-33, 30], [34, 34], [-20, 2], [20, 4]], 20);
      p.twinkle([[0, 18], [-14, 20], [14, 20]]);
    }, { open: true }],
    clothes: ["Coral Throne Regalia", (p) => {
      // A trident, a seafoam cape and a fish tail.
      p.pole([27, 87], [32.4, 58], "gold", 2.1);
      for (const [x, top] of [[27.2, 47], [32.6, 43], [37.8, 47]]) p.pole([x, 57], [x, top], "gold", 2);
      p.block(25.4, 55, 39.8, 59.4, "gold");
      const foam = (dx, y) => y > 61 && Math.abs(dx) < 23 + (y - 62) * 0.36 && y < 84 + Math.sin(dx * 0.8) * 2;
      p.add(foam, "glow", { cy: 72, rx: 32, ry: 26, shine: false });
      p.add((dx, y) => foam(dx, y) && y > 79.4 + Math.sin(dx * 0.8) * 2, "ermine", { flat: true });
      p.robe(themed("blueberry", "merScale"));
      p.pair((dx, y) => y > 80 && y < 88 && dx > 2 && dx < 20 && y > 80 + Math.abs(dx - 13) * 0.5, "glow", { flat: true, lines: (dx) => mod(Math.floor(dx), 4) === 0 });
      p.pair((dx, y) => y > 57 && dx < 17 && y < 71 - dx * 0.42 + Math.sin(dx * 1.2), "candy", { cx: 7, cy: 62, rx: 11, ry: 12, shine: false, lines: (dx, y) => Math.abs(Math.abs(dx) - 5 - (y - 58) * 0.2) < 0.5 || Math.abs(Math.abs(dx) - 10 - (y - 58) * 0.3) < 0.5 });
      p.ball(0, 69.6, 4, 4, "gold"); p.ball(0, 69.6, 2.2, 2.2, "ermine", { flat: true });
      p.belt("gold", 75);
      for (const x of [-11, -5.5, 0, 5.5, 11]) p.ball(x, 77, 2.4, 2.4, x % 2 ? "ermine" : "ember", { flat: true });
      p.sweep(0.4);
      p.twinkle([[0, 66], [32, 46], [-20, 78]]);
    }, { wear: { sleeves: "glow", legs: "blueberry", gloves: "candy" } }],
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
  ...costume("uncommon", {
    clothes: ["Fishmonger’s Ice Apron", (p) => {
      // Goes with the Catch of the Day Cap.
      p.body("olive", 84);
      p.add((dx, y) => y > 60 && y < 86.5 && Math.abs(dx) < (y < 69 ? 10.4 : 15.8), "sky", { cy: 70, rx: 17, ry: 22 });
      p.pair((dx, y) => Math.abs(dx - 9) < 1.9 && y > 57 && y < 64, "navy", { flat: true });
      // A crate of ice with three fish that have not given up.
      for (const [x, cloth, lean] of [[-9, "iron", -0.12], [0, "melon", 0], [9, "chrome", 0.12]]) {
        p.add((dx, y) => oval(dx - (72 - y) * lean, y, x, 70, 3.8, 6.4), cloth, { cx: x, cy: 68, rx: 5, ry: 7, shine: false });
        p.dots([[x - 2, 67], [x - 1, 67], [x - 2, 68], [x - 1, 68]], "#fffdf2"); p.dots([[x - 1, 68]], INK); p.dots([[x, 71], [x + 1, 70]], INK);
      }
      p.add((dx, y) => Math.abs(dx) < 16.8 && y > 74 && y < 85, "toast", { flat: true, lines: (dx, y) => Math.floor(y) === 80 });
      for (const x of [-13, -8, -3, 2, 7, 12]) p.block(x - 2.4, 71.4 + (mod(x, 3) ? 1 : 0), x + 2.4, 76.4, "ice");
      p.block(-5, 78, 5, 84, "lemon"); p.art(["r.r", ".r.", "r.r"], 40, 80, COLORS);
    }, { wear: { sleeves: "olive", legs: "olive", gloves: "leather" } }],
  }),
];
