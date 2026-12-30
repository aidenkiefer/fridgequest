// Mystical: schools of magic and the creatures they study.
import { COLORS, costume, face, horn, INK, mod, oval, robe, sway, themed, THEMES, turn } from "../costume-kit.mjs";
import { motes } from "./motion.mjs";
import "./space-explorer.mjs"; // registers the star and nebula cloth

const FLAKE = ["..w..", "w.w.w", ".www.", "w.w.w", "..w.."];
Object.assign(THEMES, {
  snow: { label: "Snowflakes", cell(x, y) { const k = FLAKE[mod(y, 9)]?.[mod(x + (mod(Math.floor(y / 9), 2) ? 5 : 0), 10)]; return k === "w" ? ["#ffffff", "#cfe6f0"] : null; } },
  dragonScale: { label: "Dragon Scale", cell(x, y) { const [u, v] = [Math.abs(mod(x + (mod(Math.floor(y / 4), 2) ? 3 : 0), 6) - 2.5), mod(y, 4)]; return u + v > 3.6 && v > 1 ? ["#2f7a4c", "#235c3a"] : null; } },
  feathers: { label: "Feathers", cell(x, y, box) { const [u, v] = [Math.abs(mod(x + (mod(Math.floor(y / 6), 2) ? 4 : 0), 8) - 3.5), mod(y, 6)]; const t = (y - box.t) / (box.b - box.t); return u > 3.6 - Math.max(0, v - 2) * 0.9 ? ["#9c2a2a", "#7a1f28"] : v > 3 ? (t > 0.5 ? ["#ffd44f", "#e09a2c"] : ["#ff8a2b", "#cc5a24"]) : null; } },
  runes: { label: "Runes", cell(x, y) { const rows = ["g.g", ".g.", "ggg", ".g."]; const flip = mod(Math.floor(y / 9), 2); const k = rows[mod(y, 9)]?.[mod(x + (flip ? 5 : 0), 10) - 3]; return k === "g" ? ["#d870ff", "#a03cd0"] : null; } },
});
const RAINBOW = ["berry", "tangerine", "lemon", "basil", "sky", "plum"];
const flame = (x, tip, base, width) => (dx, y) => y > tip && y < base && Math.abs(dx - x - Math.sin((base - y) * 0.35) * 1.6) < width * Math.min(1, ((y - tip) / (base - tip)) * 1.7);

