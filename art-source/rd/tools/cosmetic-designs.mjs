// Themed cosmetic designs: new shapes, multicolor and placed patterns, ornaments.
//   node art-source/rd/tools/cosmetic-designs.mjs
// Shapes come from unedited Retro Diffusion candidates. Patterns and ornaments
// are drawn here by hand, so new combinations cost no credits.
// Exports are candidate size. The chef previews are automatic squeezes, not fitted layers.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { alphaAt, blit, bounds, fill, makeCanvas, scaleNearest, setPixel } from "../../cosmetics/tools/lib/canvas.mjs";
import { baseChef, renderChef } from "../../cosmetics/tools/lib/chef.mjs";
import { drawText } from "../../cosmetics/tools/lib/font.mjs";
import { hexToRgb, patternCell } from "../../cosmetics/tools/lib/palettes.mjs";
import { encodePng } from "../../cosmetics/tools/lib/png.mjs";
import { PALETTES as CLOTHS, PATTERNS, TEMPLATES as FIRST, masksFrom } from "./cosmetic-variations.mjs";

const rd = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const W = 40;
const H = 44;
const INK = "#442336";
const ROLES = ["outline", "details", "light", "shade", "cloth"];

export const PALETTES = {
  ...CLOTHS,
  steel: { label: "Steel", base: "#a9bfca", light: "#e8f1f4", shade: "#7690a0", accent: "#fffdf5", accentShade: "#d5e3e8" },
  strawberry: { label: "Strawberry", base: "#ff695b", light: "#ffc0a8", shade: "#bd3648", accent: "#fff1bf", accentShade: "#e4c590" },
  melon: { label: "Melon", base: "#ff8b89", light: "#ffc0bc", shade: "#d64555", accent: "#fffdf5", accentShade: "#e4d3b0" },
  comb: { label: "Honeycomb", base: "#ffe48a", light: "#fff6cf", shade: "#efc04e", accent: "#fffdf5", accentShade: "#e4d3b0" },
  night: { label: "Night", base: "#434c8c", light: "#6f7bc0", shade: "#2d3263", accent: "#fff1bf", accentShade: "#d9b98a" },
  pond: { label: "Pond", base: "#2f7fa8", light: "#6fc0dc", shade: "#1f5a80", accent: "#8fd0f0", accentShade: "#5a9cc4" },
};

