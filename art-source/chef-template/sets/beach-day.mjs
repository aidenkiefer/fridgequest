// Beach Day: joins the Tropical Shirts, Duck Ring, Coconut Top and Snorkel Set.
import { COLORS, costume, horn, INK, mod, oval, sway, themed, THEMES, torso, turn, wide } from "../costume-kit.mjs";
import "./legends.mjs"; // registers the ocean colors

Object.assign(THEMES, {
  sandGrain: { label: "Sand", cell: (x, y) => { const n = mod(x * 7 + y * 13 + x * y, 17); return n === 0 ? ["#c4955a", "#a87a45"] : n === 5 ? ["#fff6da", "#e4bd80"] : null; } },
  segments: { label: "Umbrella", cell: (x, y) => (mod(Math.floor((Math.atan2(y - 32, x + 0.5 - 40) / Math.PI) * 9 + 40), 2) ? ["#fffdf2", "#d9cdb8"] : null) },
  awning: { label: "Awning", cell: (x) => (mod(Math.floor((x - 38) / 4), 2) ? ["#e2492c", "#9c2a2a"] : null) },
});
const STAR = ["..y..", "yyyyy", ".yyy.", "yy.yy"];

Object.assign(THEMES, {
  swell: { label: "Swell", cell: (x, y) => (mod(Math.floor(x * 0.5 + y * 0.9 + Math.sin(x * 0.2) * 3 - turn() * 7), 7) === 0 ? ["#8ff0e8", "#4fc4cc"] : null) },
});

