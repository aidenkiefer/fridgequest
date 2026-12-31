// Space Explorer: mission control, the crew, and whoever they meet.
import { COLORS, costume, mod, oval, themed, THEMES, torso, turn } from "../costume-kit.mjs";

const jitter = (i, j) => mod(Math.sin(i * 127.1 + j * 311.7) * 43758.5, 1);
Object.assign(THEMES, {
  stars: { label: "Stars", cell(x, y) { const [i, j] = [Math.floor(x / 6), Math.floor(y / 6)]; const at = jitter(i, j); return at > 0.45 && x % 6 === Math.floor(at * 5) && y % 6 === Math.floor(at * 31) % 5 ? (at > 0.8 ? ["#ffe48a", "#e0b84a"] : ["#ffffff", "#b8b4e8"]) : null; } },
  nebula: { label: "Nebula", cell(x, y) {
    const star = THEMES.stars.cell(x, y);
    if (star) return star;
    const n = Math.sin(x * 0.16 + 1.7 * Math.sin(y * 0.13) - turn() * Math.PI * 2) + Math.sin(y * 0.21 - x * 0.09 + 1);
    return n > 1.05 ? ["#ff8fd0", "#c85aa8"] : n > 0.5 ? ["#a45ad8", "#7a3cae"] : n > 0 ? ["#5a3cb0", "#43298a"] : n < -1.15 ? ["#2f8fc8", "#23689a"] : null;
  } },
});
// A round helmet with a clear front. The face shows through the opening.
const visor = (dx, y) => oval(dx, y, 0, 41, 24.5, 19.5, 3);
function helmet(p, shell, rim) {
  p.add((dx, y) => oval(dx, y, 0, 35, 33.5, 32.5, 2.3) && y < 65 && !visor(dx, y), shell, { cy: 34, rx: 34, ry: 34 });
  p.add((dx, y) => oval(dx, y, 0, 41, 27, 22, 3) && !visor(dx, y), rim, { flat: true });
  for (let i = 0; i < 7; i += 1) for (const at of [-20, -16.5]) p.put(Math.floor(40 + at) - Math.floor(i / 2) + 3, 26 + i, "#ffffff");
}
function suit(p, cloth, trim) {
  p.body(cloth, 86, { lines: (dx, y) => Math.abs(dx) < 0.6 && y > 80 });
  p.block(-10, 64, 10, 75, "chrome");
  p.belt(trim, 76);
}

