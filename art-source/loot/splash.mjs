// The moving splash for each themed box. The box, its light and its sparkles stay put while
// two sets of six pieces take turns, and a cartoon puff of smoke hides each switch.
import { alphaAt, blit, bounds, fill, getPixel, makeCanvas, overlay } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { BOXES, tier } from "../chef-template/boxes.mjs";
import { drawApron, drawHat } from "../chef-template/template.mjs";
import { INK, crop, draw, hangUp, noise, outline, pose, put, stamp, under } from "./loot.mjs";
import { THEMED, themedParts } from "./themed.mjs";

export const SCENE = [280, 256];
const [W, H] = SCENE;
const [CX, CY] = [W / 2 - 0.5, H / 2 - 0.5];
const TILT = 16;

/** Middle of each spot, the most room a piece may take there, and its tilt. */
const SPOTS = {
  hats: [{ x: 139.5, y: 44, w: 92, h: 48, tilt: 0 }, { x: 53, y: 87, w: 74, h: 60, tilt: -TILT }, { x: 226, y: 87, w: 74, h: 60, tilt: TILT }],
  clothes: [{ x: 139.5, y: 212, w: 92, h: 48, tilt: 0 }, { x: 53, y: 169, w: 74, h: 60, tilt: -TILT }, { x: 226, y: 169, w: 74, h: 60, tilt: TILT }],
};

// ---- which pieces ---------------------------------------------------------
/** The same shuffle every time, so a rebuild never changes the pictures. */
const shuffled = (list, seed) => list.map((piece, i) => [noise(i, [...seed].reduce((sum, ch) => sum * 31 + ch.charCodeAt(0), 7) % 9973), piece]).sort(([a], [b]) => a - b).map(([, piece]) => piece);
// Shuffled again where the first draw was hard to tell apart at this size.
const SEEDS = { castle: "f", "odd-jobs": "b" };
const SKIP = ["Tuxedo Apron", "Race Day Overalls"]; // Rares without a partner that do not fit

/**
 * Two sets of three hats and three pieces of clothing: a whole Legendary outfit in the
 * middle, a whole Rare outfit on the left, and Uncommons on the right.
 */
export function previews(id) {
  const box = BOXES.find((entry) => entry.id === id);
  const split = (pieces) => ["hat", "apron"].map((slot) => pieces.filter((piece) => piece.slot === slot));
  const [topHats, topClothes] = split(tier(box, "legendary"));
  const [rareHats, rareClothes] = split(tier(box, "rare").filter(({ name }) => !SKIP.includes(name)));
  const [hats, clothes] = split(shuffled(tier(box, "uncommon"), `${id}${SEEDS[id] ?? ""}`));
  if (topHats.length !== 2 || topClothes.length !== 2) throw new Error(`${id} needs two whole Legendary outfits`);
  const at = (list, spare) => list.shift() ?? spare.shift();
  // The Odd Jobs box has one Rare hat and spare Rare aprons, so an Uncommon fills that spot.
  return [0, 1].map((n) => ({
    hats: [topHats[n], at(rareHats, hats), hats.shift()],
    clothes: [topClothes[n], at(rareClothes, clothes), at(rareClothes.length > 1 ? rareClothes : clothes, clothes)],
  }));
}

// ---- pieces on their own --------------------------------------------------
/** Hoods and helmets are drawn around a face. With nobody inside, the lining shows. */
function lined(hat, roof = true) {
  const c = makeCanvas(hat.width, hat.height);
  let [sum, count] = [[0, 0, 0], 0];
  const [l, t, r, b] = bounds(hat);
  for (let y = t; y <= b; y += 1) for (let x = l; x <= r; x += 1) if (alphaAt(hat, x, y)) { const color = getPixel(hat, x, y); sum = sum.map((v, i) => v + color[i]); count += 1; }
  const ink = hexToRgb(INK);
  const lining = (mix) => `#${sum.map((v, i) => Math.round((v / count) * (1 - mix) + ink[i] * mix).toString(16).padStart(2, "0")).join("")}`;
  const solid = (x, y) => alphaAt(hat, x, y);
  draw(c, (x, y) => {
    if (x < l || x > r || y < t || y > b || solid(x, y)) return null;
    let [up, left, right] = [0, 0, 0];
    for (let v = y - 1; v >= t && !up; v -= 1) if (solid(x, v)) up = y - v;
    for (let u = x - 1; u >= l && !left; u -= 1) if (solid(u, y)) left = x - u;
    for (let u = x + 1; u <= r && !right; u += 1) if (solid(u, y)) right = u - x;
    if ((roof && !up) || !left || !right) return null;
    return (roof && up < 6) || left < 3 ? lining(0.82) : lining(0.66);
  });
  overlay(c, hat);
  return c;
}
/** These have gaps you should see through. */
const OPEN = ["vampire-counts-collar", "ground-control-headset", "lab-goggles", "finance-bros-shades", "viking-raiders-helm-and-beard", "doctors-head-mirror"];

