// The Crumbs icon and the weekly loot box, drawn from shapes so the open and
// closed boxes share every base pixel and one drawing gives all five colors.
import { bounds, blit, clone, getPixel, makeCanvas, overlay, alphaAt, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
// The color boxes keep the art they were sold with, before the Legendaries were redrawn.
import { PIECES } from "../chef-template/pieces.mjs";
import { drawApron, drawHat } from "../chef-template/template.mjs";

export const INK = "#442336";
const CREAM = { l: "#fffdf5", m: "#fff1d0", s: "#e8cf9f", d: "#c39a68" };

/** l light, m main, s shade, d deep; r is the ribbon. Hats and aprons go middle, left, right. */
export const LOOKS = {
  strawberry: { l: "#ffb0a8", m: "#ff7f7c", s: "#d94f5f", d: "#a83450", r: CREAM, seal: "strawberry", hats: ["lava-horned-helmet", "lumberjack-beanie", "cupcake-cap"], aprons: ["pitmaster-apron", "watermelon-ruffle-cafe-apron", "heart-patch-stitch-pocket-apron"] },
  lemon: { l: "#fff0a0", m: "#ffd44f", s: "#eda532", d: "#c06f22", r: { l: "#ffc27a", m: "#ff9638", s: "#d9682a", d: "#a2441f" }, seal: "lemon", hats: ["sunset-rodeo-hat", "spaghetti-colander", "hazard-bandana"], aprons: ["honey-drip-ruffle-cafe-apron", "citrus-slice-stitch-pocket-apron", "sunset-drive-apron"] },
  garden: { l: "#bfe489", m: "#7dbe62", s: "#4f9450", d: "#2f6a42", r: CREAM, seal: "leaf", hats: ["herb-garden-beret", "retro-diner-cap", "catch-of-the-day-cap"], aprons: ["kraken-overalls", "carrot-patch-overalls", "broccoli-camo-overalls"] },
  blueberry: { l: "#b9e8ff", m: "#6ec4f5", s: "#4590c8", d: "#2f6499", r: { l: "#d9a4dc", m: "#a866a8", s: "#7e4688", d: "#58306a" }, seal: "blueberry", hats: ["shark-bite-hood", "arcade-beanie", "iron-horned-helmet"], aprons: ["koi-pond-market-pocket-apron", "arcade-apron", "cat-paw-market-pocket-apron"] },
  cocoa: { l: "#dba066", m: "#b56f3d", s: "#8a4e33", d: "#623428", r: CREAM, seal: "cocoa", hats: ["leather-rodeo-hat", "copper-colander", "smokehouse-cap"], aprons: ["lava-forge-apron", "bunting-stitch-pocket-apron", "rib-rack-apron"] },
};

const SEALS = {
  strawberry: { rows: ["...g.g...", "..ggGgg..", ".rrgggrr.", "rprrrrrrR", "rrrcrrcrR", "rrrrrrrrR", ".rcrrcrR.", "..rrrrR..", "...rRR..."] },
  lemon: { rows: [".....yy..", "..yyyyyy.", ".ywwyyyyo", ".ywyyyyyo", "yyyyyyyyo", "yyyyyyyoo", "yyyyyyyo.", ".oyyyoo..", "yo......."] },
  leaf: { rows: [".....llll", "...lllglg", "..llggGlg", ".llggGggg", ".lggGgggG", ".lgGggGG.", ".gGgGGG..", "GG.......", "G........"] },
  blueberry: { rows: ["...b.b...", "..bBBBb..", ".bbBVBbb.", "bwbbBbbbB", "bwbbbbbbB", "bbbbbbbbB", "bbbbbbbBB", ".bbbbbBB.", "..BBBBB.."] },
  cocoa: { rows: ["..w...w..", "...w...w.", "..w...w..", "nnnnnnnn.", "nttttttnn", "nmmmmmmn.n", "nmmmmmmnn", ".nmmmmn..", "..nnnn..."] },
};
const SEAL_INKS = { g: "#7dbe62", G: "#43804a", l: "#a9d66f", r: "#ff695b", R: "#bd3648", p: "#ffc0a8", c: "#fff1bf", y: "#ffd44f", o: "#e99a2c", w: "#fffdf2", b: "#6f8fe0", B: "#4560b0", V: "#2f3f86", n: "#7d4a37", t: "#e6a457", m: "#b56f3d" };
const MOTIFS = {
  strawberry: ["l.", ".l"],
  lemon: [".l.", "lll", ".l."],
  leaf: [".ll", "ll.", "l.."],
  blueberry: ["ll", "ll"],
  cocoa: ["l.l", ".l."],
};

export const noise = (x, y, seed = 0) => {
  let h = Math.imul(x + 11, 374761393) ^ Math.imul(y + 7, 668265263) ^ Math.imul(seed + 3, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32;
};
export const put = (c, x, y, hex) => {
  if (x >= 0 && y >= 0 && x < c.width && y < c.height) setPixel(c, x, y, hexToRgb(hex));
};
/** Paint every pixel the test accepts. The test returns a color or nothing. */
export function draw(c, test) {
  for (let y = 0; y < c.height; y += 1) for (let x = 0; x < c.width; x += 1) {
    const hex = test(x, y);
    if (hex) put(c, x, y, hex);
  }
  return c;
}
export const stamp = (c, rows, left, top, inks) =>
  rows.forEach((row, y) => [...row].forEach((key, x) => key !== "." && put(c, left + x, top + y, inks[key])));

/** Add an ink edge outside the shape, with corners rounded off. */
export function outline(c, width = 1, hex = INK) {
  let shape = c;
  for (let n = 0; n < width; n += 1) {
    const next = clone(shape);
    for (let y = 0; y < c.height; y += 1) for (let x = 0; x < c.width; x += 1) {
      if (alphaAt(shape, x, y)) continue;
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
        const [u, v] = [x + dx, y + dy];
        return u >= 0 && v >= 0 && u < c.width && v < c.height && alphaAt(shape, u, v);
      });
      if (near) put(next, x, y, hex);
    }
    shape = next;
  }
  return shape;
}

