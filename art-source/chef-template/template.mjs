// The 80x88 chef template: body, arms, head and the fitted garments drawn for it.
// Distances named d count outward from the center line between columns 39 and 40,
// so d = 0 is columns 39 and 40 and every shape is symmetrical.
import { alphaAt, bounds, getPixel, makeCanvas, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { baseChef, paint, renderElements } from "../cosmetics/tools/lib/chef.mjs";
import { hexToRgb, patternCell } from "../cosmetics/tools/lib/palettes.mjs";
import { EDGES, PALETTES, POCKET_ORNAMENTS, TEMPLATES, THEMES, TOPPERS, at } from "../rd/tools/cosmetic-designs.mjs";
import { PATTERNS, masksFrom } from "../rd/tools/cosmetic-variations.mjs";

export const W = 80;
export const H = 88;
export const INK = "#442336";
// Aiden asked for bigger hats on 2026-12-30. Hats are drawn 12.5% larger than their
// first shapes, growing up and out from the brim. Their canvas starts HAT_LIFT rows
// above the chef's, so tall ones have room.
export const HAT_SCALE = 1.125;
export const HAT_LIFT = 6;
const BRIM = 31;
// Between a hat's first coordinates and its own canvas. dx counts from the center line.
export const hatRow = (y) => (y - BRIM) * HAT_SCALE + BRIM + HAT_LIFT;
export const hatCol = (dx) => 40 + dx * HAT_SCALE;
export const fromHat = (dx, y) => [dx / HAT_SCALE, (y - HAT_LIFT - BRIM) / HAT_SCALE + BRIM];
// An outfit can dye the chef's own sleeves, trousers and gloves: `wear` names a
// palette for each. See wearColors.
const JACKET = { base: "#fffdf5", shade: "#e4d3b0" };
const PANTS = { base: "#6b4560", shade: "#573350" };
export const wearColors = ({ sleeves, legs, gloves } = {}, hand) => Object.fromEntries([
  [sleeves, JACKET.base, JACKET.shade], [legs, PANTS.base, PANTS.shade], [gloves, hand, hand],
].flatMap(([palette, base, shade]) => (palette && base ? [[shade, PALETTES[palette].shade], [base, PALETTES[palette].base]] : [])));

// Draw order, back to front. Every layer is a full 80x88 canvas.
export const LAYERS = ["hatRear", "body", "apron", "arms", "neck", "head", "face", "hatFront", "held"];
export const ANCHORS = {
  hat: { centerX: 39.5, bandBottom: 32, topMost: 0, widest: 60 },
  face: { eyes: [[26, 36, 33, 45], [46, 36, 53, 45]], bridge: [39.5, 40] },
  neck: { centerX: 39.5, y: [61, 67] },
  apron: { centerX: 39.5, chinLine: 62, pocketCenter: [39.5, 73], hem: 82 },
  held: { rightHand: [59, 75], leftHand: [20, 75] },
};

const canvas = () => makeCanvas(W, H);
const put = (c, x, y, color) => {
  if (x >= 0 && y >= 0 && x < W && y < H) setPixel(c, x, y, typeof color === "string" ? hexToRgb(color) : color);
};
const both = (c, d, y, color) => { put(c, 39 - d, y, color); put(c, 40 + d, y, color); };

// ---- head -----------------------------------------------------------------
// Scale2x: doubles the size and rounds the stair steps.
export function double(source) {
  const [w, h] = [source.width, source.height];
  const read = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? "0,0,0,0" : [...getPixel(source, x, y)].join());
  const out = makeCanvas(w * 2, h * 2);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const [p, up, right, left, down] = [read(x, y), read(x, y - 1), read(x + 1, y), read(x - 1, y), read(x, y + 1)];
      const q = [p, p, p, p];
      if (up !== down && left !== right) {
        if (left === up) q[0] = up;
        if (up === right) q[1] = right;
        if (left === down) q[2] = left;
        if (down === right) q[3] = right;
      }
      q.forEach((value, i) => {
        const [r, g, b, a] = value.split(",").map(Number);
        if (a) setPixel(out, x * 2 + (i & 1), y * 2 + (i >> 1), [r, g, b]);
      });
    }
  }
  return out;
}