/** The chin hides the top of a suit, so it is drawn square. Alone, it gets a neck and shoulders. */
function tailored(worn) {
  const c = makeCanvas(worn.width, worn.height);
  blit(c, worn, 0, 0);
  const cut = (x, y) => {
    const dx = Math.abs(x + 0.5 - 40);
    return (dx < 6 && y < 60 - (dx / 6) ** 2 * 2) || (y < 60 && dx > 10 + (y - 57) * 2 && dx < 15);
  };
  for (let y = 56; y < 62; y += 1) for (let x = 24; x < 56; x += 1) {
    if (cut(x, y)) c.data.fill(0, (y * c.width + x) * 4, (y * c.width + x) * 4 + 4);
    else if (alphaAt(c, x, y) && [[1, 0], [-1, 0], [0, -1]].some(([u, v]) => cut(x + u, y + v))) put(c, x, y, INK);
  }
  return c;
}
/** Drop loose bits, such as fangs and flying gumballs, that mean nothing without a chef. */
function tidy(image, least) {
  const seen = new Set();
  for (let start = 0; start < image.width * image.height; start += 1) {
    if (seen.has(start) || !image.data[start * 4 + 3]) continue;
    const group = [start];
    seen.add(start);
    for (const at of group) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [x, y] = [(at % image.width) + dx, Math.floor(at / image.width) + dy];
      const next = y * image.width + x;
      if (x < 0 || y < 0 || x >= image.width || y >= image.height || seen.has(next) || !image.data[next * 4 + 3]) continue;
      seen.add(next);
      group.push(next);
    }
    if (group.length < least) for (const at of group) image.data.fill(0, at * 4, at * 4 + 4);
  }
  return image;
}
/** The scythe is taller than the chef, so its pole is shortened to keep the robe a fair size. */
const SHORTER = { "midnight-reapers-robe": [18, 46] };
function shortened(image, slug) {
  if (!SHORTER[slug]) return image;
  const [from, to] = SHORTER[slug];
  const c = makeCanvas(image.width, image.height);
  for (let y = to; y < image.height; y += 1) for (let x = 0; x < image.width; x += 1) if (alphaAt(image, x, y)) c.data.set(getPixel(image, x, y), (y * c.width + x) * 4);
  for (let y = 0; y < from; y += 1) for (let x = 0; x < image.width; x += 1) if (alphaAt(image, x, y)) c.data.set(getPixel(image, x, y), ((y + to - from) * c.width + x) * 4);
  return c;
}
// Aprons and overalls from the first sets, which need the rest of their bib and ties.
const TIED = ["novelty-apron", "workshop-apron", "grill-apron", "market-pocket-apron", "stitch-pocket-apron", "ruffle-cafe-apron", "badge-overalls", "kitchen-overalls"];
const alone = (piece) => {
  if (piece.slot === "hat") return crop(tidy(OPEN.includes(piece.slug) ? drawHat(piece) : lined(drawHat(piece)), 8));
  return TIED.includes(piece.shape) ? hangUp(piece) : crop(tidy(shortened(tailored(piece.shape === "road-vest" ? lined(drawApron(piece), false) : drawApron(piece)), piece.slug), 52));
};

/** As big as it may be, without leaving its spot. */
function fitted(piece, spot) {
  const image = alone(piece);
  const best = piece.slot === "hat" ? 0.9 : TIED.includes(piece.shape) ? 1.25 : 1.2;
  for (let scale = best; scale > 0.5; scale -= 0.025) {
    const posed = pose(image, scale, spot.tilt);
    if (posed.width <= spot.w && posed.height <= spot.h) return posed;
  }
  throw new Error(`${piece.name} does not fit the splash`);
}

export function drawSet(set) {
  const c = makeCanvas(W, H);
  for (const row of ["hats", "clothes"]) set[row].forEach((piece, i) => {
    const spot = SPOTS[row][i];
    const image = fitted(piece, spot);
    blit(c, image, Math.round(spot.x - (image.width - 1) / 2), Math.round(spot.y - (image.height - 1) / 2));
  });
  return c;
}

// ---- the scene ------------------------------------------------------------
const SPARKLES = { big: ["...w...", "...w...", "..www..", "wwwwwww", "..www..", "...w...", "...w..."], small: [".w.", "www", ".w."] };
// A small shape from the theme between the sparkles.
const CHARMS = {
  castle: ["w.w.w", "wwwww", "wwwww"],
  space: ["..w..", "wwwww", ".www.", ".w.w."],
  laboratory: [".ww.", "w..w", "w..w", ".ww."],
  ancient: ["..w..", ".www.", "wwwww"],
  "odd-jobs": [".w.w.", "wwwww", ".w.w.", "wwwww", ".w.w."],
  jungle: ["..www", ".wwww", "wwww.", "www.."],
  mystic: [".ww..", "ww...", "ww...", "ww..w", ".www."],
  haunted: ["w...w", "wwwww", ".www.", "..w.."],
  beach: ["w.w.w", "wwwww", ".www.", "..w.."],
  "deep-sea": [".ww.", "w..w", "w..w", ".ww."],
  breakfast: [".ww.", "wwww", "wwww", ".ww."],
  sweets: [".w.w.", "wwwww", ".www.", "..w.."],
};