export default [
  ...costume("uncommon", {
    hat: ["Ground Control Headset", (p) => {
      p.add((dx, y) => oval(dx, y, 0, 36, 31, 29, 2.2) && !oval(dx, y, 0, 37, 27.5, 26, 2.2) && y < 36, "charcoal", { flat: true });
      p.pair((dx, y) => oval(dx, y, 28.5, 43, 5.4, 8, 3), "tangerine", { cx: 28, cy: 42, rx: 6, ry: 9 });
      p.add((dx, y) => y > 51 && y < 56.5 && dx > -29 && dx < -10 && Math.abs(y - 51 - (dx + 29) * 0.16) < 1.7, "charcoal", { flat: true });
      p.ball(-10.5, 54.5, 3, 2.6, "soot");
    }, { open: true }],
    clothes: ["Ground Control Shirt", (p) => {
      p.body("linen", 83);
      p.collar("linen", 68);
      p.tie("navy");
      p.block(6.5, 70, 14, 76, "sky");
      p.dots([[8.5, 71], [9.5, 71], [10.5, 71]], COLORS.w);
      p.belt("charcoal", 79);
    }, { wear: { legs: "charcoal" } }],
  }),
  ...costume("uncommon", {
    hat: ["Star Cadet Cap", (p) => {
      p.dome("suit", { rx: 29, top: 3, base: 25 });
      p.band("tangerine", 20, 26, 28);
      p.add((dx, y) => oval(dx, y, 0, 27, 24, 4.4, 2.4), "suit", { cy: 26, rx: 25, ry: 5 });
      p.art(["...y...", "...y...", "yyyyyyy", ".yyyyy.", ".yy.yy."], 40, 11, COLORS, true);
    }],
    clothes: ["Star Cadet Jumpsuit", (p) => {
      p.body("suit", 86, { lines: (dx, y) => Math.abs(dx) < 0.6 });
      p.pair((dx, y) => y > 58 && y < 70 && dx > 9 && dx < 12.5, "tangerine", { flat: true });
      p.belt("tangerine", 76);
      p.art([".y.", "yyy", "y.y"], 33, 71, COLORS);
    }, { wear: { sleeves: "suit", legs: "suit" } }],
  }),
  ...costume("uncommon", {
    hat: ["Little Green Alien Mask", (p) => {
      for (const side of [-1, 1]) {
        p.add((dx, y) => y > -1 && y < 12 && Math.abs(dx - side * (10 + (12 - y) * 0.5)) < 1.7, "basil", { flat: true });
        p.ball(side * 16.5, -1, 4, 4, "slime");
      }
      p.hood("slime", { open: () => false, rx: 32, top: 6, bottom: 63 });
      // Big dark eyes and a small smile.
      p.pair((dx, y) => oval(dx - (y - 38) * 0.35, y, 13, 39, 9, 11, 2.2), "coal", { cx: 12, cy: 38, rx: 11, ry: 13, shine: false });
      p.dots([[-17, 34], [-16, 34], [-17, 35], [-16, 35], [-15, 34], [8, 34], [9, 34], [10, 34], [8, 35], [9, 35]], "#ffffff");
      p.dots([[-4, 55], [-3, 56], [-2, 56], [-1, 56], [0, 56], [1, 56], [2, 56], [3, 55]], COLORS.k);
    }],
    clothes: ["Little Green Alien Suit", (p) => {
      p.body("chrome", 86, { lines: (dx, y) => Math.abs(dx) < 0.6 && y > 80 });
      p.add((dx, y) => y > 58 && y < 78 - Math.abs(dx) * 1.1 && Math.abs(dx) < 14, "violet", { flat: true });
      p.ball(0, 68, 4, 4, "slime");
      p.belt("violet", 77);
    }, { wear: { sleeves: "chrome", legs: "chrome", gloves: "slime" } }],
  }),
  ...costume("uncommon", {
    hat: ["Astronaut Helmet", (p) => {
      helmet(p, "linen", "tangerine");
      p.pair((dx, y) => oval(dx, y, 31, 40, 4.6, 7.5, 3), "iron", { cx: 31, cy: 40, rx: 5, ry: 8 });
      p.art(["rrwwbb", "rwwwwb", "rrwwbb"], 40, 9, COLORS, true);
    }],
    clothes: ["Astronaut Suit", (p) => {
      suit(p, "linen", "tangerine");
      p.dots([[-7, 67], [-6, 67], [-7, 68], [-6, 68]], COLORS.r);
      p.dots([[-3, 67], [-2, 67], [-3, 68], [-2, 68]], COLORS.b);
      p.dots([[2, 67], [3, 67], [4, 67], [5, 67], [6, 67], [2, 69], [3, 69], [4, 69], [2, 71], [3, 71], [4, 71], [5, 71]], COLORS.S);
      p.dots([[-7, 71], [-6, 71], [-7, 72], [-6, 72]], COLORS.e);
    }, { wear: { sleeves: "linen", legs: "linen", gloves: "tangerine" } }],
  }),
  ...costume("uncommon", {
    hat: ["Tin Robot Head", (p) => {
      p.block(-1.8, -1, 1.8, 10, "iron");
      p.ball(0, -1, 4, 4, "berry");
      p.pair((dx, y) => oval(dx, y, 32, 40, 4.4, 8, 3), "copper", { cx: 32, cy: 40, rx: 5, ry: 9 });
      const eyes = (dx, y) => Math.abs(Math.abs(dx) - 10.5) < 8 && y > 31 && y < 49;
      p.add((dx, y) => Math.abs(dx) < 31.5 - Math.max(0, 11 - y) && y > 7 && y < 63 && !eyes(dx, y), "iron", { cy: 32, rx: 34, ry: 36, lines: (dx, y) => Math.abs(y - 24) < 0.6 });
      p.pair((dx, y) => Math.abs(dx - 10.5) < 10 && y > 29 && y < 51 && !eyes(dx, y), "copper", { flat: true });
      p.block(-11, 53, 11, 59.5, "charcoal", { lines: (dx) => mod(Math.floor(dx), 4) === 0 });
      p.studs([[25, 13], [25, 56]], "#e8f1f4", "#657080");
    }],
    clothes: ["Tin Robot Body", (p) => {
      p.body("iron", 86);
      p.block(-11, 63, 11, 76, "charcoal");
      p.ball(-5.5, 69.5, 4, 4, "bone");
      p.dots([[-6, 68], [-6, 69], [-5, 70]], COLORS.r);
      p.dots([[2, 66], [3, 66], [5, 66], [6, 66], [2, 67], [3, 67], [5, 67], [6, 67]], COLORS.y);
      p.dots([[2, 70], [3, 70], [5, 70], [6, 70], [2, 71], [3, 71], [5, 71], [6, 71]], COLORS.c);
      p.belt("copper", 78);
    }, { wear: { sleeves: "iron", legs: "iron", gloves: "copper" } }],
  }),
  ...costume("rare", {
    hat: ["Three-Eyed Ambassador Mask", (p) => {
      // Ear frills, a tall head and one eye on a stalk.
      p.pair((dx, y) => oval(dx, y, 31, 36, 8, 11, 1.7), "candy", { cx: 31, cy: 34, rx: 9, ry: 12, lines: (dx, y) => dx > 0 ? false : false });
      p.block(-3, 0, 3, 12, "plum");
      p.hood("plum", { open: (dx, y) => oval(Math.abs(dx), y, 10.2, 40.5, 7.4, 7.4), rx: 30.5, top: 7, bottom: 63 });
      p.pair((dx, y) => oval(dx, y, 10.2, 40.5, 9, 9) && !oval(dx, y, 10.2, 40.5, 6.8, 6.8), "candy", { flat: true });
      p.ball(0, 0, 8, 6.6, "linen", { shine: false });
      p.ball(0.5, 0.4, 3.6, 3.8, "teal");
      p.dots([[0, 0], [0, 1], [1, 0], [1, 1]], COLORS.k);
      for (const [x, y] of [[-20, 22], [-14, 16], [18, 20], [12, 15], [-22, 52], [21, 53]]) p.ball(x, y, 2.6, 2.6, "candy", { flat: true });
      p.dots([[-4, 54], [-3, 55], [-2, 56], [-1, 56], [0, 56], [1, 56], [2, 55], [3, 54]], COLORS.k);
    }],
    clothes: ["Three-Eyed Ambassador Robe", (p) => {
      p.cape("violet");
      p.robe("chrome");
      p.add((dx, y) => y > 58 && y < 86.5 && Math.abs(dx) < 6, "violet", { flat: true });
      p.add((dx, y) => oval(dx, y, 0, 59, 17, 10, 2.4) && y > 57, "candy", { cy: 62, rx: 18, ry: 12, shine: false });
      p.ball(0, 70, 4.2, 4.2, "glow");
      for (const y of [77, 81]) p.dots([[-1, y], [0, y], [-1, y + 1], [0, y + 1]], COLORS.y);
    }, { wear: { sleeves: "chrome", legs: "violet", gloves: "plum" } }],
  }),
  ...costume("legendary", {
    hat: ["Nebula Voyager Helmet", (p) => {
      helmet(p, themed("space", "nebula"), "gold");
      p.art(["...y...", "..yly..", "yylwlyy", "..yly..", "...y..."], 40, 6, COLORS, true);
      // A ringed planet orbits each ear.
      for (const side of [-1, 1]) {
        p.ball(side * 32, 38, 6, 6, side < 0 ? "tangerine" : "glow");
        p.add((dx, y) => Math.abs(y - 38 + (dx - side * 32) * 0.35) < 1.6 && Math.abs(dx - side * 32) < 7.8, "gold", { flat: true });
      }
      p.twinkle([[-24, 8], [14, 3], [27, 20], [0, 8], [-14, 4]]);
    }],
    clothes: ["Nebula Voyager Suit", (p) => {
      p.cape(themed("violet", "stars"));
      p.body(themed("space", "nebula"), 86);
      p.pair((dx, y) => torso(84)(dx, y) && Math.abs(dx - 11) < 1.7, "gold", { flat: true });
      p.belt("gold", 77);
      p.ball(0, 69, 5.4, 5.4, "gold");
      p.ball(0, 69, 3.6, 3.6, "glow");
      // A ringed planet on a tether, and a star map in the other hand.
      p.pole([27, 80], [32, 64], "chrome", 1.7);
      p.ball(32, 57, 5.8, 5.8, "tangerine");
      p.add((dx, y) => { const v = y - 57 + (dx - 32) * 0.34; return Math.hypot((dx - 32) / 8, v / 2.6) < 1 && Math.hypot((dx - 32) / 5.6, v / 1.2) > 1 && !(y < 56.4 && Math.abs(dx - 32) < 5); }, "gold", { flat: true });
      p.add((dx, y) => dx > -39 && dx < -24 && y > 70 + Math.sin(dx) * 0.5 && y < 85, "glow", { flat: true });
      p.fill((dx, y) => dx > -37 && dx < -26 && y > 72 && y < 83 && (Math.floor(dx) % 4 === 0 || Math.floor(y) % 4 === 0), "#1d6f68");
      p.dots([[-35, 74], [-31, 79], [-28, 75]], "#ffffff");
      p.twinkle([[-8, 80], [9, 64], [33, 57]]);
    }, { wear: { sleeves: "space", legs: "space", gloves: "gold" } }],
  }),
];
