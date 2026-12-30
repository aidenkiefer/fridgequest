// The summer set: jokes and holiday clothes, the same art for every chef.
// Drawn like gear.mjs, with no generation.
import { makeCanvas, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { PALETTES, THEMES } from "../rd/tools/cosmetic-designs.mjs";
import "./classics.mjs"; // registers the linen palette
import { area, asHat, dye, lit } from "./gear.mjs";
import { oval, region } from "./heads.mjs";
import { BIB, CUSTOM, H, INK, W, hatCol, hatRow, rowsOf, shape } from "./template.mjs";

const canvas = () => makeCanvas(W, H);
const put = (c, x, y, color) => { if (x >= 0 && y >= 0 && x < W && y < H) setPixel(c, x, y, hexToRgb(color)); };
const mod = (a, n) => ((a % n) + n) % n;
const plain = (palette) => ({ palette });
const themed = (palette, theme) => ({ palette, theme });

// ---- prints ---------------------------------------------------------------
const INKS = {
  p: ["#ff8fb8", "#d0628e"], P: ["#f0568e", "#b8386c"], w: ["#fffdf2", "#dcd0b4"], y: ["#ffd44f", "#e09a2c"], g: ["#7dbe62", "#4f8a48"], G: ["#3f7038", "#2c5230"],
  o: ["#ff9638", "#d4622a"], d: ["#4c3a48", "#3a2c38"],
};
const MOTIFS = {
  hibiscus: [".pp.pp.", "ppppppp", ".ppypp.", "ppppppp", ".pp.pp."],
  pineapple: ["g.g.g", ".ggg.", ".yoy.", "yoyoy", "oyoyo", ".yoy."],
  palm: [".gg.gg.", "ggGgGgg", "g..G..g", "...G...", "...G..."],
  flamingo: ["..PP..", ".PP.P.", "....PP", ".PPPP.", "PPPPP.", ".PPP..", "..d...", "..d..."],
};
for (const [name, rows] of Object.entries(MOTIFS)) {
  const h = rows.length + 3;
  // One column of prints down the middle of each shirt panel, half a step apart.
  THEMES[name] = { label: name[0].toUpperCase() + name.slice(1), cell(x, y) {
    const right = x >= 40;
    const letter = rows[mod(y - 62 + (right ? Math.floor(h / 2) : 0), h)]?.[x - (right ? 50 : 30) + Math.floor(rows[0].length / 2)];
    return letter && letter !== "." ? INKS[letter] : null;
  } };
}

// ---- parts ----------------------------------------------------------------
const TORSO = [13, 13, 13, 13, 13, 13, 14, 15, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16];
const torso = (rows = 24) => shape(rowsOf(TORSO.slice(0, rows), 58), { open: true });
function trunks(c, cloth) {
  dye(c, lit(region((dx, y) => { const d = Math.abs(dx); return y > 78 && y < 86 && d < 16.5 && (y < 82 || d > 1); }), { cy: 80, rx: 17, ry: 30, shine: false }), cloth);
  for (const [x, y] of [[38, 81], [37, 82], [37, 83], [41, 81], [42, 82], [42, 83]]) put(c, x, y, "#fffdf2");
}

const WEAR = {
  "tropical-shirt"({ cloth }) {
    const c = canvas();
    dye(c, torso(), plain("linen"));
    // Two open panels with a folded collar over the tee.
    const inner = (y) => 5 - Math.max(0, 66 - y) * 0.2;
    dye(c, lit(region((dx, y) => y > 57 && y < 83 && Math.abs(dx) > inner(y) && Math.abs(dx) < 16.6), { cy: 66, rx: 17, ry: 40, shine: false }), cloth);
    dye(c, lit(region((dx, y) => { const d = Math.abs(dx); return y > 59 && y < 69 && d > inner(y) && d < 12.5 - Math.max(0, y - 63) * 1.1; }), { flat: true }), plain(cloth.palette));
    return c;
  },
  "swim-ring"({ cloth, trim }) {
    const c = canvas();
    dye(c, torso(23), trim);
    for (let x = 27; x < 53; x += 1) { put(c, x, 65, "#fffdf2"); put(c, x, 66, x > 47 ? "#dcd0b4" : "#fffdf2"); }
    trunks(c, plain("berry"));
    // The ring sits at the waist, with the duck's head in front.
    dye(c, lit(region((dx, y) => oval(dx, y, 0, 77, 17.5, 5.4, 2.6)), { cy: 75.6, rx: 18, ry: 5.6 }), cloth);
    dye(c, lit(region((dx, y) => oval(dx, y, 0, 70.6, 6.6, 6.2)), { cy: 70, rx: 7.4, ry: 6.8 }), cloth);
    for (const x of [37, 42]) { put(c, x, 69, INK); put(c, x, 70, INK); }
    for (let x = 37; x < 43; x += 1) { put(c, x, 71, INK); put(c, x, 72, "#ff9638"); put(c, x, 73, "#d4622a"); put(c, x, 74, INK); }
    for (const x of [36, 43]) { put(c, x, 72, INK); put(c, x, 73, INK); }
    return c;
  },
  "six-pack-apron"({ cloth }) {
    const c = canvas();
    dye(c, shape(rowsOf([...BIB, 15, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 15, 14, 12], 58), { open: true }), cloth);
    // Six soda cans, two across and three down.
    [63, 69, 75].forEach((top, row) => [32, 40].forEach((left, column) => {
      const color = PALETTES[["berry", "tangerine", "sky"][row]];
      for (let y = 0; y < 7; y += 1) for (let x = 0; x < 9; x += 1) {
        if ((x === 0 || x === 8) && (y === 0 || y === 6)) continue;
        const rim = x === 0 || x === 8 || y === 0 || y === 6;
        const metal = y === 1 ? "#e8f1f4" : y === 5 ? "#a9bfca" : null;
        put(c, left - 1 + x, top - 1 + y, rim ? INK : metal ?? (x === 2 ? color.light : y === 3 && x > 2 && x < 7 ? "#fffdf2" : x > 5 ? color.shade : color.base));
      }
      if (column === 0 && row === 0) put(c, left + 3, top, "#7690a0");
    }));
    return c;
  },
  "coconut-top"({ cloth, trim }) {
    const c = canvas();
    dye(c, torso(), plain("linen"));
    trunks(c, cloth);
    // Two whole, hairy coconuts on a string, worn over the tee.
    for (const side of [-1, 1]) for (let y = 60; y < 66; y += 1) { const x = 40 + side * (10 - Math.floor((y - 60) * 0.4)); put(c, x, y, "#5c9a4a"); put(c, x + 1, y, "#3f7038"); }
    for (let x = 25; x < 55; x += 1) { put(c, x, 71, "#5c9a4a"); put(c, x, 72, "#3f7038"); }
    for (const side of [-1, 1]) {
      const husk = (dx, y) => oval(dx, y, side * 6.4, 70, 6, 5.8);
      dye(c, lit(region(husk), { cx: side * 6.4, cy: 69, rx: 6.6, ry: 6.4, shine: false }), trim);
      const middle = 40 + side * 6.4;
      for (const [a, b] of [[-4, 0], [-3, 3], [-2, -3], [-1, 1], [1, -2], [2, 2], [3, -1], [0, 4]]) for (let i = 0; i < 2; i += 1) put(c, Math.floor(middle + a + i), 70 + b, i ? PALETTES[trim.palette].shade : PALETTES[trim.palette].light);
    }
    return c;
  },
};

const HATS = {
  "snorkel-set"({ cloth, trim }) {
    const c = canvas();
    // A swim cap, then the snorkel, strap and mask pushed up on the forehead.
    dye(c, lit(area((dx, y) => oval(dx, y, 0, 31, 28, 23, 2.3) && y < 31.5), { cy: 28 }), cloth);
    dye(c, lit(area((dx, y) => Math.abs(dx - 30.5) < 2.7 && y > 5 && y < 38), { flat: true }), trim);
    dye(c, lit(area((dx, y) => Math.abs(dx - 30.5) < 2.7 && y > 0 && y < 6.5), { flat: true }), plain("berry"));
    dye(c, lit(area((dx, y) => oval(dx, y, 0, 31, 28.6, 23, 2.3) && y > 18 && y < 24), { flat: true }), plain("charcoal"));
    dye(c, lit(area((dx, y) => oval(dx, y, 0, 21, 20, 9.4, 3.4) && !(Math.abs(dx) < 4 - (30 - y) * 0.45 && y > 25)), { cy: 20, rx: 22, ry: 10, shine: false }), trim);
    dye(c, lit(area((dx, y) => oval(dx, y, 0, 20.4, 16.4, 6, 3.4)), { cy: 20, rx: 18, ry: 7, shine: false }), plain("sky"));
    for (let i = 0; i < 6; i += 1) for (const at of [-10, -6.5]) put(c, Math.floor(hatCol(at)) - i + 3, Math.round(hatRow(18)) + i, "#e8f8ff");
    return c;
  },
};
Object.assign(CUSTOM, Object.fromEntries(Object.entries(HATS).map(([name, draw]) => [name, asHat(draw)])), WEAR);

// ---- the collection -------------------------------------------------------
const shirt = (name, palette, print) => ({ name: `${name} Tropical Shirt`, slot: "apron", rarity: "uncommon", shape: "tropical-shirt", cloth: themed(palette, print) });
export const SUMMER_DESIGNS = [
  shirt("Hibiscus", "teal", "hibiscus"), shirt("Pineapple", "navy", "pineapple"), shirt("Palm", "tangerine", "palm"), shirt("Flamingo", "mint", "flamingo"),
  { name: "Duck Ring", slot: "apron", rarity: "rare", shape: "swim-ring", cloth: plain("lemon"), trim: plain("teal") },
  { name: "Six-Pack Apron", slot: "apron", rarity: "rare", shape: "six-pack-apron", cloth: plain("navy") },
  { name: "Coconut Top", slot: "apron", rarity: "rare", shape: "coconut-top", cloth: themed("teal", "hibiscus"), trim: plain("cocoa") },
  { name: "Snorkel Set", slot: "hat", rarity: "rare", shape: "snorkel-set", cloth: plain("lemon"), trim: plain("tangerine") },
].map((design) => ({ slug: design.name.toLowerCase().replaceAll(" ", "-"), ...design }));