export default [
  ...costume("uncommon", {
    hat: ["Apprentice’s Hat", (p) => {
      p.wizard("plum", { lean: 14, sash: "cocoa" });
      p.block(-9, 6, -2, 13, "mint");
    }],
    clothes: ["Apprentice’s Robe", (p) => {
      p.robe("plum", { lines: (dx, y) => Math.abs(dx) < 0.5 && y > 66 });
      p.collar("cream", 67);
      p.belt("cocoa", 75);
      p.block(5, 76.5, 11, 83, "cocoa");
      p.art(["ww", "ss"], 49, 77, COLORS);
    }, { wear: { sleeves: "plum", legs: "cocoa" } }],
  }),
  ...costume("uncommon", {
    hat: ["Herbalist’s Flower Crown", (p) => {
      const arc = (dx) => 36 - Math.sqrt(Math.max(0, 1 - (dx / 31) ** 2)) * 18;
      p.add((dx, y) => Math.abs(dx) < 28 && Math.abs(y - arc(dx)) < 2.4, "forest", { flat: true });
      for (const [x, color] of [[-25, "lemon"], [-14, "melon"], [14, "sky"], [25, "lemon"], [0, "plum"]]) {
        const y = arc(x);
        p.add((dx, v) => [0, 1, 2, 3, 4].some((i) => Math.hypot(dx - x - 3.4 * Math.sin(i * 1.257), v - y + 3.4 * Math.cos(i * 1.257)) < 2.9), color, { cx: x, cy: y, rx: 7, ry: 7, shine: false });
        p.dots([[x - 1, y - 1], [x, y - 1], [x - 1, y], [x, y]], color === "lemon" ? COLORS.o : COLORS.y);
      }
    }, { open: true }],
    clothes: ["Herbalist’s Cloak", (p) => {
      p.cape("basil");
      p.robe("bone");
      p.pair((dx, y) => robe(dx, y) && dx > Math.min(12, 2 + Math.max(0, y - 66) * 0.8), "basil", { cx: 10, cy: 68, rx: 12, ry: 24, shine: false });
      p.belt("leather", 76);
      p.art(["E.e.E", ".EeE.", "..e..", ".nnn."], 40, 72, COLORS, true);
      p.ball(0, 65, 2.8, 2.8, "lemon");
    }, { wear: { sleeves: "bone", legs: "olive" } }],
  }),
  ...costume("uncommon", {
    hat: ["Fire Mage’s Flame Crown", (p) => {
      for (const [x, tip] of [[-22, 6], [22, 6], [-12, 0], [12, 0], [0, -5]]) {
        p.add(flame(x, tip, 25, 7.4), "ember", { cx: x, cy: 16, rx: 8, ry: 14, shine: false });
      }
      for (const [x, tip] of [[-22, 13], [22, 13], [-12, 9], [12, 9], [0, 5]]) p.fill(flame(x, tip, 24, 4.6), "#ff8a2b", "#ff8a2b");
      for (const [x, tip] of [[-12, 15], [12, 15], [0, 12]]) p.fill(flame(x, tip, 24, 2.6), "#ffd44f");
      p.band("gold", 21, 27.5, 28);
      p.ball(0, 24, 3.6, 3.6, "ember");
    }],
    clothes: ["Fire Mage’s Robe", (p) => {
      p.robe(themed("burgundy", "flames"));
      p.add((dx, y) => y > 57 && y < 70 - Math.abs(dx) * 0.7 && Math.abs(dx) < 13, "gold", { flat: true });
      p.ball(0, 66, 3, 3, "ember");
      p.belt("gold", 74.5);
    }, { wear: { sleeves: "burgundy", legs: "burgundy", gloves: "ember" } }],
  }),
  ...costume("uncommon", {
    hat: ["Frost Mage’s Ice Crown", (p) => {
      for (const [x, tip, w] of [[-24, 7, 5], [24, 7, 5], [-13, 1, 6], [13, 1, 6], [0, -5, 7]]) p.add((dx, y) => { const u = Math.abs(dx - x - (24 - y) * x * 0.008); return y < 27 && y > tip && u < Math.min(w, (y - tip) * 0.8); }, "ice", { cx: x - 2, cy: 14, rx: w, ry: 14, shine: false, lines: (dx, y) => Math.abs(dx - x - (24 - y) * x * 0.008 - 1) < 0.5 && y > tip + 5 });
      p.band("chrome", 21, 27.5, 28);
      p.ball(0, 24, 3.6, 3.6, "blueberry");
    }],
    clothes: ["Frost Mage’s Robe", (p) => {
      p.cape("ice");
      p.robe(themed("blueberry", "snow"));
      p.add((dx, y) => y > 57 && y < 68 + Math.sin(dx * 1.3) * 0.9 - Math.abs(dx) * 0.2 && Math.abs(dx) < 16, "ermine", { cy: 62, rx: 18, ry: 10, shine: false });
      p.belt("chrome", 76);
      p.ball(0, 69, 3.2, 3.2, "ice");
    }, { wear: { sleeves: "blueberry", legs: "navy", gloves: "ice" } }],
  }),
  ...costume("uncommon", {
    hat: ["Moon Druid’s Antlers", (p) => {
      for (const side of [-1, 1]) for (const [a, b, c, r] of [[[13, 14], [22, 4], [27, -5], 3.2], [[20, 6], [30, 6], [35, 0], 2.6], [[17, 9], [13, 2], [14, -5], 2.4]]) p.add(horn(...[a, b, c].map(([x, y]) => [x * side, y]), r, 1.5), "toast", { flat: true });
      p.hood("teal", { rx: 30, top: 7 });
      p.add((dx, y) => oval(dx, y, 0, 15, 7.4, 7.4) && !oval(dx, y, 0, 11.6, 6, 5.8), "comb", { flat: true });
    }],
    clothes: ["Moon Druid’s Robe", (p) => {
      p.cape("teal");
      p.robe("bone");
      p.pair((dx, y) => robe(dx, y) && dx > 4.4, "teal", { cx: 10, cy: 68, rx: 12, ry: 26, shine: false });
      p.belt("leather", 76);
      [[0, 66.5, -1.4], [0, 73, 0], [0, 82.5, 1.4]].forEach(([x, y, cut]) => { p.ball(x, y, 2.9, 2.9, "comb", { flat: true }); if (cut) p.fill((dx, v) => oval(dx, v, x + cut, y, 1.5, 1.8), "#ece4cd"); });
    }, { wear: { sleeves: "teal", legs: "cocoa", gloves: "leather" } }],
  }),
  ...costume("uncommon", {
    hat: ["Unicorn Hood", (p) => {
      // The rainbow mane runs down one side.
      RAINBOW.forEach((color, i) => p.ball(14 + i * 3.6, 9 + i * i * 1.35, 7.4, 7, color, { shine: false }));
      p.pair((dx, y) => y > -1 && y < 18 && Math.abs(dx - 20) < (y + 1) * 0.42, "ermine", { flat: true });
      p.hood("ermine", { rx: 30, top: 6 });
      p.add((dx, y) => y > -6 && y < 17 && Math.abs(dx) < 1 + (y + 6) * 0.22, "gold", { cy: 8, rx: 6, ry: 14, lines: (dx, y) => mod(Math.floor(y + dx * 0.6), 5) === 0 });
      p.add((dx, y) => oval(dx, y, 0, 18, 9, 4.4), "candy", { flat: true });
    }],
    clothes: ["Unicorn Suit", (p) => {
      RAINBOW.forEach((color, i) => p.add((dx, y) => oval(dx, y, 19 + i * 1.8, 84 - i * 2.6, 5, 5), color, { flat: true }));
      p.body("ermine", 86.5);
      p.add((dx, y) => oval(dx, y, 0, 71, 9, 11) && y > 58, "candy", { cy: 69, rx: 11, ry: 13, shine: false });
      p.art([".y.", "yly", ".y."], 40, 69, COLORS, true);
    }, { wear: { sleeves: "ermine", legs: "ermine", gloves: "candy" } }],
  }),
  ...costume("rare", {
    hat: ["Phoenix Hood", (p) => {
      for (const [a, b, c, color] of [[[-6, 12], [-18, 0], [-14, -5], "ember"], [[6, 12], [18, 0], [24, -3], "ember"], [[0, 12], [2, 0], [10, -5], "tangerine"]]) p.add(horn(a, b, c, 5, 2), color, { cx: a[0], cy: 4, rx: 12, ry: 12, shine: false });
      p.pair((dx, y) => { const t = (dx - 24) / 14; return t > 0 && t < 1 && Math.abs(y - 44 + t * 12) < 6 * (1 - t); }, "tangerine", { cx: 30, cy: 40, rx: 9, ry: 8, shine: false });
      p.hood("ember", { rx: 30, top: 6 });
      p.add((dx, y) => !face()(dx, y) && face(3)(dx, y) && y < 62, "gold", { flat: true });
      p.add((dx, y) => y > 14 && y < 27 && Math.abs(dx) < 5.4 - Math.max(0, y - 19) * 0.6, "gold", { flat: true });
      p.pair((dx, y) => oval(dx, y, 11, 15, 2.8, 2.8), "coal", { flat: true });
    }],
    clothes: ["Phoenix Wings", (p) => {
      p.pair((dx, y) => dx > 12 && dx < 22 + Math.sin((y - 60) * 0.16) * 8 && y > 62 && y < 87 && y < 80 + (mod(Math.floor(dx), 5) < 3 ? 6 : 2), themed("ember", "feathers"), { cx: 20, cy: 72, rx: 14, ry: 18, shine: false });
      p.robe(themed("ember", "feathers"));
      p.add((dx, y) => y > 57 && y < 72 - Math.abs(dx) * 0.6 && Math.abs(dx) < 13, "gold", { cy: 64, rx: 14, ry: 12, shine: false });
      p.art(["..o..", ".oro.", "oryro", ".oro.", "..o.."], 40, 65, COLORS, true);
    }, { wear: { sleeves: "ember", legs: "gold", gloves: "gold" } }],
  }),
  ...costume("rare", {
    hat: ["Dragon Hood", (p) => {
      p.pair(horn([14, 12], [26, 4], [27, -5], 5, 1.8), "bone", { cx: 20, cy: 4, rx: 10, ry: 10, shine: false });
      p.pair((dx, y) => { const t = (dx - 25) / 12; return t > 0 && t < 1 && y > 34 - t * 5 && y < 50 - t * 10 - (mod(Math.floor(dx), 5) < 2 ? 2 : 0); }, "tangerine", { cx: 30, cy: 40, rx: 8, ry: 9, shine: false });
      p.hood(themed("basil", "dragonScale"), { rx: 30.5, top: 6 });
      for (const [y, r] of [[4, 4.4], [10, 4.8]]) p.add((dx, v) => v > y - 5 && v < y + 3 && Math.abs(dx) < (v - y + 5) * 0.7, "tangerine", { flat: true });
      p.pair((dx, y) => oval(dx, y, 13, 16, 5.4, 4.6), "lemon", { flat: true });
      p.pair((dx, y) => Math.abs(dx - 13) < 1.2 && Math.abs(y - 16) < 3, "coal", { flat: true });
      p.pair((dx, y) => y > 59 && y < 65 && Math.abs(dx - 10) < 2.6 - Math.max(0, y - 60) * 0.5, "linen", { flat: true });
    }],
    clothes: ["Dragon Suit", (p) => {
      p.pair((dx, y) => dx > 10 && dx < 32 && y > 64 + (dx - 10) * -0.15 && y < 80 - (mod(Math.floor(dx), 8) < 3 ? 4 : 0) - (dx - 16) * 0.2, "tangerine", { cx: 20, cy: 70, rx: 14, ry: 12, shine: false });
      p.body(themed("basil", "dragonScale"), 86.5);
      p.add((dx, y) => y > 58 && y < 84 && Math.abs(dx) < 8.4 - Math.max(0, y - 78) * 0.6, "comb", { cy: 70, rx: 10, ry: 16, shine: false, lines: (dx, y) => mod(Math.floor(y), 5) === 0 });
    }, { wear: { sleeves: "basil", legs: "basil", gloves: "comb" } }],
  }),
  ...costume("legendary", {
    hat: ["Starry Wizard’s Hat", (p) => {
      p.wizard(themed("space", "nebula"), { lean: 13, brim: themed("space", "stars"), sash: "gold" });
      p.art(["...y...", "..yyy..", "yylwlyy", ".yylyy.", ".yy.yy."], 40, 16, COLORS, true);
      p.add((dx, y) => oval(dx, y, 17, -1, 5, 5) && !oval(dx, y, 19.4, -2.4, 4, 4), "comb", { flat: true });
      p.twinkle([[0, 19], [17, 1], [-24, 25], [22, 26], [4, 8]], "#fff6cf");
    }],
    clothes: ["Starry Wizard’s Robe", (p) => {
      p.cape(themed("space", "stars"));
      p.robe(themed("space", "nebula"));
      p.pair((dx, y) => robe(dx, y) && y > 62 && Math.abs(dx - 3 - Math.max(0, y - 76) * 0.4) < 1.8, "gold", { flat: true });
      p.collar("gold", 69);
      p.belt("gold", 75);
      p.add((dx, y) => oval(dx, y, 0, 77, 4.6, 4.6) && !oval(dx, y, 2, 75.8, 3.4, 3.4), "comb", { flat: true });
      // A staff that holds a small star, and a spellbook.
      p.pole([26, 87], [31, 62], "leather", 2.1);
      p.rod((grow) => (dx, y) => Math.abs(Math.hypot(dx - 32, y - 54) - 6.4) < 1.6 + grow && !(y < 50 && Math.abs(dx - 32) < 3), "gold");
      p.art(["..y..", ".yly.", "ylwly", ".yly.", "..y.."], 72, 51, COLORS);
      p.add((dx, y) => dx > -39 && dx < -23 && y > 70 && y < 86, "violet", { flat: true });
      p.fill((dx, y) => dx > -37.4 && dx < -36 && y > 71 && y < 85, "#fff6da");
      p.art([".yy.", "yy..", "yy..", ".yy."], 10, 76, COLORS);
      p.fx.dots([[32 + Math.round(Math.cos(turn() * Math.PI * 2) * 9), 54 + Math.round(Math.sin(turn() * Math.PI * 2) * 9)], [32 - Math.round(Math.cos(turn() * Math.PI * 2) * 9), 54 - Math.round(Math.sin(turn() * Math.PI * 2) * 9)]], "#ffe48a");
      p.twinkle([[32, 53], [-9, 80], [-32, 77], [10, 66]], "#fff6cf");
    }, { wear: { sleeves: "space", legs: "space" } }],
  }),
  ...costume("legendary", {
    hat: ["Corrupted Wizard’s Hat", (p) => {
      p.wizard("coal", { lean: -14, brim: "coal", sash: "slime" });
      // A watching eye, and magic leaking through the cracks.
      p.add((dx, y) => (dx / 9) ** 2 + ((y - 18.5) / 5.6) ** 2 < 1, "slime", { flat: true });
      p.fill((dx, y) => ((dx - Math.round(sway() * 3)) / 1.8) ** 2 + ((y - 18.5) / 4.4) ** 2 < 1, INK);
      for (const crack of [[[-10, 12], [-9, 11], [-9, 10], [-8, 9], [-8, 8], [-9, 7]], [[6, 10], [5, 9], [5, 8], [4, 7], [5, 6]], [[-26, 24], [-25, 25], [-24, 25], [-23, 24], [-22, 25]], [[22, 25], [23, 24], [24, 25], [25, 25], [26, 24]]]) p.dots(crack, "#b8ff70");
      p.pair(horn([24, 27], [34, 30], [32, 38], 3, 1.4), "slime", { flat: true });
      motes(p, [[-34, 34], [34, 36], [-20, 4], [22, 8]], ["#7fe04a", "#d18cf0"], 14);
    }],
    clothes: ["Corrupted Wizard’s Robe", (p) => {
      p.cape("purple");
      p.robe(themed("coal", "runes"), { lines: (dx, y) => false });
      p.add((dx, y) => y > 57 && y < 70 - Math.abs(Math.abs(dx) - 8) * 0.9 && Math.abs(dx) < 16, "purple", { flat: true });
      p.belt("slime", 75);
      p.ball(0, 68, 3.8, 3.8, "slime");
      p.dots([[0, 66], [0, 67], [0, 68], [0, 69]], INK);
      // A twisted staff that grips a cracked crystal, and a watching tome.
      p.rod((grow) => (dx, y) => y > 58 && y < 87 && Math.abs(dx - 29 - Math.sin(y * 0.34) * 1.8) < 2 + grow, "coal");
      for (const side of [-1, 1]) p.rod((grow) => horn([31, 63], [32 + side * 8, 56], [32 + side * 3.4, 46], 2 + grow, 1.6 + grow), "coal");
      p.add((dx, y) => Math.abs(dx - 32) * 1.5 + Math.abs(y - 53) < 8, "slime", { flat: true });
      p.fill((dx, y) => Math.abs(dx - 31) < 0.8 && y > 49 && y < 55, "#e8ffc0");
      p.add((dx, y) => dx > -39 && dx < -23 && y > 70 && y < 86, "coal", { flat: true });
      p.add((dx, y) => (dx + 31) ** 2 / 30 + (y - 78) ** 2 / 11 < 1, "slime", { flat: true });
      p.fill((dx, y) => Math.abs(dx + 31 - Math.round(sway() * 2)) < 1 && Math.abs(y - 78) < 2.2, INK);
      motes(p, [[27, 52], [37, 54], [32, 48], [-34, 70], [-27, 70]], ["#7fe04a", "#d18cf0"], 13);
      p.twinkle([[32, 53], [0, 68]], "#e8ffc0");
    }, { wear: { sleeves: "coal", legs: "coal", gloves: "slime" } }],
  }),
];