// ---- shapes ---------------------------------------------------------------
const is = (...list) => (c) => list.includes(c);
const ink = is("482835", "70407a");
const INNER = [255, 255, 255];
const SHAPES = {
  "button-mushroom-cap": {
    name: "Button Mushroom Cap", slot: "hat", source: "button-mushroom-cap/lite-0.png",
    classify(x, y, c) {
      if (ink(c)) return ["main", "outline"];
      if (y >= 30 && is("fff1bf", "e4c590", "e6a457")(c)) return ["trim", c === "fff1bf" ? "cloth" : "shade"];
      if (y < 20 && is("fff1bf", "e4c590", "e6a457")(c)) return ["main", "light"];
      return ["main", c === "b56f3d" ? "cloth" : "shade"];
    },
  },
  "sunny-side-beret": {
    name: "Sunny-Side Beret", slot: "hat", source: "sunny-side-beret/lite-0.png",
    classify(x, y, c) {
      if (ink(c)) return ["main", y > 28 ? "outline" : "cloth"];
      const glint = (y === 17 && (x === 17 || x === 18)) || (y === 18 && x === 16);
      if (glint) return ["trim", "light"];
      if (x >= 12 && x <= 27 && y >= 15 && y <= 24 && !is("fffdf2", "d5e3e8")(c)) {
        return ["trim", is("ffd44f", "e4c590")(c) ? "cloth" : "shade"];
      }
      return ["main", c === "fffdf2" ? "cloth" : "shade"];
    },
  },
  "stockpot-helmet": {
    name: "Stockpot Helmet", slot: "hat", source: "stockpot-helmet/lite-0.png",
    classify(x, y, c) {
      if (ink(c)) return ["main", "outline"];
      if (y >= 13 && y <= 20 && (x <= 6 || x >= 32)) return ["trim", is("e6a457", "fff1bf", "ffc0a8", "e99a2c")(c) ? "cloth" : "shade"];
      if (is("fffdf2", "d5e3e8", "8fd0f0")(c)) return ["main", "light"];
      return ["main", c === "8fa9b6" ? "cloth" : "shade"];
    },
  },
  "knotted-kerchief": {
    name: "Knotted Kerchief", slot: "hat", source: "knotted-kerchief/lite-0.png",
    classify(x, y, c) {
      const which = y <= 14 || (y <= 16 && x >= 8 && x <= 30 && (x < 14 || x > 24)) ? "trim" : "main";
      if (c === "482835") return [which, "outline"];
      return [which, c === "ffc0a8" ? "light" : c === "ff695b" ? "cloth" : "shade"];
    },
  },
  "ruffle-cafe-apron": {
    name: "Ruffle Cafe Apron", slot: "apron", source: "ruffle-cafe-apron/lite-1.png",
    classify(x, y, c) {
      if (c === "482835" || (y === 19 && x >= 12 && x <= 27) || (x === 17 && y === 37)) return ["main", "outline"];
      // The dark arc that splits skirt from ruffle, as its height per column.
      const arc = 37 - Math.max(0, Math.round((Math.abs(x - 19) - 4) * 0.42));
      const bib = y >= 9 && y <= 18 && x >= 12 && x <= 27;
      const skirt = y >= 22 && y < arc && x >= 5 && x <= 34;
      if (!bib && !skirt) return ["trim", is("ff695b", "ff9638", "e6a457")(c) ? "cloth" : "shade"];
      if (is("fff1bf", "ffd44f", "ffc0a8", "e4c590")(c)) return ["main", x < 27 ? "light" : "cloth"];
      return ["main", c === "ff9638" ? "cloth" : "shade"];
    },
  },
  "kitchen-overalls": {
    name: "Kitchen Overalls", slot: "apron", source: "kitchen-overalls/lite-1.png",
    classify(x, y, c) {
      const button = (y === 11 || y === 12) && ((x >= 11 && x <= 14) || (x >= 24 && x <= 27));
      if (button && is("fffdf2", "ffd44f")(c)) return ["main", "details", c === "fffdf2" ? "#fff1bf" : "#ffd44f"];
      if (y >= 10 && y <= 13 && c === "7d4a37") return ["main", "outline"];
      if (ink(c) || y === 37) return ["main", "outline"];
      if (x >= 15 && x <= 24 && y >= 15 && y <= 22 && c !== "e6a457") {
        return ["trim", is("9a6a50", "b56f3d")(c) ? "outline" : c === "e4c590" ? "shade" : "cloth"];
      }
      if (y >= 38) return ["trim", c === "e4c590" ? "cloth" : "shade"];
      if (is("8fa9b6", "d5e3e8")(c) || (x < 11 && is("e4c590", "e99a2c")(c))) return ["main", "light"];
      return ["main", is("e6a457", "e4c590")(c) ? "cloth" : "shade"];
    },
  },
};
export const TEMPLATES = { ...FIRST, ...SHAPES };

// Where pocket ornaments go: [center x, pocket top y, pocket center y].
const POCKETS = {
  "stitch-pocket-apron": [19, 26, 32], "market-pocket-apron": [19, 27, 34], "kitchen-overalls": [19, 15, 19],
};
// Automatic squeeze for the rough chef preview: source box, then x, y, width, height.
const SQUEEZE = {
  "stitch-pocket-apron": [[5, 11, 35, 43], [12, 29, 16, 10]], "market-pocket-apron": [[6, 11, 33, 44], [12, 29, 16, 10]],
  "apple-hat": [[1, 5, 39, 39], [7, 0, 27, 15]], "little-lemon-beret": [[1, 8, 39, 35], [7, 0, 27, 15]],
  "button-mushroom-cap": [[2, 8, 38, 38], [6, 0, 28, 15]], "sunny-side-beret": [[2, 11, 38, 34], [5, 2, 30, 13]],
  "stockpot-helmet": [[1, 7, 39, 38], [5, 0, 30, 15]], "knotted-kerchief": [[2, 5, 38, 32], [5, 2, 30, 17]],
  "ruffle-cafe-apron": [[0, 9, 40, 43], [10, 29, 20, 11]], "kitchen-overalls": [[7, 10, 32, 41], [12, 29, 16, 14]],
};

