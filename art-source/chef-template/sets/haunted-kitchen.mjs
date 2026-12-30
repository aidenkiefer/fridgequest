// Haunted Kitchen: friendly things that go bump in the pantry.
import { COLORS, costume, face, horn, INK, mod, oval, robe, themed, THEMES, torso } from "../costume-kit.mjs";

const PATCHES = [["#7a45a8", "#552c7c"], ["#ff8a2b", "#cc5a24"], ["#3f7a45", "#2a5636"], ["#b5263f", "#7f1a35"], ["#46308a", "#2e1f60"]];
Object.assign(THEMES, {
  pumpkin: { label: "Pumpkin", cell: (x, y) => { const d = Math.abs(x + 0.5 - 40); return [7, 8, 18, 19].includes(Math.floor(d + Math.sin(y * 0.07) * 1.5)) ? ["#c4581e", "#97401a"] : null; } },
  patchwork: { label: "Patchwork", cell(x, y) { const [u, v] = [mod(x, 8), mod(y, 8)]; if ((u === 0 && v % 3 !== 1) || (v === 0 && u % 3 !== 1)) return ["#fff0c4", "#c9b890"]; return PATCHES[mod(Math.floor(x / 8) * 2 + Math.floor(y / 8) * 3, 5)]; } },
});