/** Rays from the box, in the theme's own colors, with the lid lifting off a glowing box. */
export function scene(id) {
  const { sky } = THEMED[id];
  const c = makeCanvas(W, H);
  fill(c, hexToRgb(sky.back));
  draw(c, (x, y) => {
    const far = Math.hypot(x - CX, (y - CY) * 1.1) / 128;
    const ray = Math.floor(((Math.atan2(y - CY, x - CX) / Math.PI) * 180 + 367.5) / 15) % 2;
    const near = far < 0.5 || (far < 0.54 && (x + y) % 2);
    return near ? (ray ? sky.near : sky.core) : ray ? null : sky.ray;
  });
  const { mouth, openBase, lid } = themedParts(id);
  const lifted = makeCanvas(lid.width, lid.height);
  blit(lifted, lid, 0, -9);
  const box = under(under(mouth, openBase), lifted);
  const [, top, , bottom] = bounds(box);
  blit(c, box, W / 2 - box.width / 2, Math.round(CY - (top + bottom) / 2));
  const inks = { w: sky.spark };
  for (const [size, x, y] of [["big", 80, 14], ["big", 194, 14], ["charm", 14, 16], ["charm", 261, 16], ["small", 50, 30], ["small", 227, 30], ["small", 8, 127], ["small", 269, 127], ["big", 80, 235], ["big", 194, 235], ["charm", 14, 235], ["charm", 261, 235], ["small", 50, 224], ["small", 227, 224]]) stamp(c, size === "charm" ? CHARMS[id] : SPARKLES[size], x, y, inks);
  return c;
}

// ---- the puff -------------------------------------------------------------
export const PUFF_FRAMES = 8;
const SMOKE = ["#ffffff", "#fff6e6", "#f0dcc8", "#d8b8ac"];
/** One round cloud, lit from the upper left. */
function cloud(blobs) {
  const c = draw(makeCanvas(W, H), (x, y) => {
    let color = null;
    for (const [bx, by, r] of blobs) {
      const far = Math.hypot(x - bx, y - by);
      if (far > r) continue;
      const lit = Math.hypot(x - bx + r * 0.3, y - by + r * 0.35) / r;
      color = SMOKE[lit < 0.55 ? 0 : lit < 0.95 ? 1 : lit < 1.2 ? 2 : 3];
    }
    return color;
  });
  return outline(c);
}
/**
 * A cartoon puff in all six spots: it bursts out, covers the piece, then breaks into small
 * clouds that drift away. Frame 3 hides everything, and that is when the pieces switch.
 */
export function puff(frame) {
  const blobs = [];
  const lines = makeCanvas(W, H);
  for (const [n, spot] of [...SPOTS.hats, ...SPOTS.clothes].entries()) {
    const [rx, ry] = [spot.w / 2 - 12, spot.h / 2 - 11];
    const around = (count, reach, r, phase = 0) => {
      for (let i = 0; i < count; i += 1) {
        const a = ((i + phase) / count) * Math.PI * 2 + n * 0.7;
        blobs.push([spot.x + Math.cos(a) * rx * reach, spot.y + Math.sin(a) * ry * reach, r * (0.85 + noise(i, n, 5) * 0.3)]);
      }
    };
    if (frame === 0) { around(5, 0.25, 7); blobs.push([spot.x, spot.y, 8]); }
    if (frame === 1) { around(8, 0.7, 12); blobs.push([spot.x, spot.y, 17]); }
    if (frame === 2 || frame === 3) { around(10, frame === 2 ? 0.95 : 1.03, frame === 2 ? 14 : 14.5, frame === 3 ? 0.3 : 0); around(5, 0.45, 15); blobs.push([spot.x, spot.y, 17]); }
    if (frame === 4) { around(10, 1.1, 11, 0.4); around(4, 0.45, 9); }
    if (frame === 5) around(9, 1.2, 7.4, 0.5);
    if (frame === 6) around(8, 1.3, 4.6, 0.6);
    if (frame === 7) around(7, 1.38, 2.2, 0.7);
    // Little speed lines as it bursts.
    if (frame < 2) for (let i = 0; i < 8; i += 1) {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      for (let d = 0; d < 6; d += 1) put(lines, Math.round(spot.x + Math.cos(a) * (18 + frame * 14 + d)), Math.round(spot.y + Math.sin(a) * (14 + frame * 11 + d)), INK);
    }
  }
  const c = cloud(blobs);
  return under(lines, c);
}
export function puffStrip() {
  const strip = makeCanvas(W * PUFF_FRAMES, H);
  for (let i = 0; i < PUFF_FRAMES; i += 1) blit(strip, puff(i), i * W, 0);
  return strip;
}