function shift(source, dx, dy) {
  const c = makeCanvas(source.width, source.height);
  blit(c, source, dx, dy);
  return c;
}

/** Turn a layer around a point. Outline it afterwards, so the edge stays clean. */
export function turn(source, degrees, cx, cy, dx = 0, dy = 0) {
  const c = makeCanvas(source.width, source.height);
  const [cos, sin] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  for (let y = 0; y < c.height; y += 1) for (let x = 0; x < c.width; x += 1) {
    const [u, v] = [x - cx - dx, y - cy - dy];
    const sx = Math.round(cos * u + sin * v + cx);
    const sy = Math.round(-sin * u + cos * v + cy);
    if (sx < 0 || sy < 0 || sx >= c.width || sy >= c.height || !alphaAt(source, sx, sy)) continue;
    setPixel(c, x, y, getPixel(source, sx, sy));
  }
  // Turning leaves single-pixel spikes and notches along the edge. Drop and fill them.
  const smooth = clone(c);
  for (let y = 1; y < c.height - 1; y += 1) for (let x = 1; x < c.width - 1; x += 1) {
    const around = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([u, v]) => alphaAt(c, x + u, y + v));
    if (alphaAt(c, x, y) && around.length <= 1) smooth.data.fill(0, (y * c.width + x) * 4, (y * c.width + x) * 4 + 4);
    if (!alphaAt(c, x, y) && around.length >= 3) setPixel(smooth, x, y, getPixel(c, x + around[0][0], y + around[0][1]));
  }
  return smooth;
}

