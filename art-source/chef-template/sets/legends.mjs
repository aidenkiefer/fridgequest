// The first legendaries, redrawn to stand beside the new showpieces. Each keeps its name
// and idea. They replace the art in the app when the themed boxes are released.
import { COLORS, costume, face, horn, INK, mod, oval, PALETTES, sway, themed, THEMES, torso, turn } from "../costume-kit.mjs";
import "./space-explorer.mjs"; // registers the star cloth

const ramp = (label, base, light, shade, accent = "#fffdf2", accentShade = "#d9cdb8") => ({ label, base, light, shade, accent, accentShade });
Object.assign(PALETTES, {
  honey: ramp("Honey", "#f2a51f", "#ffe07a", "#b8641a"),
  cloud: ramp("Night cloud", "#dfe4ff", "#ffffff", "#a4acdf"),
  water: ramp("Pond water", "#3b9ccc", "#a8e6ff", "#256a96"),
  sea: ramp("Ocean", "#2aa7c0", "#8ff0e8", "#1b6a8e"),
});
Object.assign(THEMES, {
  hive: { label: "Honeycomb", cell(x, y) { const row = Math.floor(y / 6); const [u, v] = [mod(x + (mod(row, 2) ? 4 : 0), 8), mod(y, 6)]; if ((v === 0 && u > 0) || (u === 0 && v > 0)) return ["#d07f1c", "#9c5a18"]; const n = mod(Math.floor((x + (mod(row, 2) ? 4 : 0)) / 8) * 5 + row * 3, 4); return n === 0 ? ["#ffe07a", "#f2b632"] : n === 1 ? ["#f2a51f", "#c2701a"] : null; } },
  magma: { label: "Magma", cell(x, y) { const v = Math.sin(x * 0.42 + Math.sin(y * 0.31) * 2.2) + Math.sin(y * 0.4 + x * 0.16); const heat = Math.sin(y * 0.3 + x * 0.2 - turn() * Math.PI * 2); return Math.abs(v) < 0.2 ? (heat > 0.2 ? ["#fff0a0", "#ffd44f"] : ["#ffb03a", "#ff8a2b"]) : Math.abs(v) < 0.44 ? ["#e2492c", "#b8341f"] : null; } },
  ripples: { label: "Ripples", cell: (x, y) => { const v = mod(y + Math.round(Math.sin(x * 0.35 + turn() * Math.PI * 2) * 1.4), 8); return v === 0 && mod(x + Math.floor(y / 8) * 5, 13) < 8 ? ["#a8e6ff", "#6cbfe0"] : null; } },
  suckers: { label: "Kraken skin", cell: (x, y) => { const n = mod(x * 7 + y * 11 + x * y, 23); return n === 0 ? ["#5fc0b0", "#3a8f88"] : n === 7 ? ["#1c5c62", "#134349"] : null; } },
});
const drops = (base, amp) => (dx) => base + Math.max(0, Math.sin(dx * 0.52 + 0.8)) * amp + Math.max(0, Math.sin(dx * 0.31 + 2.4)) * amp * 0.7;
const bee = (p, x, y) => p.fx.art(turn(8) < 0.5 ? [".tt.t..", "..tttt.", "ykykyk.", "ykykykk", ".kykyk."] : [".......", ".ttttt.", "ykykyk.", "ykykykk", ".kykyk."], 40 + x, Math.round(y), { ...COLORS, k: INK, t: "#e4f8ff" }, true);
/** A koi, nose first. `way` is 1 to swim right. */
const koi = (p, x, y, way, spot = "#ff6a2a") => {
  p.add((dx, v) => oval(dx, v, x, y, 7.4, 3.5) || ((x - dx) * way > 5 && (x - dx) * way < 11 && Math.abs(v - y - sway(2) * 0.8) < ((x - dx) * way - 4) * 0.55), "ermine", { flat: true });
  p.fill((dx, v) => oval(dx, v, x, y, 6.2, 2.4) && (Math.abs(dx - x - way * 1.6) < 1.8 || (x - dx) * way > 3.4), spot);
  p.dots([[x + way * 5, y - 1]], INK);
};
const star = ["....y....", "....y....", "...yly...", "yyyllyyyy", ".yyllyyy.", "..yyyyy..", "..yyyyy..", ".yy...yy.", ".y.....y."];
/** Puffs that rise, spread and fade. */
const smoke = (p, x, top, cloth = "bone") => { for (let i = 0; i < 3; i += 1) { const t = turn(1, i / 3); p.fx.ball(x + Math.sin(t * 6 + i) * 2.4, top - t * 6, 2 + t * 2, 1.8 + t * 1.2, cloth, { flat: true }); } };
/** A flame that flickers from a base row. */
const flame = (p, x, base, half, tall, offset = 0) => {
  const shape = (scale) => (dx, y) => { const t = (base - y) / (tall * scale * (1 + sway(2, offset) * 0.12)); return t > -0.05 && t < 1 && Math.abs(dx - x - Math.sin(t * 4 + turn(2, offset) * Math.PI * 2) * t * 2) < half * scale * (1 - t) ** 0.7; };
  p.add(shape(1), "ember", { flat: true });
  p.fill(shape(0.72), "#ff9a4a"); p.fill(shape(0.45), "#ffe48a");
};