// ---- small art ------------------------------------------------------------
// One letter per color, with the darker version used inside shaded cloth.
const COLOR = {
  C: ["#fff1bf", "#e4c590"], W: ["#fffdf2", "#e4d3b0"], Y: ["#ffd44f", "#e99a2c"], y: ["#e99a2c", "#c47a22"],
  o: ["#ff9638", "#d4622a"], O: ["#d4622a", "#a84a22"], r: ["#ff695b", "#bd3648"], R: ["#bd3648", "#8c2838"],
  k: ["#ffc0a8", "#e08f80"], l: ["#c5e88a", "#7dbe62"], v: ["#7dbe62", "#43804a"], V: ["#43804a", "#2f5f38"],
  t: ["#e6a457", "#b56f3d"], B: ["#b56f3d", "#7d4a37"], b: ["#7d4a37", "#5a3428"], P: ["#a866a8", "#70407a"],
  a: ["#8fd0f0", "#4a8fbd"], g: ["#d5e3e8", "#8fa9b6"], h: ["#ffe48a", "#efc04e"], "#": [INK, INK],
};
export const at = (rows, x, y) => {
  const c = rows[y]?.[x];
  return c && c !== "." ? COLOR[c] : null;
};
const mod = (a, n) => ((a % n) + n) % n;
const wheel = (big, rind, pulp) => (big
  ? ["..RRRRR..", ".RPPWPPR.", "RPWPWPWPR", "RPPWWWPPR", "RWWWWWWWR", "RPPWWWPPR", "RPWPWPWPR", ".RPPWPPR.", "..RRRRR.."]
  : [".RRR.", "RPWPR", "RWWWR", "RPWPR", ".RRR."]).map((row) => row.replaceAll("R", rind).replaceAll("P", pulp));