/** Room above the closed box for the lid to fly up. */
export const HEIGHT = 116;
const HEADROOM = HEIGHT - 96;
const pad = (layer) => {
  const c = makeCanvas(layer.width, HEIGHT);
  blit(c, layer, 0, HEADROOM);
  return c;
};

// ---- the box --------------------------------------------------------------
export const SIZE = 96;
const MID = 47.5;
const BODY = { left: 17, right: 78, top: 53, bottom: 89 };
const LID = { left: 13, right: 82, top: 44, bottom: 54, back: 37 };
const RIBBON = 7;

const inRibbon = (x) => Math.abs(x - MID) < RIBBON;
function ribbonColor(x, r) {
  const at = x - (MID - RIBBON + 0.5);
  if (at < 1 || at > RIBBON * 2 - 2) return r.d;
  return at < 4 ? r.l : at > RIBBON * 2 - 5 ? r.s : r.m;
}
/** Paper with a small repeating motif, lit from the upper left. */
function paper(x, y, look, left, right) {
  const rows = MOTIFS[look.seal];
  const shift = Math.floor(y / 9) % 2 ? 5 : 0;
  const key = rows[(y % 9) - 3]?.[((x + shift) % 10) - 3];
  if (x < left + 2) return look.l;
  if (x > right - 3) return look.d;
  if (x > right - 9 || (x === right - 9 && y % 2)) return key === "l" ? look.m : look.s;
  return key === "l" ? look.l : look.m;
}

function base(look) {
  const c = draw(makeCanvas(SIZE, SIZE), (x, y) => {
    const { left, right, top, bottom } = BODY;
    if (x < left || x > right || y < top || y > bottom) return null;
    if (y === bottom && (x === left || x === right)) return null;
    if (inRibbon(x)) return y > bottom - 2 ? look.r.s : y < LID.bottom + 3 ? look.r.d : ribbonColor(x, look.r);
    if (y < LID.bottom + 3) return look.d;
    if (y > bottom - 2) return look.s;
    return paper(x, y, look, left, right);
  });
  // A paper seal with the box's food on it, tied over the ribbon.
  const [sx, sy] = [MID, 73.5];
  const seal = outline(draw(makeCanvas(SIZE, SIZE), (x, y) => {
    const far = Math.hypot(x - sx, y - sy);
    if (far > 9.6) return null;
    return far > 8.3 ? (x - sx + y - sy > 2 ? CREAM.d : CREAM.s) : CREAM.l;
  }));
  stamp(seal, SEALS[look.seal].rows, 43, 69, SEAL_INKS);
  overlay(c, seal);
  return c;
}

function lidShape(look) {
  const { left, right, top, bottom, back } = LID;
  return draw(makeCanvas(SIZE, SIZE), (x, y) => {
    if (y >= back && y < top) {
      // The top face, seen a little from above.
      const inset = Math.round(((top - y) / (top - back)) * 5);
      if (x < left + inset || x > right - inset) return null;
      if (inRibbon(x)) return ribbonColor(x, look.r);
      return y === back || x < left + inset + 2 ? "#fffdf5" : look.l;
    }
    if (y < top || y > bottom || x < left || x > right) return null;
    if (y === bottom && (x === left || x === right)) return null;
    if (inRibbon(x)) return y === top ? look.r.l : ribbonColor(x, look.r);
    if (y === top) return look.l;
    if (y > bottom - 2) return look.s;
    return paper(x, y + 5, look, left, right);
  });
}