// The app's own head, hair and face, without the old body.
export function drawHead(chef) {
  const elements = renderElements(chef, { apron: null, hat: null });
  const first = elements.findIndex(({ d }) => d.startsWith("M12 10h16"));
  if (first < 0) throw new Error("The chef's head path moved; update drawHead");
  const small = makeCanvas(40, 44);
  paint(small, elements.slice(first), { fractional: 0 });
  return double(small);
}
const handColor = (chef) => renderElements(chef, { apron: null, hat: null })[2].fill;

// ---- body -----------------------------------------------------------------
// Outer edge per row, outline included. This is the B1 silhouette.
const BODY = { 58: 13, 59: 15, 60: 17, 61: 18, 62: 19, 63: 20, 64: 21, 65: 22, 66: 22, 67: 23, 68: 23, 69: 24, 70: 24, 71: 24, 72: 24, 73: 24, 74: 24, 75: 24, 76: 24, 77: 23, 78: 22, 79: 19, 80: 17, 81: 16 };
const ARM = 16; // where the sleeve meets the side
// `line` is the outline width: 2 matches the doubled heads, 1 the redrawn ones.
export function drawBody(line = 2) {
  const c = canvas();
  for (let y = 58; y <= (line === 1 ? 79 : 81); y += 1) {
    for (let d = 0; d <= Math.min(BODY[y], ARM + 1); d += 1) {
      const edge = d > BODY[y] - line || (line === 1 && y === 79 && d > 15);
      both(c, d, y, edge ? INK : JACKET.base);
      if (!edge && (d > 10 || y > 77)) put(c, 40 + d, y, JACKET.shade);
    }
  }
  for (const y of [66, 71, 76]) both(c, 4, y, "#b08a5e");
  for (let y = 79; y < H; y += 1) {
    for (let d = 0; d <= 15; d += 1) {
      if (d === 0 && y > 83) continue;
      const edge = d > 15 - line || (d <= 1 && d < 1 + line - (y > 83 ? 0 : 1) && y > 82 && (d > 0 || y === 83)) || y >= H - line;
      put(c, 39 - d, y, edge ? INK : PANTS.base);
      put(c, 40 + d, y, edge ? INK : d > 9 ? PANTS.shade : PANTS.base);
    }
  }
  return c;
}

export function drawArms(chef, line = 2, skinColor = null) {
  const c = canvas();
  const skin = skinColor ?? handColor(chef);
  for (let y = 60; y <= 79; y += 1) {
    const outer = BODY[y];
    const inner = y < 65 ? Math.max(ARM - 2, outer - 4) : ARM;
    for (let d = inner; d <= outer; d += 1) {
      const hand = y >= 72 && y <= 77;
      const above = BODY[y - 1] ?? 0;
      const below = BODY[y + 1] ?? 0;
      const edge = d > outer - line || (d === inner && y >= 65) || y >= (line === 1 ? 79 : 78) || d > below || d > above;
      if (y >= 78 && d < outer - 4) continue;
      const cuff = y === 71;
      both(c, d, y, edge ? INK : hand ? skin : cuff ? JACKET.shade : JACKET.base);
      if (!edge && !hand && (y < 66 || d > outer - 5)) put(c, 40 + d, y, JACKET.shade);
    }
  }
  return c;
}

// ---- cloth parts ----------------------------------------------------------
// A part is a map from pixel to role: ink, cloth, light, shade, or a fixed color.
export const part = () => ({ cells: new Map() });
const key = (x, y) => y * W + x;
export const mark = (p, x, y, role) => p.cells.set(key(x, y), role);

// Fill a symmetrical shape from half-widths per row, with outline, light and shade.
export function shape(rows, { open = false, foot = true } = {}) {
  const p = part();
  const ys = Object.keys(rows).map(Number).sort((a, b) => a - b);
  const last = ys.at(-1);
  for (const y of ys) {
    const [from, to] = Array.isArray(rows[y]) ? rows[y] : [0, rows[y]];
    for (const side of [-1, 1]) {
      for (let d = from; d <= to; d += 1) {
        const x = side < 0 ? 39 - d : 40 + d;
        const below = rows[y + 1] === undefined ? (foot ? -1 : 99) : Array.isArray(rows[y + 1]) ? rows[y + 1][1] : rows[y + 1];
        const above = rows[y - 1] === undefined ? (open ? 99 : -1) : Array.isArray(rows[y - 1]) ? rows[y - 1][1] : rows[y - 1];
        const edge = d === to || (from > 0 && d === from) || (foot && y === last) || d > below || d > above;
        const deep = side > 0 && d > to * 0.56;
        const low = foot && y > last - 3;
        const shine = side < 0 && d === to - 2 && y > ys[0] + 3 && y < last - 6;
        mark(p, x, y, edge ? "ink" : deep || low ? "shade" : shine ? "light" : "cloth");
      }
    }
  }
  return p;
}
export const rowsOf = (list, from) => Object.fromEntries(list.map((value, i) => [from + i, value]));