// Themed patterns. cell(x, y, box) returns [color, shade] or null for plain cloth.
// box: l, t, r, b, cx, cy, big, plus top(x) and bottom(x) of the cloth in a column.
const DRIP = [4, 7, 8, 6, 3, 2, 3, 6, 10, 11, 9, 4, 2, 3, 5, 5, 3];
export const THEMES = {
  citrus: {
    label: "Citrus Slice", cloth: "mint",
    cell(x, y, box) {
      const size = box.big ? 16 : 12;
      const [u, v] = [mod(x - box.l - 1, size), mod(y - box.t - 1, size)];
      const half = size / 2;
      return at(wheel(box.big, "y", "Y"), u, v) ?? at(wheel(box.big, "O", "o"), u - half, v - half);
    },
  },
  strawberry: {
    label: "Strawberry Patch", cloth: "strawberry",
    cell(x, y, box) {
      const depth = y - box.top(x);
      const tooth = box.big ? [4, 3, 2, 1, 2, 3][mod(x - box.l, 6)] : [2, 1, 1, 2][mod(x - box.l, 4)];
      if (depth < tooth) return depth < tooth - 1 || !box.big ? COLOR.v : COLOR.V;
      const [u, v] = box.big ? [mod(x, 8), mod(y, 8)] : [mod(x, 6), mod(y, 4)];
      const seed = box.big ? (u === 1 && (v === 1 || v === 2)) || (u === 5 && (v === 5 || v === 6)) : (u === 1 && v === 1) || (u === 4 && v === 3);
      return seed ? COLOR.C : null;
    },
  },
  watermelon: {
    label: "Watermelon", cloth: "melon",
    cell(x, y, box) {
      const up = box.bottom(x) - y;
      const rind = box.big ? ["V", "V", "v", "v", "W"] : ["V", "v", "W"];
      if (up < rind.length) return COLOR[rind[up]];
      const [u, v] = box.big ? [mod(x + 2, 10), mod(y, 10)] : [mod(x, 6), mod(y, 6)];
      const seed = box.big ? (u === 2 && (v === 2 || v === 3)) || (u === 7 && (v === 7 || v === 8)) : (u === 1 && v === 1) || (u === 4 && v === 4);
      return seed ? COLOR["#"] : null;
    },
  },
  honey: {
    label: "Honey Drip", cloth: "comb", legendary: true,
    cell(x, y, box) {
      const depth = y - box.top(x);
      const i = mod(x - box.l, DRIP.length);
      const length = box.big ? DRIP[i] : Math.ceil(DRIP[mod(i * 2, DRIP.length)] / 2);
      if (depth < length) {
        if (depth === length - 1 && box.big) return COLOR.O;
        return box.big && depth > 0 && depth < length - 3 && (i === 1 || i === 8) ? COLOR.C : COLOR.y;
      }
      if (!box.big) return mod(x + 2 * mod(y >> 1, 2), 4) === 0 ? COLOR.Y : null;
      return at(["..YYYY....", ".Y....Y...", "Y......YYY", ".Y....Y..."], mod(x, 10), mod(y, 4));
    },
  },
  midnight: {
    label: "Midnight Snack", cloth: "night", legendary: true,
    cell(x, y, box) {
      const moon = box.big
        ? ["...YYYY..", "..YYYY...", ".YYyY....", ".YYYY....", ".YYYY...Y", ".YyYYY.YY", "..YYYYYY.", "...YYYY.."]
        : [".YY.", "YY..", "YY.Y", ".YYY"];
      // With a pocket in the way, the moon sits just below it.
      const drop = box.pocket ? box.focusY - box.cy + (box.big ? 6 : 2) : box.big ? -7 : -3;
      const [mx, my] = [box.l + (box.big ? 5 : box.pocket ? 2 : 4), box.cy + drop];
      const hit = at(moon, x - mx, y - my);
      if (hit) return hit;
      if (x >= mx - 1 && x <= mx + moon[0].length && y >= my - 1 && y <= my + moon.length) return null;
      if (box.big) {
        const [u, v] = [mod(x - box.cx, 11), mod(y - box.cy + 3 * mod(Math.floor((x - box.cx) / 11), 2), 9)];
        if ((u === 5 && v >= 3 && v <= 5) || (v === 4 && u >= 4 && u <= 6)) return COLOR.C;
        return (u === 1 && v === 1) || (u === 9 && v === 7) ? COLOR.a : null;
      }
      return mod(x * 5 + y * 3, 17) === 0 ? COLOR.C : null;
    },
  },
  koi: {
    label: "Koi Pond", cloth: "pond", legendary: true,
    cell(x, y, box) {
      const fish = box.big
        ? ["....oooo.....", "W..ooWWooo...", "WWoooWWooo#o.", ".WooWWoooooo.", "WWooooooWoo..", "W...oooWW....", ".....oo......"]
        : ["W.ooo..", "WWoWo#o", "W.oooo."];
      const [fx, fy] = [box.focusX - (fish[0].length >> 1), box.focusY - (fish.length >> 1)];
      const hit = at(fish, x - fx, y - fy);
      if (hit) return hit;
      if (x >= fx - 1 && x <= fx + fish[0].length && y >= fy - 1 && y <= fy + fish.length) return null;
      const ripple = box.big ? ["..aaaa....", ".a....a...", "..........", ".......aa.", "..........", ".........."] : [".aa...", "......", "......", "....a."];
      const row = mod(y - box.t, ripple.length);
      const shift = 4 * mod(Math.floor((y - box.t) / ripple.length), 2);
      return at(ripple, mod(x + shift, ripple[0].length), row);
    },
  },
};