function bow(look) {
  const { r } = look;
  const c = makeCanvas(SIZE, SIZE);
  // Tails fall over the rim, then the loops, then the knot.
  const tails = draw(makeCanvas(SIZE, SIZE), (x, y) => {
    if (y < 34 || y > 55) return null;
    const away = Math.abs(x - MID);
    const mid = 4 + (y - 34) * 0.62;
    if (Math.abs(away - mid) > 3.6 || (y > 52 && Math.abs(away - mid) < (y - 52))) return null;
    return away < mid - 1.5 ? r.s : away > mid + 2.4 ? r.l : r.m;
  });
  overlay(c, outline(tails));
  const loops = draw(makeCanvas(SIZE, SIZE), (x, y) => {
    const side = Math.sign(x - MID);
    const u = Math.abs(x - MID) - 13.5;
    const v = y - 26 + u * 0.28;
    const edge = (u / 13) ** 2 + (v / 9.4) ** 2;
    if (edge > 1) return null;
    const hole = ((u - 1) / 7) ** 2 + ((v - 1) / 4.2) ** 2;
    if (hole < 1) return hole > 0.72 || v < -1 ? INK : r.d;
    if (v < -5 && u > -7) return r.l;
    if (v > 5.4 || (side > 0 && u > 9.5)) return r.s;
    // Folds running into the knot.
    if (u < -5 && Math.abs(v) < 5 && (y + Math.floor(u)) % 4 === 0) return r.s;
    return r.m;
  });
  overlay(c, outline(loops));
  const knot = draw(makeCanvas(SIZE, SIZE), (x, y) => {
    const edge = Math.abs((x - MID) / 6.6) ** 3 + Math.abs((y - 30) / 7.4) ** 3;
    if (edge > 1) return null;
    if (x < MID - 3.5 || y < 25) return r.l;
    if (x > MID + 3 || y > 34) return r.s;
    return r.m;
  });
  overlay(c, outline(knot));
  return c;
}

export const under = (bottom, top) => {
  const c = clone(bottom);
  overlay(c, top);
  return c;
};

function rawParts(name) {
  const look = LOOKS[name];
  const lid = under(outline(lidShape(look)), bow(look));
  // The mouth of the box: its back rim and the glow inside, behind the prize.
  const { left, right, top } = BODY;
  const mouth = draw(makeCanvas(SIZE, SIZE), (x, y) => {
    if (y < top - 8 || y > top) return null;
    const inset = Math.round(((top - y) / 8) * 4);
    if (x < left + inset || x > right - inset) return null;
    if (y < top - 6) return y === top - 8 ? look.l : look.s;
    const glow = Math.abs(x - MID) / 30 + (y - top + 6) / 14;
    const step = glow + (((x + y) % 2) - 0.5) * 0.14;
    return step < 0.42 ? "#fffbe0" : step < 0.72 ? "#ffe27a" : step < 0.98 ? "#f5a83c" : look.d;
  });
  const front = draw(makeCanvas(SIZE, SIZE), (x, y) => {
    if (y < top || y > top + 3 || x < left || x > right) return null;
    if (inRibbon(x)) return y === top ? look.r.l : ribbonColor(x, look.r);
    return y === top ? look.l : null;
  });
  const lit = base(look);
  // With the lid off there is no shadow at the top of the front.
  draw(lit, (x, y) => (y >= top && y < LID.bottom + 3 && x >= left && x <= right && !inRibbon(x) ? paper(x, y, look, left, right) : null));
  overlay(lit, front);
  return {
    base: outline(base(look), 2),
    openBase: outline(lit, 2),
    mouth: outline(mouth, 2),
    lid: outline(lid, 1),
    lidBare: under(lidShape(look), bow(look)),
  };
}

/** The parts the opening animation moves, all on the same 96×116 canvas. */
export function boxParts(name) {
  const { lidBare, ...parts } = rawParts(name);
  // The lid has popped up and tipped back to one side.
  const lidOff = outline(turn(pad(lidBare), 20, MID, 46 + HEADROOM, 6, -22), 2);
  return { ...Object.fromEntries(Object.entries(parts).map(([part, layer]) => [part, pad(layer)])), lidOff };
}

export function closedBox(name) {
  const { base: front, lid } = boxParts(name);
  return under(front, lid);
}