export const BIB = [10, 10, 10, 10, 10, 10, 11, 12, 13, 14];
export const GARMENTS = {
  "stitch-pocket-apron": () => ({
    main: shape(rowsOf([...BIB, 15, 15, 16, 16, 16, 16, 16, 16, 16, 16, 15, 14, 13, 11], 58), { open: true }),
    pocket: { left: 31, top: 67, right: 48, bottom: 78, round: 0 },
  }),
  "market-pocket-apron": () => ({
    main: shape(rowsOf([...BIB, 15, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 15], 58), { open: true }),
    pocket: { left: 31, top: 68, right: 48, bottom: 79, round: 2 },
  }),
  "kitchen-overalls": () => {
    const main = shape(rowsOf([11, 11, 11, 11, 11, 12, 13, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16], 62), { open: true, foot: false });
    for (let y = 79; y <= 85; y += 1) {
      for (const side of [-1, 1]) {
        for (let d = 0; d <= 16; d += 1) {
          const x = side < 0 ? 39 - d : 40 + d;
          const gap = y < 81 ? -1 : y === 81 ? 0 : 1;
          if (d === 0 && y > 82) { main.cells.delete(key(x, y)); continue; }
          mark(main, x, y, d <= gap || d === 16 || y === 85 ? "ink" : side > 0 && d > 9 ? "shade" : "cloth");
        }
      }
    }
    const cuffs = part();
    for (let y = 83; y <= 84; y += 1) for (const side of [-1, 1]) for (let d = 2; d <= 15; d += 1) mark(cuffs, side < 0 ? 39 - d : 40 + d, y, y === 84 || (side > 0 && d > 9) ? "shade" : "cloth");
    const buttons = [];
    for (const d of [8, 9]) for (const y of [63, 64]) for (const x of [39 - d, 40 + d]) buttons.push([x, y, y === 63 && (x === 30 || x === 48) ? "#fff1bf" : "#ffd44f"]);
    return { main, trims: [cuffs], buttons, pocket: { left: 34, top: 64, right: 45, bottom: 71, round: 1 } };
  },
};

export function pocketPart({ left, top, right, bottom, round }, stitched = true) {
  const p = part();
  for (let y = top; y <= bottom; y += 1) {
    for (let x = left; x <= right; x += 1) {
      const [dx, dy] = [Math.min(x - left, right - x), bottom - y];
      if (dx + dy < round) continue;
      const edge = dx === 0 || y === top || dy === 0 || dx + dy === round;
      const stitch = stitched && y === top + 2 && (x - left) % 3 !== 0;
      mark(p, x, y, edge ? "ink" : stitch || dy === 1 || x === right - 1 ? "shade" : "cloth");
    }
  }
  return p;
}

export function boxOf(p, focus) {
  let [l, t, r, b] = [W, H, -1, -1];
  const [tops, bottoms] = [new Map(), new Map()];
  for (const [k, role] of p.cells) {
    if (role === "ink" || role[0] === "#") continue;
    const [x, y] = [k % W, Math.floor(k / W)];
    [l, t, r, b] = [Math.min(l, x), Math.min(t, y), Math.max(r, x), Math.max(b, y)];
    tops.set(x, Math.min(tops.get(x) ?? H, y));
    bottoms.set(x, Math.max(bottoms.get(x) ?? 0, y));
  }
  const [cx, cy] = [(l + r + 1) >> 1, (t + b + 1) >> 1];
  return { l, t, r, b, cx, cy, big: true, pocket: Boolean(focus), focusX: focus?.[0] ?? cx, focusY: focus?.[1] ?? cy, top: (x) => tops.get(x) ?? 0, bottom: (x) => bottoms.get(x) ?? 0 };
}