// Ornaments. Ink is added around the raised ones automatically.
export const TOPPERS = {
  cherry: { label: "Cherry", big: ["....VVll.", "...V.Vv..", "..V...V..", ".V....V..", "rrr..rrr.", "rkrr.rkrr", "rrrR.rrrR", ".RR...RR."], small: ["..V..", ".V.V.", "rk.rk", "rR.rR"] },
  butter: { label: "Butter Pat", big: ["CCCCCCCy", "CYYYYYYy", "YYYYYYYy", "YYYYYYyy", ".Y...Y.."], small: ["CYYy", "YYYy"] },
  sprig: { label: "Herb Sprig", big: ["...l...", "..lv...", "l..v..l", "lv.v.vl", ".vvVvv.", "l..V..l", ".vvVvv.", "...V..."], small: ["..l..", "l.v.l", ".vVv."] },
  star: { label: "Star Pick", big: ["....Y....", "....Y....", "...CYy...", "YYYYYYYyy", ".YYYYYyy.", "..YYYyy..", ".YYy.yyy.", ".Y..t..y.", "....t...."], small: ["..Y..", "YYYYy", ".Yyy.", ".y.y."] },
};
export const POCKET_ORNAMENTS = {
  spoon: { label: "Wooden Spoon", peek: true, big: [".ttt.", "ttBtt", "tBBtB", ".tBB.", "..t..", "..t..", "..t.."], small: ["tB", "tB"] },
  carrot: { label: "Carrot Tops", peek: true, big: ["l..l..l..", "vl.v.lv.l", ".vvv.vvv.", "..v...v..", ".ooo.ooo.", ".oOo.oOo."], small: ["l.l.l", "ooOoo"] },
  heart: { label: "Heart Patch", big: [".rr.rr.", "rkrrrrr", "rrrrrrR", ".rrrrR.", "..rrR..", "...R..."], small: ["r.r", "rrr", ".R."] },
  paw: { label: "Cat Paw", big: ["..kk.kk..", "..kk.kk..", "kk.....kk", "kk.kkk.kk", "..kkkkk..", "..kkkkk.."], small: ["k.k", ".k.", "kkk"] },
};
Object.assign(POCKET_ORNAMENTS, {
  star: { label: "Peeking Star", peek: true, big: ["...Y...", "..CYy..", "YYYYYyy", ".YYYyy.", ".YYyyy."], small: [".Y.", "YYy"] },
  lily: { label: "Water Lily", peek: true, big: ["...k...", "k.kWk.k", "kkkWkkk", ".krrrk.", "vvvvvvv"], small: ["k.k", "kWk"] },
});
export const EDGES = {
  lace: { label: "Lace", cell: (x, y, box) => {
    const up = box.bottom(x) - y;
    if (box.big) return up < 2 || (up < 4 && mod(x, 4) < 3) ? (up === 1 && mod(x, 4) === 1 ? null : COLOR.W) : null;
    return up < 1 || (up < 2 && mod(x, 2)) ? COLOR.W : null;
  } },
  icing: { label: "Icing", cell: (x, y, box) => {
    const long = box.big ? [7, 9, 10, 9, 7, 6, 6, 8, 12, 13, 12, 8, 6][mod(x - box.l, 13)] : [3, 5, 5, 3, 4, 6, 4][mod(x - box.l, 7)];
    const depth = y - box.top(x);
    if (depth >= long) return null;
    const sprinkle = box.big && depth > 1 && depth < long - 2 && mod(x * 3 + y * 5, 23) === 0;
    return sprinkle ? COLOR["rva"[mod(x + y, 3)]] : depth === long - 1 ? COLOR.g : COLOR.W;
  } },
  bunting: { label: "Bunting", cell: (x, y, box) => {
    const [size, drop] = box.big ? [6, box.t + 8] : [4, box.t + 1];
    const v = y - drop;
    if (v === 0 && box.big) return COLOR["#"];
    const u = mod(x - box.cx, size);
    const flag = COLOR["rYva"[mod(Math.floor((x - box.cx) / size), 4)]];
    const reach = size / 2 - Math.abs(u - (size / 2 - 0.5));
    return v > 0 && u < size - (box.big ? 1 : 0) && v <= Math.ceil(reach * 1.5) ? flag : null;
  } },
};