const SPARKLES = { big: ["..w..", "..w..", "wwyww", "..w..", "..w.."], small: [".w.", "wyw", ".w."] };
const SPARK = { w: "#fffdf2", y: "#ffd44f" };

export function openBox(name) {
  const { lidOff, mouth, openBase } = boxParts(name);
  return under(under(lidOff, mouth), openBase);
}

// ---- shop splash ----------------------------------------------------------
export const SPLASH = [256, 192];
/** Clear space between the box and each piece around it. */
const GAP = 13;
const TILT = 16;
/** Hats are drawn bigger than aprons, so bring the two closer together. */
const SCALE = { hats: 0.85, aprons: 1.25 };

export const crop = (image) => {
  const [l, t, r, b] = bounds(image);
  const cut = makeCanvas(r - l + 1, b - t + 1);
  blit(cut, image, -l, -t);
  return cut;
};

/** Double the size while keeping diagonal edges sharp (the Scale2x rule). */
function double(source) {
  const c = makeCanvas(source.width * 2, source.height * 2);
  const at = (x, y) => (x < 0 || y < 0 || x >= source.width || y >= source.height ? [0, 0, 0, 0] : getPixel(source, x, y));
  const same = (p, q) => (!p[3] && !q[3]) || p.every((v, i) => v === q[i]);
  for (let y = 0; y < source.height; y += 1) for (let x = 0; x < source.width; x += 1) {
    const [mid, up, right, left, down] = [at(x, y), at(x, y - 1), at(x + 1, y), at(x - 1, y), at(x, y + 1)];
    const sharp = !same(up, down) && !same(left, right);
    [[up, left], [up, right], [down, left], [down, right]].forEach(([v, h], i) =>
      c.data.set(sharp && same(v, h) ? h : mid, ((y * 2 + (i >> 1)) * c.width + x * 2 + (i % 2)) * 4));
  }
  return c;
}

/** Resize and tilt a finished piece. Working at eight times its size keeps the lines whole. */
export function pose(piece, scale, degrees = 0) {
  const big = double(double(double(piece)));
  const size = Math.ceil(Math.hypot(piece.width, piece.height) * scale) + 2;
  const c = makeCanvas(size, size);
  const [cos, sin] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  const sample = (x, y) => {
    const [u, v] = [((x + 0.5 - size / 2) * 8) / scale, ((y + 0.5 - size / 2) * 8) / scale];
    const [sx, sy] = [Math.floor(cos * u + sin * v + big.width / 2), Math.floor(-sin * u + cos * v + big.height / 2)];
    return sx >= 0 && sy >= 0 && sx < big.width && sy < big.height && alphaAt(big, sx, sy) ? getPixel(big, sx, sy) : null;
  };
  const ink = hexToRgb(INK);
  const isInk = (color) => color && ink.every((value, i) => Math.abs(value - color[i]) < 12);
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const color = sample(x, y);
    if (!color) continue;
    // Where a smaller size skipped over the outline, put it back.
    const lost = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) =>
      !sample(x + dx, y + dy) && [1, 2, 3, 4, 5, 6, 7].some((n) => isInk(sample(x + (dx * n) / 8, y + (dy * n) / 8))));
    c.data.set(lost ? [...ink.slice(0, 3), 255] : color, (y * size + x) * 4);
  }
  return crop(c);
}

/**
 * A hat or apron on its own. The chef's chin and arms hide the top of an apron, so
 * here it gets the rest of its bib, a neck loop and waist ties. Overalls get straps.
 */