// Edges that hang from the top of an apron start where the chin stops hiding it.
export function apronBox(p, cloth, focus) {
  const box = boxOf(p, focus);
  if (cloth.edge === "bunting") box.t = ANCHORS.apron.chinLine - 9;
  if (cloth.theme !== "strawberry" && cloth.theme !== "honey") return box;
  return { ...box, top: (x) => Math.max(ANCHORS.apron.chinLine, box.top(x)) };
}

export function paintCloth(c, p, { palette, pattern, theme, edge }, box) {
  const ramp = PALETTES[palette];
  for (const [k, role] of p.cells) {
    const [x, y] = [k % W, Math.floor(k / W)];
    const shade = role === "shade";
    if (role === "ink" || role[0] === "#") { put(c, x, y, role === "ink" ? INK : role); continue; }
    const art = (edge && EDGES[edge].cell(x, y, box)) || (theme && THEMES[theme].cell(x, y, box));
    const accent = pattern && patternCell(PATTERNS[pattern], x, y);
    put(c, x, y, art ? art[shade ? 1 : 0] : role === "light" && !accent ? ramp.light : accent ? (shade ? ramp.accentShade : ramp.accent) : shade ? ramp.shade : ramp.base);
  }
}

export function stamp(c, rows, left, top, raised) {
  for (let y = -1; y <= rows.length; y += 1) {
    for (let x = -1; x <= rows[0].length; x += 1) {
      const near = at(rows, x - 1, y) || at(rows, x + 1, y) || at(rows, x, y - 1) || at(rows, x, y + 1);
      const color = at(rows, x, y)?.[0] ?? (raised && near ? INK : null);
      if (color) put(c, left + x, top + y, color);
    }
  }
}

// Shapes drawn elsewhere (gear.mjs) register here as name -> function(design) -> canvas.
export const CUSTOM = {};

export function drawApron(design) {
  const { shape: name, cloth, trim, pocket: ornament } = design;
  if (CUSTOM[name]) return CUSTOM[name](design);
  const c = canvas();
  const { main, trims = [], buttons = [], pocket } = GARMENTS[name]();
  const middle = [(pocket.left + pocket.right + 1) >> 1, (pocket.top + pocket.bottom + 2) >> 1];
  const box = apronBox(main, cloth, middle);
  paintCloth(c, main, cloth, box);
  for (const p of trims) paintCloth(c, p, trim ?? cloth, trim ? boxOf(p) : box);
  const art = ornament && POCKET_ORNAMENTS[ornament];
  const spot = art && middle[0] - (art.big[0].length >> 1);
  // Peeking things sit behind the pocket. Patches sit on it, and so does anything the chin would hide.
  const peeks = art?.peek && pocket.top - art.big.length >= ANCHORS.apron.chinLine - 2;
  if (peeks) stamp(c, art.big, spot, pocket.top - art.big.length + 1, true);
  const p = pocketPart(pocket);
  paintCloth(c, p, trim ?? cloth, trim ? boxOf(p) : box);
  if (art && !peeks) stamp(c, art.big, spot, middle[1] - (art.big.length >> 1), false);
  for (const [x, y, color] of buttons) put(c, x, y, color);
  return c;
}