export default [
  ...costume("uncommon", {
    hat: ["Patchwork Witch’s Hat", (p) => {
      p.wizard(themed("soot", "patchwork"), { lean: -13, brim: "soot", sash: "tangerine" });
      p.add((dx, y) => Math.abs(dx) < 5 && y > 15 && y < 23.5 && !(Math.abs(dx) < 2 && y > 18 && y < 21), "lemon", { flat: true });
      // A spider hangs from the brim.
      p.fill((dx, y) => Math.floor(dx) === 34 && y > 28 && y < 38, "#a89ab8");
      p.art(["k.kkk.k", ".kvvvk.", "kvyvyvk", ".kvvvk.", "k.kkk.k"], 74, 37, COLORS);
    }],
    clothes: ["Patchwork Witch’s Dress", (p) => {
      p.robe("soot");
      p.add((dx, y) => robe(dx, y) && y > 72, themed("soot", "patchwork"), { cy: 78, rx: 20, ry: 20, shine: false });
      p.collar("purple", 67);
      p.belt("tangerine", 71);
      p.ball(0, 73, 3, 3, "gold", { flat: true });
      // Potion bottles hang from the belt.
      for (const [x, cloth] of [[-9, "slime"], [9, "candy"]]) { p.block(x - 1.6, 74, x + 1.6, 78, "bone"); p.ball(x, 80, 3.6, 3.6, cloth); }
    }, { wear: { sleeves: "purple", legs: "tangerine" } }],
  }),
  ...costume("uncommon", {
    hat: ["Jack-o’-Lantern Head", (p) => {
      p.add((dx, y) => y > -6 && y < 10 && Math.abs(dx - (4 - y) * 0.5) < 3.6, "forest", { flat: true });
      p.add((dx, y) => (oval(dx, y, 0, 35, 34, 29, 2.3) || oval(Math.abs(dx), y, 12, 34, 18, 30, 2.2)) && y < 64, themed("tiger", "pumpkin"), { cy: 33, rx: 35, ry: 32 });
      // The carved face glows from a candle inside.
      const eye = (dx, y, grow = 0) => y > 31 - grow && y < 44 + grow && Math.abs(Math.abs(dx) - 12.5) < (y - 30 + grow) * 0.62;
      const grin = (dx, y) => {
        const d = Math.abs(dx);
        const teeth = (d > 5 && d < 9.4 && y < 54) || (d < 2.6 && y > 56.5) || (d > 11.4 && d < 14.4 && y > 54.5);
        return d < 19.5 && y > 50.5 - (d / 19) ** 2 * 3.5 && y < 61 - (d / 19) ** 2 * 11 && !teeth;
      };
      p.add((dx, y) => eye(dx, y) || grin(dx, y) || (Math.abs(dx) < (y - 44) * 0.7 && y < 48.6), "lemon", { flat: true });
      p.fill((dx, y) => (eye(dx, y, -1) && y > 40) || (grin(dx, y) && grin(dx, y + 1.4) && grin(dx - 1, y) && grin(dx + 1, y) && y > 56), "#ff9a4a", "#e2712c");
      p.fill((dx, y) => (Math.floor(Math.abs(Math.abs(dx) - 12.5)) < 1 && y > 36 && y < 39), "#ffffff");
      // Curling vine and leaves around the stem.
      p.rod((grow) => horn([3, 6], [22, -8], [21, 6], 2.4 + grow, 2.2 + grow), "forest");
      p.art(["..ee..", "eeeeee", ".eEEe.", "eeEeee", "..EE.."], 27, 5, COLORS, true);
    }],
    clothes: ["Pumpkin Vine Vest", (p) => {
      p.body(themed("tiger", "pumpkin"), 86);
      p.coat("forest", (y) => 3 + Math.abs(y - 72) * 0.3, 83);
      for (const [x, y] of [[-11, 65], [11, 70], [-10, 76], [9, 80]]) p.art([".e.e.", "eeeee", ".eEe.", "..E.."], 40 + x, y, COLORS, true);
      // A leafy ruff, and a small lantern in hand.
      for (let i = -2; i <= 2; i += 1) p.add((dx, y) => y > 58 && oval(dx, y, i * 6.4, 63, 4.2, 5), "forest", { cx: i * 6.4, cy: 62, rx: 5, ry: 6 });
      p.pole([-25, 72], [-32, 70], "iron", 1.8);
      p.ball(-32.5, 78, 6.4, 6, "tiger");
      p.dots([[-35, 76], [-31, 76], [-36, 79], [-35, 80], [-34, 79], [-33, 80], [-32, 79], [-31, 80], [-30, 79]], COLORS.l);
    }, { wear: { sleeves: "tiger", legs: "cocoa" } }],
  }),
  ...costume("rare", {
    hat: ["Candlelit Skull", (p) => {
      p.add((dx, y) => (oval(dx, y, 0, 35, 30.5, 24, 2.4) && y < 53) || (Math.abs(dx) < 18 && y > 46 && y < 63.5), "bone", { cy: 34, rx: 32, ry: 32, shine: false });
      p.fill((dx, y) => Math.hypot((Math.abs(dx) - 11) / 8.6, (y - 40) / 8.4) < 1, INK);
      p.fill((dx, y) => Math.hypot((Math.abs(dx) - 10.6) / 3.8, (y - 41) / 3.8) < 1, "#ff9a4a");
      p.fill((dx, y) => Math.hypot((Math.abs(dx) - 10.6) / 2.4, (y - 41) / 2.4) < 1, "#ffe48a");
      p.fill((dx, y) => Math.abs(dx) > 0.6 && Math.abs(dx) < 3.6 && y > 47 && y < 52 && Math.abs(dx) < (y - 46) * 0.9, INK);
      p.fill((dx, y) => y > 54.6 && y < 61 && Math.abs(dx) < 14.6 && (mod(Math.floor(dx + 40), 5) === 0 || Math.abs(y - 57.6) < 0.6), INK);
      p.fill((dx, y) => [[18, 25], [19, 26], [18, 27], [19, 28], [20, 29], [19, 30]].some(([a, b]) => Math.floor(dx) === a && Math.floor(y) === b), INK);
      // Top hat, with candles melting over the brim.
      p.add((dx, y) => y > -6 && y < 16 && Math.abs(dx) < 15.6 + Math.abs(y - 8) * 0.14, "coal", { cy: 4, rx: 18, ry: 14 });
      p.block(-17, 7.5, 17, 13, "velvet");
      p.add((dx, y) => oval(dx, y, 0, 16, 32, 5, 2.4), "coal", { cy: 15, rx: 33, ry: 6 });
      for (const [x, top] of [[-24, 4], [24, 1]]) {
        p.add((dx, y) => (Math.abs(dx - x) < 3.8 && y > top && y < 16) || (Math.abs(dx - x + 2) < 1.8 && y > 12 && y < 20.5), "cream", { flat: true });
        p.add((dx, y) => oval(dx, y, x, top - 3, 2.8, 3.8), "lemon", { flat: true });
        p.dots([[x - 1, top - 3], [x, top - 3], [x - 1, top - 2], [x, top - 2]], COLORS.o);
      }
    }],
    clothes: ["Skeleton Butler’s Tailcoat", (p) => {
      p.body(themed("coal", "ribs"), 80);
      p.trousers("soot", 78);
      p.coat("purple", (y) => 7 + Math.max(0, y - 74) * 0.5, 86.5);
      p.pair((dx, y) => y > 58 && y < 74 && Math.abs(dx - 9.4 + (y - 60) * 0.12) < 2.2, "velvet", { flat: true });
      p.pair((dx, y) => dx > 0 && dx < 7 && Math.abs(y - 65) < 1 + dx * 0.55, "ermine", { flat: true });
      // Dinner is served, under a silver dome.
      p.add((dx, y) => oval(dx, y, 30, 74, 8.4, 9.4) && y < 74.5, "chrome", { cx: 30, cy: 70, rx: 10, ry: 10 });
      p.ball(30, 64, 2.2, 2.2, "gold", { flat: true });
      p.block(19, 73.5, 40, 78, "chrome");
    }, { wear: { sleeves: "purple", legs: "soot", gloves: "bone" } }],
  }),
  ...costume("legendary", {
    hat: ["Midnight Reaper’s Hood", (p) => {
      p.add((dx, y) => (oval(dx, y, 0, 36, 31, 32, 2.3) || (y < 14 && y > -4 && Math.abs(dx) < (y + 4) * 0.9)) && y < 65, "violet", { cy: 33, rx: 32, ry: 35, lines: (dx, y) => Math.abs(Math.hypot(dx / 28.6, (y - 38) / 27) - 1) < 0.02 });
      p.add((dx, y) => oval(dx, y, 0, 42, 21.5, 20, 2.2), "coal", { cy: 42, rx: 24, ry: 22, shine: false });
      p.pair((dx, y) => oval(dx, y, 9.4, 41, 4.6, 5.4), "glow", { flat: true });
      p.dots([[-10, 39], [8, 39]], "#ffffff");
      p.fill((dx, y) => Math.abs(dx) < 5.5 && y > 51 - Math.abs(dx) * 0.3 && y < 53 - Math.abs(dx) * 0.3, "#23a88a");
      p.art([".www.", "wwwww", "wkwkw", "wwwww", ".w.w."], 40, 13, COLORS, true);
      p.dots([[-20, 18], [-24, 30], [21, 20], [25, 33], [-14, 10], [15, 9]], "#ffe48a");
    }],
    clothes: ["Midnight Reaper’s Robe", (p) => {
      // A scythe rests on one shoulder. A soul lantern hangs from the other hand.
      p.rod((grow) => horn([-36, 17], [-33, 1], [-10, 4], 4.4 + grow, 1.8 + grow), "chrome");
      p.pole([-36, 12], [-26, 87], "leather", 2.1);
      p.cape("coal");
      p.add((dx, y) => robe(dx, y) && y < 84.4 + Math.sin(dx * 1.3) * 2, "violet", { cy: 70, rx: 19, ry: 34, shine: false, lines: (dx, y) => y > 76 && mod(Math.floor(dx + 40), 8) === 3 });
      p.fill((dx, y) => Math.abs(dx) < 15 && Math.floor(y) === 74 + (mod(Math.floor(dx + 40), 4) < 2 ? 0 : 1), "#ecdcb4", "#b3a07a");
      p.dots([[-9, 68], [8, 80], [-11, 81], [10, 67], [3, 71]], "#ffe48a");
      p.pole([25, 73], [32, 71], "iron", 1.7);
      p.block(26, 72, 38, 86, "gold");
      p.fill((dx, y) => dx > 28 && dx < 36 && y > 75 && y < 84, "#154f50");
      p.art(["..c.", ".cc.", "cwwc", "cwwc", ".cc."], 72, 77, COLORS);
    }, { wear: { sleeves: "violet", legs: "coal", gloves: "bone" } }],
  }),
  ...costume("legendary", {
    hat: ["Vampire Count’s Collar", (p) => {
      p.pair((dx, y) => dx > 21 && dx < 27 + (62 - y) * 0.42 && y > 34 + (38 - dx) * 0.9 && y < 65 && !face(0.6)(dx, y), "coal", { cx: 28, cy: 48, rx: 10, ry: 18, shine: false });
      p.pair((dx, y) => dx > 23 && dx < 24.6 + (62 - y) * 0.4 && y > 38.5 + (38 - dx) * 0.9 && y < 63 && !face(2.4)(dx, y), "velvet", { flat: true });
      // Hair slicked back to a point, under a golden bat.
      p.add((dx, y) => oval(dx, y, 0, 28, 28.5, 24, 2.3) && y < 23 + Math.abs(Math.abs(dx) - 13) * 0.7 + (Math.abs(dx) < 4 ? 4 - Math.abs(dx) : 0) && y < 36, "coal", { cy: 20, rx: 30, ry: 22, lines: (dx, y) => Math.abs(Math.abs(dx) - 21 + (20 - y) * 0.5) < 0.5 && y < 22 });
      p.add((dx, y) => { const d = Math.abs(dx); const top = d < 4 ? 5 : 7.4 - Math.max(0, d - 12) * 0.9; return d < 21 && y > top && y < 18 - d * 0.42 - Math.abs(Math.sin(d * 0.52)) * -2.2; }, "gold", { cy: 10, rx: 23, ry: 9, lines: (dx, y) => y > 9 && (Math.abs(Math.abs(dx) - 9) < 0.5 || Math.abs(Math.abs(dx) - 15) < 0.5) });
      p.add((dx, y) => y > 1 && y < 7 && Math.abs(Math.abs(dx) - 3) < (y - 1) * 0.5, "gold", { flat: true });
      p.dots([[-3, 8], [2, 8]], COLORS.r);
      p.ball(0, 14, 3, 3.4, "velvet");
      p.dots([[-5, 53], [-5, 54], [-4, 53], [3, 53], [4, 53], [4, 54]], "#ffffff");
    }],
    clothes: ["Vampire Count’s Cape", (p) => {
      // Batwing hem, crimson lining, and a goblet of tomato juice.
      const wing = (dx, y) => y > 60 && Math.abs(dx) < 24 + (y - 62) * 0.62 && y < 87 - Math.abs(Math.sin(dx * 0.34)) * 4;
      p.add(wing, "coal", { cy: 70, rx: 34, ry: 26, shine: false });
      p.pair((dx, y) => wing(dx + 2.6, y + 2.2) && wing(dx, y + 2.2) && dx > 14 && y > 64, "velvet", { flat: true, lines: (dx, y) => Math.abs(Math.abs(dx) - 27 - (y - 75) * 0.3) < 0.5 });
      p.body(themed("velvet", "brocade"), 82);
      p.trousers("coal", 80);
      p.coat("coal", (y) => 8 - Math.max(0, y - 72) * 0.1, 84);
      p.pair((dx, y) => torso(83)(dx, y) && y > 60 && Math.abs(dx - 8.6) < 1.7, "gold", { flat: true });
      p.add((dx, y) => y > 58 && y < 76 && Math.abs(dx) < 5 - Math.abs(y - 68) * 0.16, "ermine", { flat: true, lines: (dx, y) => mod(Math.floor(y), 4) === 0 });
      p.ball(0, 66.5, 3.8, 3.8, "gold");
      p.dots([[-1, 66], [0, 66], [-1, 67], [0, 67]], COLORS.r);
      p.belt("gold", 76.5);
      p.pole([29, 70], [29, 80], "gold", 1.8);
      p.block(24.6, 79, 33.4, 82.4, "gold");
      p.add((dx, y) => y > 60 && oval(dx, y, 29, 61, 6.6, 10.4), "gold", { cx: 29, cy: 64, rx: 8, ry: 10 });
      p.fill((dx, y) => Math.abs(dx - 29) < 4.8 && y > 61 && y < 63.4, COLORS.r);
    }, { wear: { sleeves: "coal", legs: "coal", gloves: "ermine" } }],
  }),
];