// ---- drawing --------------------------------------------------------------
function squeeze(parts, [x0, y0, x1, y1], [tx, ty, w, h]) {
  const out = { main: {}, trim: {} };
  for (const part of Object.values(out)) for (const role of ROLES) part[role] = makeCanvas(W, H);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const votes = new Map();
      let clear = 0;
      for (let i = 0; i < 16; i += 1) {
        const sx = Math.floor(x0 + ((x + ((i % 4) + 0.5) / 4) * (x1 - x0)) / w);
        const sy = Math.floor(y0 + ((y + ((i >> 2) + 0.5) / 4) * (y1 - y0)) / h);
        const which = ["trim", "main"].find((p) => ROLES.some((r) => alphaAt(parts[p][r], sx, sy)));
        if (!which) { clear += 1; continue; }
        const role = ROLES.find((r) => alphaAt(parts[which][r], sx, sy));
        const key = role === "outline" ? "ink" : `${which} ${role}`;
        const vote = votes.get(key) ?? { n: 0, which, role, sx, sy };
        vote.n += 1;
        votes.set(key, vote);
      }
      if (clear > 8) continue;
      const rim = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      const inkVote = votes.get("ink")?.n ?? 0;
      const best = [...votes.entries()].filter(([key]) => key !== "ink").map(([, vote]) => vote).sort((a, b) => b.n - a.n)[0];
      if (!best || inkVote >= (rim ? 4 : 7)) { setPixel(out.main.outline, tx + x, ty + y, hexToRgb(INK)); continue; }
      const source = parts[best.which][best.role].data;
      const from = (best.sy * W + best.sx) * 4;
      setPixel(out[best.which][best.role], tx + x, ty + y, best.role === "details" ? source.slice(from, from + 3) : INNER);
      if (best.role === "light" || best.role === "shade") setPixel(out[best.which].cloth, tx + x, ty + y, INNER);
    }
  }
  return out;
}

function boxOf(part, big, focus) {
  const [l, t, r, b] = bounds(part.cloth);
  const column = (x, step) => {
    for (let y = step > 0 ? 0 : H - 1; y >= 0 && y < H; y += step) if (alphaAt(part.cloth, x, y)) return y;
    return 0;
  };
  const [cx, cy] = [(l + r + 1) >> 1, (t + b + 1) >> 1];
  return { l, t, r, b, cx, cy, big, pocket: Boolean(focus), focusX: focus?.[0] ?? cx, focusY: focus?.[1] ?? cy, top: (x) => column(x, 1), bottom: (x) => column(x, -1) };
}

function paintPart(out, part, { palette, pattern, theme, edge }, box) {
  const ramp = PALETTES[palette];
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const has = (role) => alphaAt(part[role], x, y) > 0;
      if (has("outline")) setPixel(out, x, y, hexToRgb(INK));
      else if (has("details")) setPixel(out, x, y, part.details.data.slice((y * W + x) * 4, (y * W + x) * 4 + 3));
      else if (has("cloth")) {
        const shade = has("shade");
        const art = (edge && EDGES[edge].cell(x, y, box)) || (theme && THEMES[theme].cell(x, y, box));
        const accent = pattern && patternCell(PATTERNS[pattern], x, y);
        const color = art ? art[shade ? 1 : 0]
          : has("light") ? ramp.light : accent ? (shade ? ramp.accentShade : ramp.accent) : shade ? ramp.shade : ramp.base;
        setPixel(out, x, y, hexToRgb(color));
      }
    }
  }
}

function stamp(out, rows, left, top, raised) {
  const cell = (x, y) => at(rows, x, y);
  for (let y = -1; y <= rows.length; y += 1) {
    for (let x = -1; x <= rows[0].length; x += 1) {
      const [px, py] = [left + x, top + y];
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      const near = cell(x - 1, y) || cell(x + 1, y) || cell(x, y - 1) || cell(x, y + 1);
      if (cell(x, y)) setPixel(out, px, py, hexToRgb(cell(x, y)[0]));
      else if (raised && near) setPixel(out, px, py, hexToRgb(INK));
    }
  }
}