// ---- hats -----------------------------------------------------------------
// Hats reuse the approved candidate shapes, enlarged smoothly and re-outlined.
// size is width, height, top row, and top row when an ornament needs headroom.
const HATS = {
  "button-mushroom-cap": [56, 29, 3, 4],
  "stockpot-helmet": [60, 29, 3, 4],
  "knotted-kerchief": [60, 37, 2, 2],
  "apple-hat": [58, 34, 0, 2],
  "little-lemon-beret": [64, 31, 1, 3],
  "sunny-side-beret": [60, 26, 6, 7],
};
const LEAF = ["#c5e88a", "#7dbe62", "#43804a"]; // stems and leaves keep their own colors
function hatParts(name, leafy) {
  const masks = masksFrom(TEMPLATES[name]);
  const code = makeCanvas(40, 44);
  // One flat color per part and role, so the enlarger can treat it as a picture.
  const roles = ["cloth", "shade", "light", "outline"];
  ["main", "trim"].forEach((which, i) => roles.forEach((role, j) => {
    for (let y = 0; y < 44; y += 1) for (let x = 0; x < 40; x += 1) if (alphaAt(masks[which][role], x, y)) setPixel(code, x, y, [i * 40 + 40, j * 40 + 40, 0]);
  }));
  if (leafy) for (let y = 0; y < 44; y += 1) for (let x = 0; x < 40; x += 1) if (alphaAt(masks.main.details, x, y)) {
    const leaf = LEAF.findIndex((color) => hexToRgb(color).join() === getPixel(masks.main.details, x, y).slice(0, 3).join());
    setPixel(code, x, y, [(leaf + 2) * 40 + 40, 40, 0]);
  }
  const [l, t, r, b] = bounds(code);
  const large = double(double(code));
  const [width, height, ...tops] = HATS[name];
  const [w, h] = [2 * Math.round((width * HAT_SCALE) / 2), Math.round(height * HAT_SCALE)];
  const [plainTop, topperTop] = tops.map((top) => Math.round(hatRow(top)));
  return { read(top) {
    const main = part();
    const trim = part();
    const left = (W - w) >> 1;
    const cells = new Map();
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const votes = new Map();
        for (let i = 0; i < 25; i += 1) {
          const sx = Math.floor(4 * (l + ((x + ((i % 5) + 0.5) / 5) * (r - l + 1)) / w));
          const sy = Math.floor(4 * (t + ((y + (Math.floor(i / 5) + 0.5) / 5) * (b - t + 1)) / h));
          const value = alphaAt(large, sx, sy) ? getPixel(large, sx, sy).slice(0, 2).join() : "";
          votes.set(value, (votes.get(value) ?? 0) + 1);
        }
        const [best] = [...votes].sort((a, b2) => b2[1] - a[1])[0];
        if (best) cells.set(key(left + x, top + y), best.split(",").map((v) => v / 40 - 1));
      }
    }
    const solid = (x, y) => x >= 0 && x < W && cells.has(key(x, y));
    const interiorRole = (x, y) => {
      for (let reach = 1; reach < 5; reach += 1) for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const near = cells.get(key(x + dx * reach, y + dy * reach));
        if (near && near[1] !== 3) return near;
      }
      return null;
    };
    for (const [k, [which, role]] of cells) {
      const [x, y] = [k % W, Math.floor(k / W)];
      const rim = !solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1);
      const second = !rim && role === 3 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !solid(x + 2 * dx, y + 2 * dy));
      let [w2, r2] = [which, role];
      if (rim) r2 = 3;
      else if (second) [w2, r2] = interiorRole(x, y) ?? [which, 3];
      mark(w2 === 1 ? trim : main, x, y, w2 > 1 && r2 !== 3 ? LEAF[w2 - 2] : ["cloth", "shade", "light", "ink"][r2]);
    }
    return { main, trim };
  }, plainTop, topperTop };
}

export function drawHat(design) {
  const { shape: name, cloth, trim, topper } = design;
  if (CUSTOM[name]) return CUSTOM[name](design);
  const c = canvas();
  const hat = hatParts(name, !topper); // an ornament replaces the leaf
  const { main, trim: band } = hat.read(topper ? hat.topperTop : hat.plainTop);
  const box = boxOf(main);
  // An ornament replaces the leaf, so drop the leaf's outline too.
  if (topper) for (const k of [...main.cells.keys()]) if (Math.floor(k / W) < box.t - 1) main.cells.delete(k);
  paintCloth(c, main, cloth, box);
  paintCloth(c, band, trim ?? cloth, trim ? boxOf(band) : box);
  if (topper) {
    const rows = TOPPERS[topper].big;
    stamp(c, rows, 40 - (rows[0].length >> 1), Math.max(1, box.t - rows.length + 3), true);
  }
  return c;
}

// ---- putting it together --------------------------------------------------
export function chefLayers(chef, { hat, apron } = {}) {
  return {
    body: drawBody(),
    apron: apron && drawApron(apron),
    arms: drawArms(chef),
    head: drawHead(chef),
    hatFront: hat && drawHat(hat),
  };
}
// The finished chef starts HAT_LIFT rows above the template, like the hats.
export function compose(layers) {
  const out = makeCanvas(W, H + HAT_LIFT);
  for (const name of LAYERS) {
    const layer = layers[name];
    if (layer) for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) if (alphaAt(layer, x, y)) setPixel(out, x, y + (name === "hatFront" ? 0 : HAT_LIFT), getPixel(layer, x, y).slice(0, 3));
  }
  return out;
}
export { baseChef };