const gear = (slug) => hangUp(PIECES.find((piece) => piece.slug === slug));
export function hangUp(design) {
  if (design.slot === "hat") return crop(drawHat(design));
  const worn = crop(drawApron(design));
  const overalls = design.shape.endsWith("overalls");
  const [side, loop, bib] = overalls ? [2, 10, 0] : [9, 9, 8];
  const top = loop + bib;
  const c = makeCanvas(worn.width + side * 2, worn.height + top);
  const xs = Array.from({ length: worn.width }, (_, x) => x).filter((x) => alphaAt(worn, x, 1));
  const [l, r] = [xs[0] + side, xs.at(-1) + side];
  const mid = (l + r) / 2;
  const cloth = getPixel(worn, l - side + 3, 2);
  const strap = makeCanvas(c.width, c.height);
  const thread = (x, y) => [0, 1].forEach((n) => strap.data.set(cloth, ((y + n) * c.width + x) * 4));
  if (overalls) {
    // Two straps that lean together, as if they meet behind the neck.
    for (let y = 1; y <= top; y += 1) for (const way of [-1, 1]) for (let n = 0; n < 3; n += 1) {
      const x = way < 0 ? l + 3 + Math.floor((top - y) / 3) + n : r - 3 - Math.floor((top - y) / 3) - n;
      strap.data.set(cloth, (y * c.width + x) * 4);
    }
  } else {
    const reach = (r - l) / 2 - 2.5;
    draw(strap, (x, y) => {
      const far = (rx, ry) => Math.hypot((x - mid) / rx, (y - loop) / ry);
      return y <= loop && far(reach + 0.6, loop - 0.8) <= 1 && far(reach - 1.2, loop - 2.6) > 1 ? "#ffffff" : null;
    });
    for (let i = 0; i < strap.data.length; i += 4) if (strap.data[i + 3]) strap.data.set(cloth, i);
    // Ties start where the skirt reaches full width and droop away from it.
    const waist = top + 9;
    [0, 0, 1, 2, 4, 6, 8].forEach((drop, n) => {
      thread(side + 1 - n, waist + drop);
      thread(c.width - side - 2 + n, waist + drop);
    });
  }
  overlay(c, outline(strap));
  // The hidden part of the bib mirrors the rows just below it, stopping short of
  // anything that peeks out of the pocket.
  const mirrored = (y) => 5 - Math.abs(5 - (bib - y));
  for (let y = 0; y < bib; y += 1) for (let x = l; x <= r; x += 1) c.data.set(getPixel(worn, x - side, mirrored(y)), ((loop + y) * c.width + x) * 4);
  blit(c, worn, side, top);
  for (let x = l; x <= r; x += 1) put(c, x, loop, INK);
  return crop(c);
}

/** The box in the middle, three hats fanned over it and three aprons under it. */
export function splash(name) {
  const [w, h] = SPLASH;
  const [cx, cy] = [w / 2 - 0.5, h / 2 - 0.5];
  const look = LOOKS[name];
  // Rays from the box, fading out in dithered rings so the edge has no hard line.
  const reach = w / 2 - 4;
  const c = draw(makeCanvas(w, h), (x, y) => {
    const far = Math.hypot(x - cx, (y - cy) * 1.4) / reach;
    if (far > 1) return null;
    const ray = Math.floor(((Math.atan2(y - cy, x - cx) / Math.PI) * 180 + 367.5) / 15) % 2;
    if (far > 0.84 && (x + y) % 2) return null;
    if (far > 0.92 && y % 2) return null;
    return far < 0.5 ? (ray ? "#fff6c8" : "#ffe58e") : ray ? "#ffeeb0" : null;
  });
  const parts = rawParts(name);
  const box = under(parts.mouth, parts.openBase);
  const [left, top, right, bottom] = bounds(box);
  const [dx, dy] = [Math.round(cx - (left + right) / 2), Math.round(cy - (top + bottom) / 2)];
  blit(c, box, dx, dy);
  const place = (piece, x, middle) => {
    const y = Math.round(middle - (piece.height - 1) / 2);
    if (x < 2 || y < 2 || x + piece.width > w - 2 || y + piece.height > h - 2) throw new Error(`A ${name} piece does not fit the splash`);
    blit(c, piece, x, y);
  };
  // side is -1 for the row over the box and 1 for the row under it.
  for (const [row, side] of [["hats", -1], ["aprons", 1]]) {
    const [middle, leftPiece, rightPiece] = look[row].map((slug, i) => pose(gear(slug), SCALE[row], [0, -TILT, TILT][i]));
    const level = (side < 0 ? top + dy - GAP - 1 : bottom + dy + GAP + 1) + (side * (middle.height - 1)) / 2;
    place(middle, Math.round(cx - (middle.width - 1) / 2), level);
    // The outer pieces sit halfway between the box's middle and that row.
    place(leftPiece, left + dx - GAP - leftPiece.width, (cy + level) / 2);
    place(rightPiece, right + dx + GAP + 1, (cy + level) / 2);
  }
  const [r, b] = [w - 14, h - 16];
  for (const [size, x, y] of [["big", 24, 16], ["small", 62, 10], ["small", r - 57, 10], ["big", r - 22, 16], ["small", 30, b - 8], ["big", 66, b], ["big", r - 64, b], ["small", r - 28, b - 8]]) {
    const spark = makeCanvas(9, 9);
    stamp(spark, SPARKLES[size], 2, 2, SPARK);
    blit(c, outline(spark), x, y);
  }
  return c;
}