export function drawDesign(design, forChef = false) {
  const { shape, cloth, trim, topper, pocket } = design;
  let parts = masksFrom(TEMPLATES[shape]);
  if (topper) parts.main.details = makeCanvas(W, H); // drops the leaf or stem it replaces
  const pocketAt = POCKETS[shape];
  let spot = pocketAt;
  if (forChef) {
    const [from, [x, y, w, h]] = SQUEEZE[shape];
    const room = topper ? 3 : 0;
    const to = [x, y + room, w, h - room];
    parts = squeeze(parts, from, to);
    spot = pocketAt && [
      Math.round(to[0] + ((pocketAt[0] - from[0]) * w) / (from[2] - from[0])),
      Math.round(to[1] + ((pocketAt[1] - from[1]) * to[3]) / (from[3] - from[1])),
      Math.round(to[1] + ((pocketAt[2] - from[1]) * to[3]) / (from[3] - from[1])),
    ];
  }
  const out = makeCanvas(W, H);
  const box = boxOf(parts.main, !forChef, spot && [spot[0], spot[2]]);
  paintPart(out, parts.main, cloth, box);
  // A trim with no palette of its own carries the garment's pattern straight across.
  paintPart(out, parts.trim, trim ?? cloth, trim ? boxOf(parts.trim, !forChef) : box);
  const size = forChef ? "small" : "big";
  if (topper) {
    const rows = TOPPERS[topper][size];
    stamp(out, rows, box.cx - (rows[0].length >> 1), Math.max(forChef ? 0 : 1, box.t - rows.length + (forChef ? 1 : 2)), true);
  }
  if (pocket) {
    const { peek, [size]: rows } = POCKET_ORNAMENTS[pocket];
    stamp(out, rows, spot[0] - (rows[0].length >> 1), peek ? spot[1] - rows.length + (forChef ? 1 : 0) : spot[2] - (rows.length >> 1), peek && !forChef);
  }
  return out;
}

// ---- the collection -------------------------------------------------------
const theme = (id, extra) => ({ palette: THEMES[id].cloth, theme: id, ...extra });
const solid = (palette, extra) => ({ palette, ...extra });
export const DESIGNS = [
  ["Button Mushroom Cap", "common", { shape: "button-mushroom-cap", cloth: solid("cocoa"), trim: solid("cream") }],
  ["Sunny-Side Beret", "common", { shape: "sunny-side-beret", cloth: solid("cream"), trim: solid("lemon") }],
  ["Steel Stockpot Helmet", "common", { shape: "stockpot-helmet", cloth: solid("steel"), trim: solid("cocoa") }],
  ["Berry Knotted Kerchief", "common", { shape: "knotted-kerchief", cloth: solid("berry"), trim: solid("berry") }],
  ["Tangerine Ruffle Cafe Apron", "common", { shape: "ruffle-cafe-apron", cloth: solid("tangerine"), trim: solid("cream") }],
  ["Denim Kitchen Overalls", "common", { shape: "kitchen-overalls", cloth: solid("blueberry"), trim: solid("sky") }],
  ["Gingham Knotted Kerchief", "uncommon", { shape: "knotted-kerchief", cloth: solid("berry", { pattern: "gingham" }), trim: solid("berry", { pattern: "gingham" }) }],
  ["Picnic Ruffle Cafe Apron", "uncommon", { shape: "ruffle-cafe-apron", cloth: solid("mint", { pattern: "picnic" }), trim: solid("cream") }],
  ["Citrus Slice Beret", "rare", { shape: "little-lemon-beret", cloth: theme("citrus"), trim: solid("lemon") }],
  ["Citrus Slice Stitch Pocket Apron", "rare", { shape: "stitch-pocket-apron", cloth: theme("citrus"), trim: solid("tangerine") }],
  ["Strawberry Patch Hat", "rare", { shape: "apple-hat", cloth: theme("strawberry"), trim: solid("cream") }],
  ["Strawberry Patch Market Pocket Apron", "rare", { shape: "market-pocket-apron", cloth: theme("strawberry"), trim: solid("cream"), pocket: "spoon" }],
  ["Watermelon Mushroom Cap", "rare", { shape: "button-mushroom-cap", cloth: theme("watermelon"), trim: solid("cream") }],
  ["Watermelon Ruffle Cafe Apron", "rare", { shape: "ruffle-cafe-apron", cloth: theme("watermelon"), trim: solid("basil") }],
  ["Cupcake Cap", "rare", { shape: "button-mushroom-cap", cloth: solid("melon", { edge: "icing" }), trim: solid("cocoa", { pattern: "stripes" }), topper: "cherry" }],
  ["Butter Pat Stockpot Helmet", "rare", { shape: "stockpot-helmet", cloth: solid("tangerine"), trim: solid("cocoa"), topper: "butter" }],
  ["Herb Garden Beret", "rare", { shape: "little-lemon-beret", cloth: solid("cream", { pattern: "dots" }), trim: solid("basil"), topper: "sprig" }],
  ["Carrot Patch Overalls", "rare", { shape: "kitchen-overalls", cloth: solid("basil"), trim: solid("cocoa"), pocket: "carrot" }],
  ["Heart Patch Stitch Pocket Apron", "rare", { shape: "stitch-pocket-apron", cloth: solid("berry", { pattern: "breton" }), trim: solid("cream"), pocket: "heart" }],
  ["Cat Paw Market Pocket Apron", "rare", { shape: "market-pocket-apron", cloth: solid("plum", { edge: "lace" }), trim: solid("cocoa"), pocket: "paw" }],
  ["Bunting Stitch Pocket Apron", "rare", { shape: "stitch-pocket-apron", cloth: solid("cream", { edge: "bunting" }), trim: solid("sky") }],
  ["Lace Knotted Kerchief", "rare", { shape: "knotted-kerchief", cloth: solid("plum", { edge: "lace" }), trim: solid("plum") }],
  ["Honey Drip Sunny-Side Beret", "legendary", { shape: "sunny-side-beret", cloth: theme("honey", { palette: "cream" }), trim: solid("lemon"), topper: "butter" }],
  ["Honey Drip Ruffle Cafe Apron", "legendary", { shape: "ruffle-cafe-apron", cloth: theme("honey"), trim: solid("cream", { edge: "lace" }) }],
  ["Midnight Snack Mushroom Cap", "legendary", { shape: "button-mushroom-cap", cloth: theme("midnight"), trim: solid("lemon"), topper: "star" }],
  ["Midnight Snack Overalls", "legendary", { shape: "kitchen-overalls", cloth: theme("midnight"), trim: solid("plum"), pocket: "star" }],
  ["Koi Pond Stockpot Helmet", "legendary", { shape: "stockpot-helmet", cloth: theme("koi"), trim: solid("tangerine"), topper: "sprig" }],
  ["Koi Pond Market Pocket Apron", "legendary", { shape: "market-pocket-apron", cloth: theme("koi"), pocket: "lily" }],
].map(([name, rarity, look]) => ({ slug: name.toLowerCase().replaceAll(" ", "-"), name, slot: TEMPLATES[look.shape].slot, rarity, ...look }));