export default [
  ...costume("uncommon", {
    hat: ["Boardwalk Umbrella Hat", (p) => {
      p.band("charcoal", 20, 25, 28, { flat: true });
      p.block(-1.8, 12, 1.8, 22, "iron");
      p.add((dx, y) => oval(dx, y, 0, 15, 38.5, 14, 2) && y < 14 + Math.abs(Math.sin(dx * 0.17)) * 3, themed("tangerine", "segments"), { cy: 11, rx: 39, ry: 17, shine: false });
      p.ball(0, 0, 2.4, 2.4, "gold", { flat: true });
      // A gull has claimed it.
      p.add((dx, y) => oval(dx, y, 17, 1, 7.4, 4) || oval(dx, y, 11.6, -2, 3.6, 3.8), "ermine", { cx: 16, cy: 0, rx: 9, ry: 7, shine: false });
      p.add((dx, y) => oval(dx, y, 19.6, 0.6, 5.6, 2.6), "iron", { flat: true });
      p.dots([[7, -2], [6, -2], [7, -1]], COLORS.o);
      p.dots([[10, -3]], INK);
    }, { open: true }],
    clothes: ["Boardwalk Snack Tray", (p) => {
      p.body(themed("linen", "awning"), 84);
      p.trousers("teal", 82);
      p.pair((dx, y) => y > 58 && y < 78 && Math.abs(dx - 13) < 1.9, "leather", { flat: true });
      p.pair((dx, y) => dx > 0 && dx < 5.4 && Math.abs(y - 62.6) < 0.8 + dx * 0.5, "teal", { flat: true });
      // Snow cone, ice pop, coconut drink and a sundae, on a tray at the waist.
      p.add((dx, y) => y > 68 && y < 78 && Math.abs(dx + 11.4) < (78 - y) * 0.42, "linen", { flat: true });
      p.ball(-11.4, 67, 4.2, 3.8, "ice");
      p.add((dx, y) => Math.abs(dx + 4) < 2.8 && y > 65 && y < 74.4, "melon", { flat: true });
      p.dots([[-4, 75], [-5, 75]], COLORS.g);
      p.ball(4, 73, 4.6, 4.4, "cocoa");
      p.fill((dx, y) => oval(dx, y, 4, 71, 2.6, 1), "#fffdf2");
      p.dots([[5, 69], [6, 68], [6, 67]], COLORS.p);
      p.add((dx, y) => y > 69 && y < 78 && Math.abs(dx - 11.6) < (79 - y) * 0.4 + 0.6, "ice", { flat: true });
      p.ball(11.6, 68, 4, 3.6, "candy");
      p.dots([[11, 64], [12, 64]], COLORS.r);
      p.add((dx, y) => Math.abs(dx) < 23 && y > 75.4 && y < 82.4, "toast", { flat: true, lines: (dx, y) => Math.floor(y) === 78 });
    }, { wear: { sleeves: "linen", legs: "teal" } }],
  }),
  ...costume("rare", {
    hat: ["King Crab Hood", (p) => {
      p.pair((dx, y) => oval(dx, y, 31, 14, 8, 9) && !(Math.abs(dx - 31) < (14 - y) * 0.4), "strawberry", { cx: 30, cy: 13, rx: 9, ry: 10, shine: false });
      p.pair((dx, y) => Math.abs(dx - 29.5) < 2.6 && y > 21 && y < 34, "strawberry", { flat: true });
      p.hood("strawberry", { rx: 30, top: 8 });
      // Shell plates, spikes and barnacles.
      p.fill((dx, y) => Math.abs(y - 18 + Math.sqrt(Math.max(0, 1 - (dx / 27) ** 2)) * 5) < 0.6 && Math.abs(dx) < 25, "#b8344a", "#8f2440");
      p.pair((dx, y) => Math.abs(dx - 26 - (y - 30) * 0.12) < 3 && y > 22 && y < 26, "cream", { flat: true });
      for (const [x, y] of [[-23, 50], [-20, 54], [22, 48]]) p.ball(x, y, 2.4, 2.2, "bone", { flat: true });
      p.dots([[-14, 17], [-10, 16], [12, 17], [16, 19]], "#ffc0a8");
      // A little crown between the eye stalks.
      p.pair((dx, y) => Math.abs(dx - 13) < 2 && y > 0 && y < 14, "strawberry", { flat: true });
      p.pair((dx, y) => oval(dx, y, 13, 0, 5, 5), "linen", { flat: true });
      p.pair((dx, y) => oval(dx, y, 12.6, 0.6, 2.4, 2.8), "coal", { flat: true });
      p.dots([[-14, -1], [11, -1]], "#ffffff");
      p.add((dx, y) => Math.abs(dx) < 7.6 && y < 9.5 && y > 2.4 - (4 - Math.abs(mod(dx + 40, 5) - 2.5) * 2.2), "gold", { flat: true });
      p.dots([[-4, 6], [0, 6], [-1, 6], [3, 6]], COLORS.b);
    }],
    clothes: ["King Crab Suit", (p) => {
      p.pair((dx, y) => [64, 70].some((at) => Math.abs(y - at - (dx - 15) * 0.4) < 2) && dx > 14 && dx < 29, "strawberry", { flat: true });
      // Big pincers cover the hands.
      p.pair((dx, y) => oval(dx, y, 30.5, 78, 8.6, 8) && !(dx > 30 && Math.abs(y - 78) < (dx - 30) * 0.42), "strawberry", { cx: 30, cy: 77, rx: 10, ry: 9 });
      p.body("strawberry", 86.5);
      p.add((dx, y) => oval(dx, y, 0, 71, 11.5, 12) && y > 58, "cream", { cy: 69, rx: 12, ry: 13, shine: false, lines: (dx, y) => Math.floor(y - Math.abs(dx) * 0.2) % 4 === 0 });
      p.art(STAR, 33, 79, COLORS, true);
    }, { wear: { sleeves: "strawberry", legs: "strawberry", gloves: "strawberry" } }],
  }),
  ...costume("legendary", {
    hat: ["Sandcastle Crown", (p) => {
      // Three towers with pennants, a crenellated wall, and a shell over the gate.
      const tower = (x, top, half) => (dx, y) => Math.abs(dx - x) < half + (y < top + 5 ? 1.2 : 0) && y > top && y < 27 && !(y < top + 2.6 && mod(Math.floor(dx - x + 40.5), 5) > 2);
      for (const [x, top, color] of [[-20, 5, "ember"], [20, 5, "sky"]]) {
        p.fill((dx, y) => Math.floor(dx) === x && y > -6 && y < top + 2, INK);
        p.add((dx, y) => dx - x > 0 && dx - x < 9 && Math.abs(y + 2.4 - Math.sin((dx - x) * 0.7 - turn(2) * Math.PI * 2) * 0.9) < 3.6 - (dx - x) * 0.3, color, { flat: true });
      }
      for (const [x, top, half] of [[-20, 6, 6.6], [20, 6, 6.6], [0, -5, 9]]) p.add(tower(x, top, half), themed("sand", "sandGrain"), { cx: x, cy: 12, rx: half + 2, ry: 15, shine: false });
      p.add((dx, y) => Math.abs(dx) < 30 && y > 17.5 && y < 29 && !(y < 20.5 && mod(Math.floor(dx + 40), 6) > 3), themed("sand", "sandGrain"), { cy: 23, rx: 32, ry: 9, shine: false });
      for (const [x, y] of [[0, 4], [-20, 13], [20, 13]]) p.fill((dx, v) => Math.abs(dx - x) < 2 && v > y - (Math.abs(dx - x) < 1 ? 1 : 0) && v < y + 5, INK);
      p.add((dx, y) => oval(dx, y, 0, 20, 7.6, 8) && y < 25, "candy", { flat: true, lines: (dx, y) => [2.4, 5].some((d) => Math.abs(Math.abs(dx) - d * ((26 - y) / 10)) < 0.5) });
      for (const x of [-24, -14, 14, 24]) p.ball(x, 25, 2.5, 2.5, Math.abs(x) > 20 ? "ermine" : "glow", { flat: true });
      // The tide laps at the brim.
      p.add((dx, y) => Math.abs(dx) < 30.5 && y > 27.4 + Math.sin(dx * 0.6 + turn() * Math.PI * 2) * 1.3 && y < 32, "ice", { flat: true });
      p.twinkle([[-14, 25], [24, 24], [14, 25], [-24, 24], [0, 14]]);
    }],
    clothes: ["Tidemark Armor", (p) => {
      const wave = (dx, y) => y > 62 && Math.abs(dx) < 22 + (y - 62) * 0.42 && y < 84 + Math.sin(dx * 0.6) * 2;
      p.add(wave, "sky", { cy: 72, rx: 32, ry: 26, shine: false, lines: (dx, y) => Math.abs(y - 72 - Math.sin(dx * 0.6) * 1.6) < 0.5 });
      p.add((dx, y) => wave(dx, y) && y > 80 + Math.sin(dx * 0.6) * 2, "ermine", { flat: true });
      // A toy spade for a scepter, and a bucket of sand.
      p.pole([27, 87], [31, 62], "ember", 2);
      p.add((dx, y) => y > 46 && y < 63 && Math.abs(dx - 32.4) < (y > 54 ? 5.8 : 5.8 - (54 - y) ** 2 * 0.07), "gold", { cx: 32, cy: 53, rx: 7, ry: 9 });
      p.add((dx, y) => { const r = Math.hypot(dx + 32, y - 73); return r < 7 && r > 4.4 && y < 74; }, "iron", { flat: true });
      p.ball(-32, 73, 5.6, 3.4, "sand", { flat: true });
      p.add((dx, y) => y > 73 && y < 86 && Math.abs(dx + 32) < 7 - (y - 73) * 0.16, "ember", { cx: -32, cy: 78, rx: 8, ry: 8 });
      p.art(STAR, 8, 77, COLORS);
      p.body(themed("sand", "sandGrain"), 86.5);
      p.add((dx, y) => y > 58 && oval(dx, y, 0, 62, 15.6, 13.5, 2.2), "candy", { cy: 64, rx: 17, ry: 14, shine: false, lines: (dx, y) => [0, 5, 10].some((d) => Math.abs(Math.abs(dx) - d * ((78 - y) / 14)) < 0.5) });
      p.fill((dx, y) => torso(74)(dx, y) && Math.abs(y - 72) < 0.6 && Math.abs(dx) < 7, "#fff6da");
      p.belt("gold", 77);
      p.ball(0, 79, 3.4, 3.4, "ermine");
      p.pair((dx, y) => oval(dx, y, 9, 79, 2.4, 2.4), "glow", { flat: true });
      p.twinkle([[0, 74], [-31, 78], [32, 50]]);
    }, { wear: { sleeves: "sand", legs: "sand", gloves: "candy" } }],
  }),
  ...costume("rare", {
    clothes: ["Reef Explorer Wetsuit", (p) => {
      // Goes with the Snorkel Set. A camera, a net and a curious fish.
      p.add((dx, y) => { const r = Math.hypot((dx + 32) / 7, (y - 60) / 8); return r < 1 && y < 70; }, "linen", { cx: -32, cy: 58, rx: 8, ry: 9, lines: (dx, y) => mod(Math.floor(dx + y + 80), 4) === 0 || mod(Math.floor(dx - y + 160), 4) === 0 });
      p.pole([-26, 87], [-31, 67], "toast", 2);
      p.ball(-32, 61, 3.4, 2.6, "tangerine", { flat: true });
      p.block(23, 70, 39, 83, "lemon"); p.block(27, 67.4, 34, 71.6, "coal");
      p.ball(31, 76.6, 4.6, 4.6, "coal"); p.ball(31, 76.6, 2.4, 2.4, "sky", { flat: true }); p.dots([[36, 72], [37, 72]], COLORS.r);
      p.body("navy", 86.5);
      p.pair((dx, y) => torso(86)(dx, y) && dx > 9 + Math.abs(y - 72) * 0.24, "tangerine", { cx: 13, cy: 70, rx: 6, ry: 18, shine: false });
      p.fill((dx, y) => Math.floor(dx) === 0 && y > 62 && y < 80, "#c9d3dc");
      p.pair((dx, y) => Math.abs(dx - 5) < 1.7 && y > 57 && y < 76, "lemon", { flat: true });
      p.belt("charcoal", 75); for (const x of [-9, 9]) p.block(x - 2.6, 74, x + 2.6, 80, "iron");
      p.art(["..y..", "yyyyy", ".yyy.", "yy.yy"], 40, 66, COLORS, true);
      p.pair((dx, y) => dx > 2 && dx < 15 && y > 82.6, "lemon", { flat: true });
    }, { wear: { sleeves: "navy", legs: "navy", gloves: "tangerine" } }],
  }),
  ...costume("legendary", {
    hat: ["Endless Wave Crown", (p) => {
      // A breaking wave with the sun behind it, and one very small surfer.
      const drift = turn();
      p.ball(23, 3, 9.6, 9, "gold");
      p.fill((dx, y) => Math.hypot(dx - 23, y - 3) < 8 && y > 3 && mod(Math.floor(y), 4) < 1.4, "#ff8a2b");
      const inside = (dx, y) => ((dx - 11) / 15.6) ** 2 + ((y - 14.6) / 10.4) ** 2 < 1;
      const wall = (dx, y) => y < 28 && y > -3 + Math.max(0, -dx - 8) ** 1.5 * 0.13 && dx > -34 && dx < 8;
      const lip = horn([-14, 3], [8, -7], [28, 11], 6.4, 2.4);
      p.add((dx, y) => (wall(dx, y) || lip(dx, y) || (Math.abs(dx) < 34 && y > 19 && y < 28)) && !(inside(dx, y) && y < 22), themed("sea", "swell"), { cx: -10, cy: 8, rx: 34, ry: 20 });
      p.add((dx, y) => inside(dx, y) && !lip(dx, y) && y < 22 && dx < 24, "ice", { flat: true });
      p.fill((dx, y) => ((dx - 11) / 14) ** 2 + ((y - 14.6) / 9) ** 2 < 1 && y < 22 && dx < 22 && dx < 6 + (y - 10) * 0.2 && mod(Math.floor(dx * 0.9 - y * 0.8 - drift * 4), 4) === 0, "#4fc4cc");
      // Foam falls from the lip.
      for (const [x, y, r] of [[-22, 5, 2.8], [-16, 0.6, 3.2], [-9, -1.8, 3.2], [-1, -2.6, 3], [7, -1.6, 3], [14, 1, 3.2], [20, 5, 3.2], [25, 10, 3]]) p.ball(x, y + sway(1, x * 0.05) * 0.6, r, r * 0.84, "ermine", { flat: true });
      const chop = (dx, y) => y - Math.sin(dx * 0.42 + drift * Math.PI * 2) * 1.6;
      p.add((dx, y) => Math.abs(dx) < 35 && chop(dx, y) > 20 && y < 29, "sea", { cy: 23, rx: 36, ry: 9, shine: false });
      p.fill((dx, y) => Math.abs(dx) < 33 && Math.abs(chop(dx, y) - 22.4) < 1.2, "#ffffff", "#cfeef4");
      p.fill((dx, y) => Math.abs(dx) < 32 && Math.abs(y - 26 - Math.sin(dx * 0.5 - drift * Math.PI * 2) * 0.9) < 0.6 && mod(Math.floor(dx), 9) < 6, "#8ff0e8");
      p.fx.art(["...KKK...", "..KnnnK..", "..KsnsK..", "s..sss..s", "ss.rrr.ss", ".ssrrrss.", "...rrr...", "...bbb...", "..ss.ss..", "KKKKKKKKK", "KyyyoyyyK", ".KKKKKKK."], 52, Math.round(7 + sway() * 0.9), { ...COLORS, s: "#e8b48a", n: "#6d3c22", K: INK, o: "#e2472b" });
      for (let i = 0; i < 4; i += 1) { const t = turn(1, i / 4); p.fx.dots([[27 + i * 1.6 + t * 4, 8 + t * 12]], "#e4f8ff"); }
    }],
    clothes: ["Endless Summer Wetsuit", (p) => {
      // A sunset longboard, a garland, and foam at the ankles.
      p.add((dx, y) => ((dx - 32.4) / 7) ** 2 + (Math.abs(y - 60) / 28) ** 2.4 < 1, "gold", { cx: 32, cy: 54, rx: 8, ry: 30 });
      p.fill((dx, y) => ((dx - 32.4) / 5) ** 2 + (Math.abs(y - 60) / 26) ** 2.4 < 1 && y > 50, "#ff8a2b"); p.fill((dx, y) => ((dx - 32.4) / 5) ** 2 + (Math.abs(y - 60) / 26) ** 2.4 < 1 && y > 62, "#ff5f8a"); p.fill((dx, y) => ((dx - 32.4) / 5) ** 2 + (Math.abs(y - 60) / 26) ** 2.4 < 1 && y > 74, "#7a45a8");
      p.fill((dx, y) => Math.floor(dx) === 32 && y > 35 && y < 85, "#fff0a0");
      p.add((dx, y) => oval(dx, y, -31, 78, 7, 7.4), "cocoa", { cx: -31, cy: 77, rx: 8, ry: 8 }); p.fill((dx, y) => oval(dx, y, -31, 73.4, 4.6, 1.8), "#fffdf2");
      p.pole([-29, 73], [-26, 62], "candy", 1.7); p.add((dx, y) => oval(dx, y, -35, 68, 5, 4.4) && y < 69, "ember", { flat: true });
      const tide = (dx, y) => y > 74 && y < 87.4 && Math.abs(dx) < 19 + (y - 74) * 0.9;
      p.add((dx, y) => tide(dx, y) && y > 79 + Math.sin(dx * 0.5 + turn() * Math.PI * 2) * 1.6, "sea", { cy: 80, rx: 32, ry: 12, shine: false });
      p.body("navy", 86.5);
      for (const [y, a, b] of [[66, "#ffd44f", "#e09a2c"], [69, "#ff8a2b", "#cc5a24"], [72, "#ff5f8a", "#c8405a"], [75, "#a866c8", "#7a45a8"]]) p.fill((dx, v) => torso(80)(dx, v) && Math.abs(dx) < wide(v) - 1.2 && v > y + Math.abs(dx) * -0.2 && v < y + 3 - Math.abs(dx) * 0.2, a, b);
      const bloom = ["ember", "ermine", "candy", "lemon", "ember", "ermine", "candy", "lemon", "ember"];
      bloom.forEach((cloth, i) => { const a = (i / 8) * Math.PI; p.ball(Math.cos(a) * 12.4, 60.6 + Math.sin(a) * 9, 3.2, 3, cloth, { flat: true }); });
      p.fill((dx, y) => tide(dx, y) && Math.abs(y - 81 - Math.sin(dx * 0.5 + turn() * Math.PI * 2) * 1.6) < 1.2, "#ffffff", "#cfeef4");
      p.fx.twinkle([[34, 42], [30, 58], [35, 72]]);
    }, { wear: { sleeves: "navy", legs: "navy" } }],
  }),
];
