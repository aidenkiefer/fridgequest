// Every image in the kit, by export name, with the notes the manifest prints.
import { alphaAt, fill, getPixel, makeCanvas } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { notepadBinding } from "./binding.mjs";
import * as empty from "./empty.mjs";
import * as grids from "./grids.mjs";
import { colors, rarity } from "./palette.mjs";
import { drawGrid, put, strip } from "./shapes.mjs";

const mix = (a, b, t) => "#" + hexToRgb(a).map((v, i) => Math.round(v + (hexToRgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");

// ---- 32x32 impact ring -----------------------------------------------------
// Eight broken arcs that spread and thin out. The center is between pixels 15 and 16.
const rings = [[3, 5.6, 1], [6, 8.8, 0.82], [9.6, 12, 0.6], [13.2, 14.6, 0.34]];
function ring([inner, outer, share]) {
  const c = makeCanvas(32, 32);
  for (let y = 0; y < 32; y += 1) for (let x = 0; x < 32; x += 1) {
    const [dx, dy] = [Math.abs(x - 15.5), Math.abs(y - 15.5)];
    const far = Math.hypot(dx, dy);
    // Fold to one eighth, so every arc matches.
    const angle = Math.atan2(Math.min(dx, dy), Math.max(dx, dy)) / (Math.PI / 4);
    if (far < inner || far > outer || Math.abs(angle - 0.5) * 2 > share) continue;
    put(c, x, y, far > outer - 1.1 ? "Y" : far > outer - 2.1 ? "y" : "W");
  }
  return c;
}

// ---- 64x32 stamp plate -----------------------------------------------------
// The label sits in the open middle: 48x16 from (8, 8). It also stretches with 8 px slices.
function stampPlate() {
  const c = makeCanvas(64, 32);
  const inside = (x, y, by) => {
    const [dx, dy] = [Math.min(x, 63 - x) - by, Math.min(y, 31 - y) - by];
    return dx >= 0 && dy >= 0 && !(dx < 4 && dy < 2) && !(dx < 2 && dy < 4);
  };
  for (let y = 0; y < 32; y += 1) for (let x = 0; x < 64; x += 1) {
    if (!inside(x, y, 0)) continue;
    const edge = !inside(x, y, 2) ? "k" : !inside(x, y, 5) ? (x + y < 48 ? "r" : "R") : !inside(x, y, 6) ? "C" : "c";
    put(c, x, y, edge);
  }
  // Worn ink: a few chips in the berry band only.
  for (const [x, y] of [[13, 3], [14, 3], [30, 4], [47, 3], [3, 19], [60, 12], [60, 13], [22, 28], [23, 28], [41, 27], [52, 28]]) put(c, x, y, "p");
  return c;
}

// ---- 24x24 button skin -----------------------------------------------------
function button(state) {
  const c = makeCanvas(24, 24);
  const down = state === "pressed" ? 2 : 0;
  const [light, base, shade, lip, line] = state === "disabled"
    ? ["#f6ecdd", "#ede0cd", "#ddccb5", "#c9b49c", "#8f7870"]
    : ["#fff1bf", "#ffd476", "#f4b850", "#d4823a", "#482835"];
  const face = (x, y, by) => {
    const [dx, top, low] = [Math.min(x, 23 - x) - by, y - down - by, 23 - y - by];
    const dy = Math.min(top, low);
    return dx >= 0 && dy >= 0 && dx + dy >= 2;
  };
  for (let y = 0; y < 24; y += 1) for (let x = 0; x < 24; x += 1) {
    if (!face(x, y, 0)) continue;
    let color = base;
    if (!face(x, y, 1)) color = line;
    else if (state !== "pressed" && y > 19) color = y === 20 ? line : lip;
    else if (state === "pressed") color = y === 3 ? shade : base;
    else if (y < 3) color = light;
    else if (y === 19) color = shade;
    put(c, x, y, color);
  }
  return c;
}

// ---- 128x96 rarity backdrops -----------------------------------------------
// One center for all five, between pixels 63/64 and 47/48. Everything is 2-pixel steps.
const DIAMOND = 30;
/** A four-point star with arms this long. */
const star = (reach) => (x, y, [cx, cy]) => {
  const [u, v] = [Math.abs(x - cx), Math.abs(y - cy)];
  return u + v <= 2 || (Math.min(u, v) === 0 && u + v <= reach);
};
const backdrops = {
  common: () => null,
  uncommon(x, y) {
    // Two stepped corners, and three small checks on each open side.
    const corner = (u, v) => u + v < 54 && u + v >= 46;
    if (corner(x + 64, y + 48) || corner(64 - x, 48 - y)) return 0.6;
    const check = (cx, cy) => Math.abs(x - cx) <= 4 && Math.abs(y - cy) <= 4 && (Math.floor((x - cx) / 4) + Math.floor((y - cy) / 4)) % 2 === 0;
    if ([[36, -20], [-36, 20], [50, -34], [-50, 34]].some(([cx, cy]) => check(cx, cy))) return 0.6;
    return null;
  },
  rare(x, y) {
    // Facets fold out from the diamond's corners.
    const glint = star(4);
    if ([[-35, -19], [35, 19], [-25, -37], [27, 37], [53, -11], [-53, 13]].some((at) => glint(x, y, at))) return 1;
    const [ax, ay] = [Math.abs(x), Math.abs(y)];
    if (ax + ay < DIAMOND + 8) return null;
    if (y < 0 ? x < 0 && ay > ax * 0.62 : x > 0 && ay > ax * 0.62) return 0.42;
    if (y < 0 ? x > 0 && ay < ax * 0.62 : x < 0 && ay < ax * 0.62) return 0.22;
    return null;
  },
  legendary(x, y) {
    const bright = star(6);
    if ([[-35, -17], [35, 17], [23, -37], [-23, 37], [53, -31], [-53, 31]].some((at) => bright(x, y, at))) return 1;
    const [ax, ay] = [Math.abs(x), Math.abs(y)];
    if (ax + ay < DIAMOND + 6) return null;
    const turn = (Math.atan2(y, x) / (Math.PI * 2) + 1 + 1 / 32) % 1;
    return Math.floor(turn * 16) % 2 ? 0.45 : null;
  },
  shiny(x, y) {
    // Curved sparkles that square tiles show whole, and a second diamond around the first with light streaming off it.
    const sparkle = (reach) => ([cx, cy]) => Math.sqrt(Math.abs(x - cx)) + Math.sqrt(Math.abs(y - cy)) <= Math.sqrt(reach);
    if ([[-27, -27], [27, 27], [51, -27], [-51, 27]].some(sparkle(9)) || [[-29, 25], [53, 9], [-53, -9]].some(sparkle(7))) return 1;
    const far = Math.abs(x) + Math.abs(y);
    if (far < DIAMOND + 6) return null;
    if (far < DIAMOND + 12) return 0.8;
    const turn = (Math.atan2(y, x) / (Math.PI * 2) + 1 + 1 / 48) % 1;
    return Math.floor(turn * 24) % 2 ? 0.4 : null;
  },
};
function backdrop(name) {
  const { base, accent } = rarity[name];
  const c = makeCanvas(128, 96);
  fill(c, hexToRgb(base));
  for (let y = 0; y < 96; y += 1) for (let x = 0; x < 128; x += 1) {
    const [u, v] = [(Math.floor(x / 2) - 32) * 2 + 1, (Math.floor(y / 2) - 24) * 2 + 1];
    // 0.6 is how strongly the shop shows its diamond today.
    const strength = Math.abs(u) + Math.abs(v) < DIAMOND + 1 ? 0.6 : backdrops[name](u, v);
    if (strength) put(c, x, y, mix(base, accent, strength));
  }
  return c;
}

const frame = (source, at, width) => {
  const c = makeCanvas(width, source.height);
  for (let y = 0; y < source.height; y += 1) for (let x = 0; x < width; x += 1) if (alphaAt(source, at * width + x, y)) c.data.set(getPixel(source, at * width + x, y), (y * width + x) * 4);
  return c;
};
export { colors, frame, rarity };

export function kit() {
  const out = {};
  const put1 = (name, image, use, frames) => { out[name] = { image, use, ...(frames && { frames, frameWidth: image.width / frames }) }; };
  const use = {
    "add-to-list": "Add missing items to the grocery list",
    "move-to-pantry": "Stock a grocery item",
    timer: "Step timer, resting", "timer-start": "Start or resume a timer", "timer-pause": "Pause a timer", "timer-done": "Timer finished",
    "gift-claim": "Claim an inbox item", "recycle-pieces": "Inventory recycler", "copy-code": "Copy a friend code or share link", filter: "Pantry and recipe filters",
  };
  for (const name of Object.keys(use)) put1(`actions/${name}`, drawGrid(grids.actions[name]), use[name]);
  const ticks = grids.stepCheck.map((grid) => drawGrid(grid));
  put1("actions/step-check", ticks[2], "Completed cooking step, resting");
  put1("actions/step-check-strip", strip(ticks), "The tick's snap, ending on the resting frame", 3);

  const tabs = { presentation: "Presentation", head: "Head", hair: "Hair", eye: "Eyes", expression: "Expression" };
  for (const [name, label] of Object.entries(tabs)) put1(`chef-tabs/chef-tab-${name}`, drawGrid(grids.chefTabs[`chef-tab-${name}`]), `Edit Chef tab: ${label}`);

  const effect = (name, frames, text) => put1(`effects/${name}`, strip(frames), text, frames.length);
  effect("sparkle", grids.sparkle.map((grid) => drawGrid(grid)), "Glint. Frame 3 is the peak and the still");
  for (const [name, [light, middle, edge]] of Object.entries(grids.confettiPalettes)) {
    const keys = { 1: colors[light], 2: colors[middle], 3: colors[edge] };
    effect(`confetti-${name}`, Object.values(grids.confettiCells).map((grid) => drawGrid(grid, keys)), "Square, ribbon and diamond cells, not an animation");
  }
  effect("impact-ring", rings.map(ring), "Landing, stamp or timer finish");
  effect("steam-puff", grids.steam.map((grid) => drawGrid(grid)), "Steam above a dish");
  put1("effects/stamp-plate", stampPlate(), "Plate behind a live label; 48x16 is clear from (8, 8)");
  effect("ribbon-unfurl", grids.ribbon.map((grid) => drawGrid(grid, colors, { mirror: true })), "Gift ribbon opening. Frame 4 is the still");

  for (const state of ["default", "pressed", "disabled"]) put1(`chrome/button-${state}`, button(state), `Button skin, ${state}; 6 px slices`);
  put1("notepad/binding", notepadBinding(), "Spiral along the top of a notepad drawer. Repeats sideways; five rings, 14 px apart");
  put1("empty/empty-grocery", empty.grocery(), "Empty Grocery list");
  put1("empty/empty-ready-recipes", empty.readyRecipes(), "No ready recipes for these filters");
  put1("empty/empty-gift-inbox", empty.giftInbox(), "Empty gift inbox");
  put1("badges/shiny", drawGrid(grids.shinyMark), "Corner mark on every Shiny piece");
  for (const name of Object.keys(rarity)) put1(`item-splash/item-splash-${name}`, backdrop(name), `Behind ${name} items`);
  return out;
}