export const LEGENDS = [
  ...costume("legendary", {
    hat: ["Honey Drip Sunny-Side Beret", (p) => {
      // A straw hive for a yolk, honey running over the egg, and two bees.
      p.pole([22, 16], [34, -2], "toast", 2);
      for (const t of [0, 0.34, 0.68]) p.add((dx, y) => oval(dx, y, 31 + t * 4, 2 - t * 7, 5 - Math.abs(t - 0.34) * 4, 2.2), "honey", { flat: true });
      p.add((dx, y) => { const a = Math.atan2((y - 22) * 3.4, dx); return Math.hypot(dx / 36, (y - 22) / 8.4) < 1 + Math.sin(a * 5) * 0.045; }, "ermine", { cy: 21, rx: 38, ry: 9 });
      for (const [y, rx] of [[15.6, 21], [9.8, 19.4], [4, 15.6], [-1, 10]]) p.add((dx, v) => oval(dx, v, 0, y, rx, 4.4, 2.8), themed("gold", "hive"), { cy: y - 1, rx: rx + 1, ry: 5.4, shine: false });
      p.ball(0, -4, 3, 2, "gold", { flat: true });
      const run = drops(18, 7);
      p.add((dx, y) => Math.abs(dx) < 25 && y > 15.6 + Math.abs(dx) * 0.05 && y < run(dx) + sway(1, dx * 0.02) * 0.8, "honey", { cy: 17, rx: 27, ry: 9 });
      p.add((dx, y) => oval(dx, y, 0, 13.6, 4.6, 5) && y < 16.6, "leather", { flat: true });
      const fall = turn(1, 0.2); p.fx.dots([[-29, 27 + fall * 16], [-29, 28 + fall * 16], [-28, 28 + fall * 16], [-28, 29 + fall * 16], [-29, 29 + fall * 16]], "#f2a51f");
      p.art([".ww.ww.", "wwwwwww", ".wwyww.", "wwwwwww", ".ww.ww."], 19, 17, COLORS, true);
      bee(p, -25 + sway() * 2, 5 + sway(2) * 1.4); bee(p, 18 + sway(1, 0.5) * 2, 9 + sway(2, 0.3) * 1.4);
    }],
    clothes: ["Honey Drip Ruffle Cafe Apron", (p) => {
      // A dipper in one hand, a bee by the other, and a jar in the pocket.
      p.pole([26, 87], [31, 66], "toast", 2.1);
      for (const [y, r] of [[49, 4.4], [53, 6.4], [57, 7], [61, 6.4], [65, 4.4]]) p.add((dx, v) => oval(dx, v, 32, y, r, 2.6), "toast", { flat: true });
      p.add((dx, y) => oval(dx, y, 32, 50, 6, 4.4) || (Math.abs(dx - 32) < 6 && y > 49 && y < drops(55, 8)(dx * 1.6)), "honey", { cx: 32, cy: 52, rx: 7, ry: 9 });
      bee(p, -31 + sway() * 2, 66 + sway(2) * 1.6);
      p.pair((dx, y) => dx > 11 && dx < 21 && y > 58 && y < 67 + Math.sin(dx * 1.3) * 1.2, "ermine", { flat: true });
      const skirt = (dx, y) => y > 72 && y < 87.4 && Math.abs(dx) < 15 + (y - 72) * 0.42;
      p.add(skirt, themed("gold", "hive"), { cy: 76, rx: 24, ry: 20, shine: false });
      p.add((dx, y) => skirt(dx, y) && y > 81.6 - Math.abs(Math.sin(dx * 0.42)) * 2, "ermine", { flat: true, lines: (dx, y) => y > 83 && mod(Math.floor(dx + 40), 7) === 3 });
      p.body(themed("gold", "hive"), 75);
      p.add((dx, y) => torso(86)(dx, y) && y < drops(64, 7)(dx) + sway(1, dx * 0.03) * 0.7, "honey", { cy: 62, rx: 18, ry: 13 });
      p.belt("ermine", 72.6);
      p.pair((dx, y) => dx > 0 && dx < 8 && Math.abs(y - 74.6) < 1 + dx * 0.4, "ermine", { flat: true });
      p.add((dx, y) => Math.abs(dx) < 6.8 - Math.max(0, 77 - y) * 0.5 && y > 74.6 && y < 85, "ice", { cy: 79, rx: 8, ry: 7 });
      p.fill((dx, y) => Math.abs(dx) < 5.6 && y > 78 && y < 83.8, "#f2a51f", "#c2701a");
      p.block(-5.4, 72.6, 5.4, 76, "ember"); p.art(["r.r", "rrr", ".r."], 40, 80, COLORS);
    }, { wear: { sleeves: "ermine", legs: "leather", gloves: "honey" } }],
  }),
  ...costume("legendary", {
    hat: ["Midnight Snack Mushroom Cap", (p) => {
      // The night sky on a mushroom, banked with cloud, with stars on threads.
      for (const [x, tall, i] of [[-36, 42, 0], [36, 38, 0.4]]) {
        const swing = sway(1, i) * 1.2;
        p.fx.fill((dx, y) => y > 28 && y < tall && Math.floor(dx) === Math.round(x + ((y - 28) / 18) * swing), "#7a70b8");
        p.fx.art(["...y...", "...y...", "yyylyyy", ".yylyy.", "..yyy..", ".yy.yy."], Math.round(40 + x + swing), tall, COLORS, true);
      }
      p.dome(themed("space", "nebula"), { rx: 36, top: -4, base: 25, n: 2.2 });
      p.dots([[-26, 12], [-20, 5], [-4, 17], [6, 3], [24, 17], [29, 13], [-12, 20], [12, 20], [2, 11]], "#ffe48a");
      p.add((dx, y) => oval(dx, y, -11, 7.6, 11, 11) && !oval(dx, y, -5.4, 4.4, 9, 9), "lemon", { cx: -13, cy: 6, rx: 12, ry: 12 });
      p.dots([[-18, 8], [-17, 9], [-16, 8]], INK);
      p.art(star, 56, 1, COLORS, true);
      const fly = turn(1, 0.1); if (fly < 0.45) for (let i = 0; i < 7; i += 1) p.fx.dots([[26 - fly * 80 + i, 8 + fly * 24 - i * 0.5]], i < 2 ? "#ffffff" : i < 4 ? "#ffe48a" : "#8a7ad0");
      for (const [x, r] of [[-30, 6], [-20, 7.4], [-9, 6.4], [2, 7.6], [13, 6.4], [23, 7.2], [31, 5.6]]) p.add((dx, y) => oval(dx, y, x, 25, r, r * 0.82), "cloud", { cx: x, cy: 24, rx: r + 1, ry: 6 });
      p.twinkle([[-27, 17], [27, 6], [4, 6], [10, 15]], "#fff6cf");
    }],
    clothes: ["Midnight Snack Overalls", (p) => {
      // Milk in one hand, a bitten cookie in the other.
      p.add((dx, y) => Math.abs(dx - 31) < 6.4 - Math.max(0, y - 66) * 0.07 && y > 64 && y < 86, "ice", { cx: 31, cy: 72, rx: 8, ry: 12 });
      p.fill((dx, y) => Math.abs(dx - 31) < 4.6 && y > 69 && y < 84.6, "#fffdf2", "#dfe4ff");
      p.pole([33, 70], [37, 57], "ember", 1.6);
      p.add((dx, y) => oval(dx, y, -31, 76, 8.4, 8.4) && !oval(dx, y, -37.6, 69.4, 4, 4), "toast", { cx: -31, cy: 75, rx: 10, ry: 10 });
      for (const [x, y] of [[-33, 78], [-28, 74], [-29, 80], [-33, 73], [-26, 78]]) p.ball(x, y, 1.6, 1.5, "cocoa", { flat: true });
      p.body("cloud", 80);
      p.trousers(themed("space", "nebula"), 74);
      p.add((dx, y) => Math.abs(dx) < 11.4 && y > 63 && y < 78, themed("space", "nebula"), { cy: 70, rx: 13, ry: 12, shine: false });
      p.pair((dx, y) => Math.abs(dx - 10) < 2.2 && y > 57 && y < 67, "gold", { flat: true });
      p.pair((dx, y) => oval(dx, y, 10, 66.4, 2.4, 2.4), "lemon", { flat: true });
      p.add((dx, y) => oval(dx, y, 0, 70, 6, 6) && !oval(dx, y, 3, 68, 4.8, 4.8), "lemon", { flat: true });
      for (const x of [-13, -5, 4, 12]) p.add((dx, y) => oval(dx, y, x, 85, 5.4, 4) && y < 87, "cloud", { flat: true });
      p.dots([[-9, 76], [8, 75], [11, 80], [-12, 79], [6, 65]], "#ffe48a");
      p.twinkle([[-9, 73], [9, 71], [2, 79], [-13, 82]], "#fff6cf");
    }, { wear: { sleeves: "cloud", legs: "space" } }],
  }),
  ...costume("legendary", {
    hat: ["Koi Pond Stockpot Helmet", (p) => {
      // The pot is glass now. Two koi circle under a lotus.
      p.pair((dx, y) => { const r = Math.hypot(dx - 31, (y - 12) * 0.9); return r < 8.4 && r > 4.6 && dx > 28; }, "olive", { flat: true });
      p.add((dx, y) => oval(dx, y, 0, 11, 31, 15.6, 2.8) && y < 25, themed("water", "ripples"), { cy: 9, rx: 33, ry: 18 });
      const at = turn();
      koi(p, Math.sin(at * Math.PI * 2) * 15 - 2, 9, Math.cos(at * Math.PI * 2) >= 0 ? 1 : -1);
      koi(p, -Math.sin(at * Math.PI * 2) * 14 + 3, 17, Math.cos(at * Math.PI * 2) >= 0 ? -1 : 1, "#ffb03a");
      for (let i = 0; i < 3; i += 1) { const t = turn(1, i / 3); p.dots([[[-22, 21, 6][i], 20 - t * 17]], "#e4f8ff"); }
      p.fill((dx, y) => oval(dx, y, 0, 11, 28.6, 13.4, 2.8) && !oval(dx, y, 3.4, 12.6, 28.6, 13.6, 2.8) && y < 12, "#e4f8ff");
      // Lily pads and a lotus float on top.
      p.add((dx, y) => oval(dx, y, 0, -1, 16, 3.4) && !(dx > 9 && Math.abs(y + 1) < (dx - 9) * 0.4), "forest", { flat: true });
      p.add((dx, y) => oval(dx, y, -20, 0.6, 7, 2.6), "basil", { flat: true });
      for (const [x, y, rx] of [[-7, -1.6, 3], [7, -1.6, 3], [-3.6, -3, 3], [3.6, -3, 3], [0, -2.6, 3]]) p.add((dx, v) => oval(dx, v, x, y, rx, 3.8), "candy", { flat: true });
      p.dots([[-1, -2], [0, -2]], COLORS.y);
      for (const [x, cloth, r] of [[-27, "stone", 5], [-18, "iron", 5.6], [-8, "stone", 5], [1, "bone", 5.4], [10, "stone", 5], [19, "iron", 5.6], [27, "stone", 5]]) p.ball(x, 25.4, r, 4.2, cloth);
      p.dots([[-14, 22], [-13, 21], [14, 22], [15, 21], [5, 22]], "#74ad62");
    }],
    clothes: ["Koi Pond Market Pocket Apron", (p) => {
      // A paper parasol and a lantern, over a pond with a wave at the hem.
      p.pole([26, 87], [32, 58], "leather", 1.9);
      p.add((dx, y) => oval(dx, y, 32, 59.6, 8.6, 12) && y < 59 + Math.abs(Math.sin((dx - 32) * 0.7)) * 1.8, "ember", { cx: 32, cy: 54, rx: 9, ry: 12, lines: (dx, y) => [0, 0.5].some((k) => Math.abs(Math.abs(dx - 32) - k * (y - 46)) < 0.5) });
      p.ball(32, 47, 1.8, 1.8, "gold", { flat: true });
      p.pole([-25, 72], [-32, 69], "leather", 1.7);
      p.ball(-32, 78, 6, 7.2, "lemon"); p.block(-35, 69.6, -29, 72.4, "coal"); p.block(-35, 83.6, -29, 86.4, "coal");
      p.fill((dx, y) => Math.hypot(dx + 32, y - 78) < 3 + sway() * 0.8, "#fffdf2");
      p.body("ermine", 80);
      const pond = (dx, y) => y > 62 && y < 86.6 && Math.abs(dx) < (y < 70 ? 10.6 : 16.4);
      p.add(pond, themed("water", "ripples"), { cy: 72, rx: 18, ry: 22, shine: false });
      p.pair((dx, y) => Math.abs(dx - 9) < 2 && y > 57 && y < 65, "water", { flat: true });
      koi(p, -4 + sway() * 1.6, 69, 1); koi(p, 5 - sway() * 1.6, 77, -1, "#ffb03a");
      p.add((dx, y) => oval(dx, y, -10, 78, 4.6, 2.4), "basil", { flat: true }); p.add((dx, y) => oval(dx, y, 11, 71, 4, 2.2), "basil", { flat: true });
      p.ball(-10, 76, 2.4, 2, "candy", { flat: true });
      p.add((dx, y) => pond(dx, y) && y > 82 + Math.sin(dx * 0.7 + turn() * Math.PI * 2) * 1.2, "ermine", { flat: true });
      p.belt("ember", 72.6); p.ball(0, 74.6, 2.6, 2.4, "gold", { flat: true });
    }, { wear: { sleeves: "ermine", legs: "navy" } }],
  }),
  ...costume("legendary", {
    hat: ["Lava Horned Helmet", (p) => {
      // A small volcano: molten horns, cracked rock, and a crater that never cools.
      p.pair(horn([22, 17], [42, 16], [36, -5], 7.6, 2), "ember", { cx: 32, cy: 8, rx: 12, ry: 16 });
      for (const side of [-1, 1]) p.fill((dx, y) => horn([24, 16], [41, 15], [35.6, -4], 3.6, 0.8)(dx * side, y), sway(1, 0.1) > 0 ? "#ffd44f" : "#ffb03a");
      p.add((dx, y) => y < 25 && y > 2 && Math.abs(dx) < 27 * Math.sqrt(Math.min(1, (y + 3) / 26)), themed("coal", "magma"), { cy: 14, rx: 29, ry: 18 });
      flame(p, 0, 4, 7, 11); flame(p, -5, 4, 4, 7, 0.3); flame(p, 5, 4, 4, 7, 0.6);
      p.add((dx, y) => y > 1 && y < 7.4 && Math.abs(dx) < 8 + (y - 1) * 1.1, "coal", { flat: true });
      p.fill((dx, y) => Math.abs(dx) < 7.4 && y > 1 && y < 3.4, "#ffd44f");
      p.pair((dx, y) => dx > 22 && dx < 29.6 && y > 24 && y < 47 - Math.abs(dx - 26) * 1.2, themed("coal", "magma"), { cx: 26, cy: 32, rx: 6, ry: 14, shine: false });
      p.band("rust", 20, 28, 29); p.add((dx, y) => Math.abs(dx) + Math.abs(y - 24) < 6.4, "gold", { flat: true }); p.add((dx, y) => Math.abs(dx) + Math.abs(y - 24) < 4, "ember", { flat: true });
      p.studs([[10, 23], [17, 23], [24, 23]], "#fff0a0", "#c17a22");
      for (let i = 0; i < 4; i += 1) { const t = turn(1, i / 4); p.fx.dots([[[-12, 13, -7, 9][i] + Math.sin(t * 5 + i) * 2, 4 - t * 9]], t < 0.5 ? "#ffe48a" : "#ff8a2b"); }
    }],
    clothes: ["Lava Forge Apron", (p) => {
      // A rune hammer, and tongs with a glowing ingot.
      p.pole([26, 87], [31, 62], "leather", 2.2);
      p.add((dx, y) => Math.abs(dx - 31) < 8.6 && y > 48 && y < 62, "iron", { cx: 31, cy: 53, rx: 10, ry: 8 });
      p.fill((dx, y) => (Math.abs(dx - 31) < 1 && y > 50 && y < 60) || (Math.abs(Math.abs(dx - 31) - (y - 52)) < 0.9 && y < 57 && y > 51), sway() > -0.3 ? "#ffd44f" : "#ff8a2b");
      p.pole([-24, 84], [-31, 68], "iron", 1.8); p.pole([-27, 84], [-35, 70], "iron", 1.8);
      p.add((dx, y) => dx > -39.6 && dx < -25 && y > 59 && y < 67, "gold", { flat: true });
      p.fill((dx, y) => dx > -38 && dx < -27 && y > 60.6 && y < 63 + sway(2) * 0.8, "#fffdf2");
      p.body(themed("coal", "magma"), 86.5);
      p.pair((dx, y) => oval(dx, y, 15, 61, 7, 5.6), "charcoal", { cx: 15, cy: 60, rx: 8, ry: 6 });
      p.add((dx, y) => y > 66 && y < 86 && Math.abs(dx) < 12.6 - Math.max(0, y - 82), "leather", { cy: 72, rx: 14, ry: 18, shine: false });
      p.studs([[10, 68], [10, 82]], "#fff0a0", "#c17a22");
      // An anvil on the bib, with the forge glowing under it.
      p.add((dx, y) => (y > 68 && y < 72 && dx > -8 && dx < 7) || (Math.abs(dx) < 3 && y > 70 && y < 77) || (Math.abs(dx) < 6 && y > 75 && y < 79), "iron", { flat: true });
      flame(p, 0, 86, 5, 7); flame(p, -6, 86, 3.4, 5, 0.4); flame(p, 6, 86, 3.4, 5, 0.7);
      p.twinkle([[-34, 57], [-25, 55], [-38, 53], [-29, 51]], "#ffd44f");
    }, { wear: { sleeves: "rust", legs: "coal", gloves: "leather" } }],
  }),
  ...costume("legendary", {
    hat: ["Shark Bite Hood", (p) => {
      // The whole shark now: the face looks out between two rows of teeth.
      p.add((dx, y) => y > -6 && y < 14 && dx > -7 + (14 - y) * 0.42 && dx < 11 - (y < 4 ? (4 - y) * 0.2 : 0) && !oval(dx, y, 12, 4, 3, 3), "shark", { cx: 3, cy: 4, rx: 9, ry: 12, shine: false });
      p.pair((dx, y) => dx > 26 && dx < 39.6 && y > 30 + (dx - 26) * 0.9 && y < 47 + (dx - 26) * 0.35, "shark", { cx: 32, cy: 42, rx: 9, ry: 12, shine: false });
      p.hood("shark", { open: face(0), rx: 32, top: 4, bottom: 66, n: 2.3 });
      p.fill((dx, y) => oval(dx, y, 0, 36, 30, 29, 2.3) && y > 45 + Math.abs(dx) * 0.05 && y < 64.4 && !face(0.6)(dx, y), "#e8f1f4", "#c3d2dc");
      const bite = (dx, y) => (Math.abs(dx / 23.5) ** 2.4 + Math.abs((y - 42) / 19.5) ** 2.4) ** (1 / 2.4);
      p.add((dx, y) => bite(dx, y) > 1 && bite(dx, y) < 1.17, "velvet", { flat: true });
      p.fill((dx, y) => { const a = Math.atan2((y - 42) / 19.5, dx / 23.5); const t = (bite(dx, y) - 0.83) / 0.27; return t > 0 && t < 1 && Math.abs(mod((a * 11) / Math.PI, 1) - 0.5) * 2 < t; }, "#fffdf2", "#dfe8ec");
      p.dots([[-7, 26], [-7, 25], [-6, 25], [-8, 25]], "#f2b632");
      p.pair((dx, y) => oval(dx, y, 18, 15, 4.6, 4.8), "coal", { flat: true });
      p.pair((dx, y) => Math.abs(y - 9.6 - (18 - dx) * 0.4) < 1.6 && dx > 11 && dx < 22, "iron", { flat: true });
      p.fill((dx, y) => [0, 3, 6].some((d) => Math.abs(Math.abs(dx) - 28.4 + d * 0.1) < 0.6 && Math.abs(y - 26 - d * 1.5) < 2), "#4c5d6e");
      p.dots([[-3, 14], [2, 14]], INK);
      // Spray where it breaks the surface.
      p.add((dx, y) => Math.abs(dx) < 31 && y > 61.6 + Math.sin(dx * 0.55 + turn() * Math.PI * 2) * 1.6 && y < 67, "sea", { flat: true });
      p.fill((dx, y) => Math.abs(dx) < 29.6 && Math.abs(y - 63.4 - Math.sin(dx * 0.55 + turn() * Math.PI * 2) * 1.6) < 0.8, "#e4f8ff");
      p.twinkle([[-19, 13], [-34, 56], [16, 13], [35, 58]]);
    }],
    clothes: ["Kraken Overalls", (p) => {
      // Four arms have already taken a ship and a compass.
      for (const side of [-1, 1]) {
        const lift = sway(1, side * 0.2) * 1.2;
        for (const [a, b, c, r] of [[[12, 72], [38, 84], [35, 60 + lift], 4.6], [[12, 80], [30, 92], [38, 80 - lift], 4.2]]) {
          p.add(horn(...[a, b, c].map(([x, y]) => [x * side, y]), r, 2.2), themed("teal", "suckers"), { cx: 24 * side, cy: 74, rx: 14, ry: 14, shine: false });
          for (let i = 3; i < 9; i += 1) { const t = i / 9; const q = (k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k]; p.dots([[q(0) * side - 0.5, q(1) - 1]], "#ffb6d4"); }
        }
        const top = 56 + lift;
        if (side < 0) {
          p.fill((dx, y) => Math.floor(dx) === -33 && y > top - 13 && y < top, INK);
          p.add((dx, y) => dx > -32 && dx < -24.6 + (y - top) * 0.1 && y > top - 12 + (dx + 32) * 0.5 && y < top - 2, "ermine", { flat: true });
          p.add((dx, y) => dx < -33 && dx > -39 && y > top - 10 + (-33 - dx) && y < top - 2, "ember", { flat: true });
          p.add((dx, y) => Math.abs(dx + 32) < 7.6 - (y - top) * 0.7 && y > top - 2 && y < top + 5, "leather", { flat: true });
        } else {
          p.ball(33, top - 1, 6.6, 6.6, "gold"); p.ball(33, top - 1, 4.4, 4.4, "ermine", { flat: true });
          const a = sway() * 0.8 - 0.8; for (let i = -3; i <= 3; i += 1) p.dots([[32.6 + Math.cos(a) * i, top - 1.4 + Math.sin(a) * i]], i > 0 ? COLORS.r : INK);
        }
      }
      p.body("navy", 80);
      p.trousers(themed("teal", "suckers"), 75);
      p.add((dx, y) => Math.abs(dx) < 12 && y > 62 && y < 79, themed("teal", "suckers"), { cy: 69, rx: 14, ry: 12, shine: false });
      p.pair((dx, y) => Math.abs(dx - 10.4) < 2 && y > 57 && y < 66, "gold", { flat: true });
      p.pair((dx, y) => oval(dx, y, 10.4, 65.4, 2.4, 2.4), "copper", { flat: true });
      // One great eye, half awake.
      p.add((dx, y) => (dx / 8.6) ** 2 + ((y - 70.4) / 5.6) ** 2 < 1, "gold", { cy: 69, rx: 9, ry: 6 });
      const look = Math.round(sway() * 2);
      p.fill((dx, y) => ((dx - look) / 2) ** 2 + ((y - 70.4) / 4.4) ** 2 < 1, INK); p.dots([[look - 1, 68]], "#ffffff");
      p.belt("copper", 77.4); p.art(["..g..", ".ggg.", "..g..", "g.g.g", "ggggg", ".ggg."], 40, 77, COLORS, true);
      p.fill((dx, y) => Math.abs(dx) < 15 && y > 84 + Math.sin(dx * 0.8 + turn() * Math.PI * 2) && y < 86, "#8ff0e8");
    }, { wear: { sleeves: "navy", legs: "teal", gloves: "copper" } }],
  }),
  ...costume("legendary", {
    hat: ["Pitmaster Smoker Hat", (p) => {
      // A barrel smoker on a cattle brim, with dinner on the grate.
      smoke(p, 21, 0);
      p.block(17, 3, 25, 12, "coal"); p.block(15.4, 1, 26.6, 5.6, "iron");
      p.add((dx, y) => oval(dx, y, 0, 14, 29, 9.6, 4), "coal", { cy: 11, rx: 31, ry: 11 });
      p.pair((dx, y) => Math.abs(dx - 23.4) < 1.8 && y > 5 && y < 23, "iron", { flat: true });
      p.add((dx, y) => Math.abs(dx) < 19 && y > 6.6 && y < 19, "ember", { flat: true });
      p.fill((dx, y) => Math.abs(dx) < 17.6 && y > 14 && y < 18, (sway(2) > 0) ? "#ffd44f" : "#ff9a4a", "#ff9a4a");
      for (let x = -16; x < 17; x += 5) p.fill((dx, y) => Math.floor(dx) === x + mod(x, 2) && y > 13 && y < 18, INK);
      // Ribs, sausages and a cob of corn.
      p.add((dx, y) => dx > -17 && dx < -4 && y > 4 && y < 13, "rust", { cx: -11, cy: 7, rx: 8, ry: 6 });
      for (const x of [-15, -12, -9, -6]) p.dots([[x, 3], [x, 4], [x, 5], [x, 11]], "#ece4cd");
      for (const x of [0, 5.4]) p.add((dx, y) => oval(dx, y, x, 8.6, 2.6, 5), "ember", { flat: true });
      p.add((dx, y) => oval(dx, y, 12.6, 8.8, 4.6, 3.8), "lemon", { flat: true, lines: (dx, y) => mod(Math.floor(dx), 3) === 0 || Math.floor(y) === 8 });
      p.fill((dx, y) => Math.floor(y) === 13 && Math.abs(dx) < 18, "#c9d3dc", "#8c97a6");
      p.ball(-27, 13, 3, 3, "gold"); p.dots([[-27, 12], [-27, 13]], INK);
      p.add((dx, y) => oval(dx, y, 0, 25.4 - Math.abs(dx) ** 2 * 0.006, 38, 5, 2.4), "leather", { cy: 24, rx: 39, ry: 6 });
      p.fill((dx, y) => Math.abs(y - 24.6 + Math.abs(dx) ** 2 * 0.006) < 0.8 && Math.abs(dx) < 30 && mod(Math.floor(dx + 40), 4) < 3, "#f2b632", "#c17a22");
    }],
    clothes: ["Pitmaster Apron", (p) => {
      // A steak on a carving fork, and a bottle of house sauce.
      p.pole([26, 87], [31, 66], "leather", 2.1); p.pole([31, 66], [32, 46], "chrome", 1.8);
      p.add((dx, y) => oval(dx, y, 31, 56, 8, 7.4) && !oval(dx, y, 40, 50, 5, 5), "rust", { cx: 31, cy: 54, rx: 9, ry: 8 });
      p.fill((dx, y) => oval(dx, y, 31, 56, 6.4, 5.8) && !oval(dx, y, 40, 50, 6.4, 6.4) && mod(Math.floor(dx + y), 5) === 0, "#4c2b1b");
      p.fill((dx, y) => oval(dx, y, 34, 58, 1.8, 1.8), "#ffe2c0");
      p.add((dx, y) => (Math.abs(dx + 31) < 5.4 && y > 70 && y < 87) || (Math.abs(dx + 31) < 5.4 - (70 - y) * 0.6 && y > 63 && y < 71), "ember", { cx: -31, cy: 74, rx: 7, ry: 12 });
      p.block(-33, 59.6, -29, 65, "lemon"); p.block(-35.6, 74, -26.4, 82, "cream"); p.art(["r.r", "rrr", "rrr", ".r."], 9, 76, { r: "#ff8a2b" });
      p.body("coal", 86.5);
      p.pair((dx, y) => Math.abs(dx - 9.4) < 2 && y > 57 && y < 66, "leather", { flat: true });
      p.add((dx, y) => Math.abs(dx) < (y < 69 ? 11 : 15) && y > 62 && y < 86, "leather", { cy: 70, rx: 17, ry: 20, shine: false });
      // Flames climb the hem.
      for (const [x, h, t, o] of [[-11, 3.8, 9, 0], [-5.6, 4.4, 12, 0.35], [0, 4.6, 10, 0.7], [5.6, 4.4, 13, 0.15], [11, 3.8, 9, 0.5]]) flame(p, x, 86, h, t, o);
      p.art([".g...g.", "ggg.ggg", ".ggggg.", "..grg..", ".ggggg.", "ggg.ggg"].map((row) => row.replace("r", "r")), 40, 64, COLORS, true);
      p.studs([[9.4, 64]], "#fff0a0", "#c17a22");
      p.sweep(0.25);
    }, { wear: { sleeves: "ember", legs: "coal", gloves: "leather" } }],
  }),
];
export { bee, drops, flame, smoke };