const layerOf = (design) => ({ [design.slot === "hat" ? "hatFront" : "apron"]: drawDesign(design, true) });
export const wear = (designs, presentation, hairstyle) =>
  renderChef(baseChef(presentation, hairstyle), Object.assign({}, ...designs.map(layerOf)), { fractional: 0 });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = join(rd, "cosmetics/designs");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const COLS = 4;
  const [CW, CH] = [288, 162];
  const sheet = makeCanvas(CW * COLS + 8, CH * Math.ceil(DESIGNS.length / COLS) + 24);
  fill(sheet, hexToRgb("#fff8e4"));
  drawText(sheet, "COSMETICS BATCH 2 DESIGNS AT 3X   RIGHT: ROUGH CHEF PREVIEW, NOT A FINAL FIT", 8, 8, hexToRgb(INK), 1);
  const tint = { common: "#7d4a37", uncommon: "#43804a", rare: "#2f5f8c", legendary: "#a3521a" };
  DESIGNS.forEach((design, i) => {
    const image = drawDesign(design);
    writeFileSync(join(dir, `${design.slug}.png`), encodePng(image));
    const [x, y] = [12 + (i % COLS) * CW, 24 + Math.floor(i / COLS) * CH];
    blit(sheet, scaleNearest(image, 3), x, y);
    blit(sheet, scaleNearest(wear([design], "woman", "waves"), 3), x + 132, y);
    drawText(sheet, design.name, x, y + H * 3 + 6, hexToRgb(INK), 1);
    drawText(sheet, design.rarity, x, y + H * 3 + 14, hexToRgb(tint[design.rarity]), 1);
  });
  writeFileSync(join(rd, "_review/cosmetics-batch-2-designs.png"), encodePng(sheet));
  writeFileSync(join(dir, "catalog.json"), `${JSON.stringify({
    status: "approved designs at candidate size, not fitted to the chef",
    source: "art-source/rd/tools/cosmetic-designs.mjs",
    items: DESIGNS.map((design) => ({ ...design, file: `${design.slug}.png` })),
  }, null, 2)}\n`);
  console.log(`${DESIGNS.length} designs`);
}