// ---- Crumbs ---------------------------------------------------------------
export const COOKIE = { l: "#f8d29a", m: "#e0a565", s: "#c07f45", d: "#94582f" };

// Drawn by hand, because a scaled-down circle loses the cent sign at this size.
const SMALL = [
  "......ll........",
  "......lm........",
  "...llllmmmm.....",
  "..llmmdmmmms....",
  "..lmmmmmmsms....",
  "..lmd.....ss....",
  "..lmm...........",
  "..lmm...........",
  "..mmm...........",
  "..mds.....lm....",
  "..smmmmmmmms....",
  "..smmmmdmmss....",
  "...sssmsssd..lm.",
  "......ms.....ms.",
  "......ss........",
];

/** A cent sign baked like a biscuit, with a nibbled edge and loose crumbs. */
export function crumbs(size) {
  const c = makeCanvas(size, size);
  if (size === 16) {
    stamp(c, SMALL, 0, 0, COOKIE);
    return outline(shift(c, 0, 1));
  }
  const [cx, cy, outer, inner, half] = [14, 15.5, 11.4, 6.6, 1.5];
  const inside = (x, y) => {
    const [u, v] = [x - cx, y - cy];
    const far = Math.hypot(u, v);
    const ring = far <= outer && far >= inner && !(u > 0 && Math.abs(v) < u * 0.6);
    const bar = Math.abs(u) <= half && Math.abs(v) <= outer + 2.6;
    return ring || bar;
  };
  const nibbled = (x, y) => Math.hypot(x - cx, y - cy) > outer - 1.3 && Math.abs(x - cx) > 3 && noise(x >> 1, y >> 1, 5) > 0.72;
  draw(c, (x, y) => {
    if (!inside(x, y) || nibbled(x, y)) return null;
    const lit = !inside(x - 1, y - 1) || !inside(x, y - 1);
    const shaded = !inside(x + 1, y + 1) || !inside(x, y + 1);
    const grain = noise(x, y, size);
    if (grain > 0.93) return COOKIE.d;
    if (lit) return COOKIE.l;
    if (shaded) return COOKIE.s;
    return grain < 0.12 ? COOKIE.l : grain > 0.8 ? COOKIE.s : COOKIE.m;
  });
  const bits = [[27, 13, 2], [26, 27, 3], [2, 27, 2], [28, 20, 2], [3, 4, 2]];
  for (const [x, y, s] of bits) for (let v = 0; v < s; v += 1) for (let u = 0; u < s; u += 1) put(c, x + u, y + v, u + v > 1 ? COOKIE.s : u + v ? COOKIE.m : COOKIE.l);
  return outline(c);
}
