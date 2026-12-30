// Haunted Kitchen: friendly things that go bump in the pantry.
import { COLORS, INK, THEMES, costume, eyes, face, mod, oval, robe, themed, torso, wide } from "../costume-kit.mjs";

Object.assign(THEMES, {
  wraps: { label: "Wraps", cell: (x, y) => (mod(y + Math.round(Math.sin(x * 0.12 + Math.floor(y / 5)) * 1.5), 5) === 0 ? ["#a8977a", "#8a7a60"] : null) },
  pumpkin: { label: "Pumpkin", cell: (x, y) => { const d = Math.abs(x + 0.5 - 40); return [7, 8, 18, 19].includes(Math.floor(d + Math.sin(y * 0.07) * 1.5)) ? ["#c4581e", "#97401a"] : null; } },
});
const FANGS = [[-5, 53], [-5, 54], [-4, 53], [3, 53], [4, 53], [4, 54]];

export default [
  ...costume("common", {
    hat: ["Bedsheet Ghost Hood", (p) => {
      p.hood("ermine", { open: eyes(5.4, 6.6), rx: 31, top: 3, bottom: 64, lines: (dx, y) => (Math.abs(dx - 20) < 0.5 || Math.abs(dx + 23) < 0.5) && y > 50 });
      p.dots([[-3, 53], [-2, 54], [-1, 54], [0, 54], [1, 54], [2, 53], [-22, 58], [-21, 58]], INK);
    }],
    clothes: ["Bedsheet Ghost Sheet", (p) => {
      p.add((dx, y) => y > 57 && Math.abs(dx) < 17 + (y - 60) * 0.2 && y < 83 + Math.sin(dx * 0.75) * 2.6, "ermine", { cy: 68, rx: 22, ry: 32, shine: false, lines: (dx, y) => y > 68 && mod(Math.floor(dx + 40), 9) === 4 });
    }, { wear: { sleeves: "ermine", legs: "bone", gloves: "ermine" } }],
  }),
  ...costume("common", {
    hat: ["Patchwork Witch’s Hat", (p) => {
      p.wizard("soot", { lean: -13, sash: "tangerine" });
      p.add((dx, y) => Math.abs(dx) < 5 && y > 15 && y < 23.5 && !(Math.abs(dx) < 2 && y > 18 && y < 21), "lemon", { flat: true });
      p.block(3, 5, 10, 12, "plum");
    }],
    clothes: ["Patchwork Witch’s Dress", (p) => {
      p.robe("soot");
      p.block(-14, 78, -7, 85, "plum");
      p.block(5, 65, 12, 71.5, "tangerine");
      p.dots([[-15, 80], [-15, 82], [-7, 80], [-7, 82], [4, 67], [12, 68], [7, 71], [9, 71]], COLORS.w);
      p.collar("plum", 67);
      p.belt("tangerine", 74);
    }, { wear: { sleeves: "plum", legs: "tangerine" } }],
  }),
  ...costume("uncommon", {
    hat: ["Pumpkin Head", (p) => {
      p.add((dx, y) => y > -4 && y < 10 && Math.abs(dx - (4 - y) * 0.5) < 3.4, "basil", { flat: true });
      const cut = (dx, y) => { const d = Math.abs(dx); return eyes(7.4, 6)(dx, y) || (d < 12.5 && y > 51.5 && y < 57 - d * 0.12 && !(mod(Math.floor(d), 6) === 3 && y < 54)); };
      p.add((dx, y) => (oval(dx, y, 0, 35, 34, 29, 2.3) || oval(Math.abs(dx), y, 12, 34, 18, 30, 2.2)) && y < 64 && !cut(dx, y), themed("tiger", "pumpkin"), { cy: 33, rx: 35, ry: 32 });
    }],
    clothes: ["Pumpkin Vine Vest", (p) => {
      p.body("cocoa", 86);
      p.coat("forest", (y) => 3 + Math.abs(y - 72) * 0.25, 83);
      for (const [x, y] of [[-11, 66], [11, 71], [-10, 77], [9, 80]]) p.art(["ee.", "eEe", ".Ee"], 40 + x, y, COLORS, true);
      p.ball(0, 73, 4.4, 4, "tiger");
      p.art(["E"], 40, 68, COLORS);
    }, { wear: { sleeves: "tiger", legs: "cocoa" } }],
  }),
  ...costume("uncommon", {
    hat: ["Mummy Wraps", (p) => {
      p.add((dx, y) => { const t = (y - 8) / 10; return dx > 24 && dx < 38 && Math.abs(y - 12 - Math.sin(dx * 0.35) * 2.4) < 2.4 && t < 2; }, "bone", { flat: true });
      p.hood(themed("bone", "wraps"), { open: (dx, y) => Math.abs(dx) < 21 && y > 33 + dx * 0.06 && y < 49 + dx * 0.05, rx: 29.5, top: 6, bottom: 63 });
    }],
    clothes: ["Mummy Bandages", (p) => {
      p.body(themed("bone", "wraps"), 86.5);
      p.add((dx, y) => dx > 8 && dx < 11.5 && y > 74 && y < 87, "bone", { flat: true });
      p.art([".g.", "gcg", ".g."], 40, 66, COLORS, true);
    }, { wear: { sleeves: "bone", legs: "bone", gloves: "bone" } }],
  }),
  ...costume("uncommon", {
    hat: ["Werewolf Hood", (p) => {
      p.pair((dx, y) => y > -4 && y < 18 && Math.abs(dx - 20) < (y + 4) * 0.5, "iron", { cx: 20, cy: 6, rx: 10, ry: 14, shine: false });
      p.pair((dx, y) => y > 3 && y < 16 && Math.abs(dx - 20) < (y - 2) * 0.32, "candy", { flat: true });
      p.add((dx, y) => !face()(dx, y) && y > 6 && y < 65 && Math.abs(dx) < 30 * Math.sqrt(Math.max(0, 1 - Math.abs((y - 37) / 32) ** 2.6)) + (mod(Math.floor(y), 6) < 3 ? 2.4 : 0), "iron", { cy: 34, rx: 32, ry: 34 });
      p.pair((dx, y) => dx < 6 && y > 13 && y < 21 && Math.abs(dx - 4) < 2 + (y - 13) * 0.2, "iron", { flat: true });
      p.pair((dx, y) => y > 59 && y < 66 && Math.abs(dx - 8) < 3 - Math.max(0, y - 60) * 0.5, "linen", { flat: true });
    }],
    clothes: ["Werewolf’s Torn Flannel", (p) => {
      p.body("iron", 86);
      p.coat(themed("ember", "lumberjack"), (y) => 4 + Math.abs(y - 74) * 0.25, 82);
      p.trousers("suit", 78.5);
      for (const [x, y] of [[-3, 65], [1, 67], [-1, 71], [2, 74], [-3, 75]]) p.dots([[x, y], [x + 1, y + 1]], "#c9d3dc");
    }, { wear: { sleeves: "ember", legs: "suit", gloves: "iron" } }],
  }),
  ...costume("rare", {
    hat: ["Skeleton Mask", (p) => {
      p.add((dx, y) => ((oval(dx, y, 0, 33, 30.5, 28, 2.4) && y < 52) || (Math.abs(dx) < 19 && y > 45 && y < 63)) && !eyes(8.4, 8)(dx, y), "bone", { cy: 32, rx: 32, ry: 34 });
      p.fill((dx, y) => { const d = Math.hypot((Math.abs(dx) - 10.2) / 9.6, (y - 40.5) / 9.2); return d < 1 && !eyes(8.4, 8)(dx, y); }, INK);
      p.fill((dx, y) => Math.abs(dx) > 0.6 && Math.abs(dx) < 3.4 && y > 48 && y < 52 && Math.abs(dx) < (y - 47) * 0.9, INK);
      p.fill((dx, y) => y > 55 && y < 61 && Math.abs(dx) < 15 && (mod(Math.floor(dx + 40), 5) === 0 || Math.abs(y - 58) < 0.6), INK);
      p.fill((dx, y) => [[8, 14], [9, 15], [9, 16], [10, 17], [9, 18], [10, 19], [11, 18]].some(([a, b]) => Math.floor(dx) === a && Math.floor(y) === b), INK);
    }],
    clothes: ["Skeleton Suit", (p) => {
      p.body(themed("coal", "ribs"), 80);
      p.trousers("coal", 78);
      p.add((dx, y) => (dx / 9) ** 2 + ((y - 79) / 3.6) ** 2 < 1, "bone", { flat: true });
      p.pair((dx, y) => Math.abs(dx - 8) < 1.9 && y > 81 && y < 87, "bone", { flat: true });
    }, { wear: { sleeves: "coal", legs: "coal", gloves: "bone" } }],
  }),
  ...costume("rare", {
    hat: ["Midnight Reaper’s Hood", (p) => {
      const shadow = (dx, y) => oval(dx, y, 0, 42, 21.5, 20, 2.2);
      p.add((dx, y) => (oval(dx, y, 0, 36, 31, 32, 2.3) || (y < 14 && y > -4 && Math.abs(dx) < (y + 4) * 0.9)) && y < 65, "violet", { cy: 33, rx: 32, ry: 35 });
      p.add(shadow, "coal", { cy: 42, rx: 24, ry: 22, shine: false });
      p.pair((dx, y) => oval(dx, y, 9.4, 41, 4.6, 5.4), "glow", { flat: true });
      p.dots([[-10, 39], [8, 39]], "#ffffff");
      p.fill((dx, y) => Math.abs(dx) < 5.5 && y > 51 - Math.abs(dx) * 0.3 && y < 53 - Math.abs(dx) * 0.3, "#23a88a");
    }],
    clothes: ["Midnight Reaper’s Robe", (p) => {
      p.cape("coal");
      p.robe("violet", { lines: (dx, y) => y > 74 && mod(Math.floor(dx + 40), 8) === 3 });
      p.belt("bone", 74.5);
      // A lantern hangs from the belt.
      p.block(-3.4, 77, 3.4, 85, "gold");
      p.fill((dx, y) => Math.abs(dx) < 2 && y > 79 && y < 83, "#d6ffee");
    }, { wear: { sleeves: "violet", legs: "coal", gloves: "bone" } }],
  }),
  ...costume("legendary", {
    hat: ["Vampire Count’s Collar", (p) => {
      // The collar stands behind the cheeks; the hair is slicked to a point.
      p.pair((dx, y) => dx > 21 && dx < 27 + (62 - y) * 0.42 && y > 34 + (38 - dx) * 0.9 && y < 65 && !face(0.6)(dx, y), "coal", { cx: 28, cy: 48, rx: 10, ry: 18, shine: false });
      p.pair((dx, y) => dx > 23 && dx < 24.6 + (62 - y) * 0.4 && y > 38.5 + (38 - dx) * 0.9 && y < 63 && !face(2.4)(dx, y), "velvet", { flat: true });
      p.add((dx, y) => oval(dx, y, 0, 28, 28.5, 24, 2.3) && y < 23 + Math.abs(Math.abs(dx) - 13) * 0.7 + (Math.abs(dx) < 4 ? 4 - Math.abs(dx) : 0) && y < 36, "coal", { cy: 20, rx: 30, ry: 22, lines: (dx, y) => Math.abs(Math.abs(dx) - 11 - (20 - y) * -0.3) < 0.5 && y < 20 });
      p.dots(FANGS, "#ffffff");
      p.art(["k.....k", "kk.k.kk", "kkkkkkk", ".kk.kk."], 40, 1, { ...COLORS, k: "#8a4fc0" }, true);
    }],
    clothes: ["Vampire Count’s Cape", (p) => {
      p.cape("velvet");
      p.pair((dx, y) => dx > 16 && dx < 24 + (y - 62) * 0.24 && y > 62 && y < 87, "coal", { cx: 22, cy: 70, rx: 9, ry: 24, shine: false });
      p.body("linen", 82);
      p.coat("coal", (y) => 5 - Math.max(0, y - 70) * 0.2, 82);
      p.trousers("coal", 79);
      p.add((dx, y) => y > 58 && y < 76 && Math.abs(dx) < 4.2 - Math.abs(y - 67) * 0.12, "linen", { flat: true, lines: (dx, y) => mod(Math.floor(y), 4) === 0 });
      p.pair((dx, y) => y > 65 && y < 80 && Math.abs(dx - 9) < 3.4 - Math.max(0, y - 74) * 0.4, "velvet", { flat: true });
      p.ball(0, 66.5, 3.6, 3.6, "gold");
      p.dots([[-1, 66], [0, 66], [-1, 67], [0, 67]], COLORS.r);
    }, { wear: { sleeves: "coal", legs: "coal", gloves: "linen" } }],
  }),
];
