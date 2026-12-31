// Redrawn heads for the 80x88 chef: all 18 hairstyles and 18 expressions.
// Shapes are written as math on the pixel grid. dx is the distance from the center line.
import { alphaAt, getPixel, makeCanvas, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { H, HAT_LIFT, INK, W, drawApron, drawArms, drawBody, drawHat, wearColors } from "./template.mjs";

export const SKINS = {
  milk: { face: "#fff4e4", shade: "#e6d0b6", hand: "#f7ead8", blush: "#f0b4aa" },
  almond: { face: "#f0c9a4", shade: "#d2a078", hand: "#e6bc94", blush: "#e09080" },
  egg: { face: "#f3dc9a", shade: "#d2b56a", hand: "#ead08c", blush: "#e0a070" },
  latte: { face: "#e8c09a", shade: "#c49268", hand: "#dcb08a", blush: "#d88878" },
  caramel: { face: "#c4844e", shade: "#9a5c30", hand: "#b47440", blush: "#c46858" },
  chocolate: { face: "#8a4e32", shade: "#5c301e", hand: "#7a4228", blush: "#a05048", tone: "deep" },
  darkChocolate: { face: "#4e2c20", shade: "#2e1812", hand: "#422418", blush: "#7a3c38", tone: "deepest" },
};
export const HAIRS = {
  cocoa: { base: "#7e4241", light: "#c4704c", shade: "#5f2f35" },
  espresso: { base: "#4a2f3b", light: "#7a5564", shade: "#38222e" },
  paprika: { base: "#a33a2a", light: "#d46a4c", shade: "#7c2a28" },
  honey: { base: "#d4a24a", light: "#f0d48a", shade: "#ad7634" },
  sesame: { base: "#8f868c", light: "#d2cbd0", shade: "#6d636c" },
};
export const EYES = { cocoa: "#8a5038", honey: "#d99a2c", matcha: "#5f9e48", blueberry: "#4a74c0", tea: "#a8703a" };

export const region = (test) => {
  const cells = new Set();
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) if (test(x + 0.5 - 40, y + 0.5, x, y)) cells.add(y * W + x);
  return cells;
};
const put = (c, x, y, color) => { if (x >= 0 && y >= 0 && x < W && y < H) setPixel(c, x, y, hexToRgb(color)); };
// Fill a region with a one-pixel outline inside its edge.
function paint(c, cells, colorAt, { outline = true, hideEdge = () => false } = {}) {
  // Drop single pixels that poke out of a curve.
  if (outline) for (const k of [...cells]) if ([1, -1, W, -W].filter((step) => cells.has(k + step)).length < 2) cells.delete(k);
  for (const k of cells) {
    const [x, y] = [k % W, Math.floor(k / W)];
    const rim = !cells.has(k - 1) || !cells.has(k + 1) || !cells.has(k - W) || !cells.has(k + W);
    put(c, x, y, outline && rim && !hideEdge(x + 0.5 - 40, y + 0.5) ? INK : colorAt(x + 0.5 - 40, y + 0.5, x, y));
  }
}
export const oval = (dx, y, cx, cy, rx, ry, n = 2) => Math.abs((dx - cx) / rx) ** n + Math.abs((y - cy) / ry) ** n <= 1;
const FACE = [0, 40.5, 26, 21.5, 2.6];
const inFace = (dx, y) => oval(dx, y, ...FACE);
const CAP = [0, 39, 28, 21.5, 2.5];
export const inCap = (dx, y, grow = 0) => oval(dx, y, CAP[0], CAP[1], CAP[2] + grow, CAP[3] + grow, CAP[4]);

// ---- hair -----------------------------------------------------------------
const cloth = (h, { shine = () => false, strand = () => false } = {}) => (dx, y) =>
  shine(dx, y) ? h.light : strand(dx, y) || (dx > 12 && !inCap(dx + 5, y + 1)) ? h.shade : h.base;
// A curved band of light across the crown.
const band = (from, to, at = 0) => (dx, y) => {
  const curve = 25.5 + at + (dx * dx) / 95;
  return dx > from && dx < to && y > curve && y < curve + 2.2 && Math.abs(dx - (from + to) / 2) > 1.2;
};

export const HAIRSTYLES = {
  braids: {
    front(c, h) {
      const fringe = (dx) => 26 + Math.abs(dx) * 0.42 + (Math.abs(dx) > 22 ? 12 : 0);
      for (const side of [-1, 1]) {
        for (const [y, rx, ry, out] of [[72, 3.6, 4, 30], [64.5, 4.6, 4.8, 30.5], [57.5, 5.4, 5, 30.5], [50, 5.8, 5.2, 29.5]]) {
          paint(c, region((dx, b) => oval(dx, b, side * out, y, rx, ry)), (dx, b) => (oval(dx, b, side * out - 1.6, y - 1.6, rx * 0.4, 1.3) ? h.light : dx > side * out + 2 ? h.shade : h.base));
        }
        paint(c, region((dx, b) => Math.abs(dx - side * 30) < 3.5 && b > 67.5 && b < 70.5), () => "#ff8b89");
      }
      paint(c, region((dx, y) => inCap(dx, y) && y < fringe(dx)), cloth(h, { shine: (dx, y) => band(-19, -6)(dx, y) || band(7, 13)(dx, y), strand: (dx, y) => Math.abs(dx) < 0.6 && y > 20 }));
    },
  },
  waves: {
    back(c, h) {
      paint(c, region((dx, y) => {
        const sway = 1.7 * Math.sin((y - 34) * 0.42);
        return y > 20 + Math.max(0, Math.abs(dx) - 21) ** 2 * 0.13 && y < 72 - Math.max(0, 31 - Math.abs(dx)) * 0.35 && Math.abs(dx) < 32.5 + sway - (y > 62 ? (y - 62) * 0.7 : 0);
      }), (dx, y) => (Math.abs(dx + 29 + 1.4 * Math.sin((y - 34) * 0.42)) < 1.1 && y > 38 && y < 60 ? h.light : dx > 28 || Math.abs(dx) < 24 ? h.shade : h.base));
    },
    front(c, h) {
      const fringe = (dx) => (dx < -8 ? 25 + (-8 - dx) * 0.95 : 25 + (dx + 8) * 0.42 + (dx > 21 ? 9 : 0));
      paint(c, region((dx, y) => inCap(dx, y) && y < fringe(dx)), cloth(h, { shine: band(-1, 14), strand: (dx, y) => Math.abs(dx + 8 - (24 - y) * 0.2) < 0.7 && y > 20 }));
    },
  },
  bun: {
    back(c, h) {
      paint(c, region((dx, y) => oval(dx, y, 29.5, 27.5, 8.6, 8.2)), (dx, y) => (oval(dx, y, 27.6, 23.8, 3, 1.5) ? h.light : oval(dx, y, 28.6, 26.6, 7, 6.6) ? h.base : h.shade));
    },
    front(c, h) {
      const fringe = (dx) => 29 + (dx * dx) / 110 + (Math.abs(dx) > 23 ? 8 : 0);
      paint(c, region((dx, y) => (inCap(dx, y) && y < fringe(dx)) || (dx < -19 && dx > -23.5 && y > 30 && y < 47 + (dx + 19) * 0.6)), cloth(h, { shine: band(-15, 2), strand: (dx, y) => (Math.abs(y - 29 + dx * 0.32) < 0.6 && dx > 6) || (Math.abs(y - 24.5 + dx * 0.2) < 0.5 && dx > 8) }));
      paint(c, region((dx, y) => Math.abs(dx - 23.4 - (y - 25) * 0.15) < 1.6 && y > 21 && y < 32), () => "#ffd44f");
    },
  },
  swoop: {
    front(c, h) {
      const fringe = (dx) => (dx > 13 ? 26 + (dx - 13) * 0.9 : 26 + (13 - dx) * 0.33 + (dx < -21 ? 5 : 0));
      const top = (dx, y) => inCap(dx, y, 1) || oval(dx, y, -3, 24, 24, 9.5, 2.2);
      paint(c, region((dx, y) => top(dx, y) && y < fringe(dx)), cloth(h, { shine: (dx, y) => Math.abs(y - 21 - (6 - dx) * 0.22) < 1.1 && dx > -17 && dx < 6 && Math.abs(dx + 9) > 1.2, strand: (dx, y) => Math.abs(y - 25 - (13 - dx) * 0.24) < 0.55 && dx > -22 && dx < 8 }));
    },
  },
  curls: {
    front(c, h) {
      const ring = [];
      for (let i = 0; i <= 10; i += 1) {
        const a = Math.PI * (1.04 - (i / 10) * 1.08) + 0;
        ring.push([Math.cos(a) * 26.5, 37 - Math.sin(a) * 17.5]);
      }
      const curl = [...ring, [-19, 28], [-9.5, 27], [0, 27.5], [9.5, 27], [19, 28]];
      const all = region((dx, y) => curl.some(([cx, cy]) => oval(dx, y, cx, cy, 6.6, 6.2)) || (inCap(dx, y) && y < 28));
      paint(c, all, (dx, y) => {
        for (const [cx, cy] of [...curl].reverse()) {
          const [u, v] = [dx - cx, y - cy];
          const d = Math.hypot(u, v);
          if (d < 6) return d > 3.6 && d < 5.2 && u < -0.5 && v < -0.5 ? h.light : d > 4.6 && u + v > 2 ? h.shade : h.base;
        }
        return h.base;
      });
    },
  },
  locs: {
    front(c, h) {
      const strand = (cx, top, bottom, width = 2.9) => paint(c, region((dx, y) => (Math.abs(dx - cx) < width && y > top && y < bottom - 2) || oval(dx, y, cx, bottom - 3, width, 3)), (dx, y) => (Math.abs(dx - cx + 0.8) < 0.7 && Math.floor(y) % 6 < 3 ? h.light : dx > cx + 0.9 ? h.shade : h.base));
      for (const side of [-1, 1]) {
        strand(side * 32, 34, 60);
        strand(side * 27.6, 30, 66);
        for (const [cx, y] of [[32, 55], [27.6, 60]]) paint(c, region((dx, b) => Math.abs(dx - side * cx) < 2.9 && Math.abs(b - y) < 1.6), () => "#ffd44f", { outline: false });
      }
      paint(c, region((dx, y) => inCap(dx, y, 1) && y < 27 + Math.abs(dx) * 0.15), cloth(h, { shine: band(-18, -3, -2), strand: (dx) => Math.abs((Math.abs(dx) % 6) - 3) < 0.6 }));
      for (const [cx, end] of [[-20.5, 38], [-15, 35], [-9.5, 33], [20.5, 38], [15, 35]]) strand(cx, 24, end);
    },
  },
  sidepart: {
    front(c, h) {
      const fringe = (dx) => (dx > 11 ? 26 + (dx - 11) * 0.55 + (dx > 23 ? 7 : 0) : 26 + (11 - dx) * 0.16 + (dx < -23 ? 8 : 0));
      const top = (dx, y) => inCap(dx, y) || oval(dx, y, -4, 24, 23, 7.5, 2.4);
      paint(c, region((dx, y) => top(dx, y) && y < fringe(dx)), cloth(h, { shine: band(-17, 3, -2), strand: (dx, y) => (Math.abs(dx - 11 + (26 - y) * 0.35) < 0.75) || (Math.abs(y - 26.5 - (11 - dx) * 0.05) < 0.5 && dx < 4 && dx > -20) }));
    },
  },
  pompadour: {
    front(c, h) {
      paint(c, region((dx, y) => inCap(dx, y) && y < 30 + (Math.abs(dx) > 22 ? 14 : 0) && y > 20), (dx) => (dx > 0 ? h.shade : h.base));
      // Swept up and back: tall at the front, with strands leaning to one side.
      const lift = (dx, y) => oval(dx, y, 3, 20, 22.5, 12.5, 2.2) || oval(dx, y, -9, 23.5, 16, 8) || oval(dx, y, 14, 23, 12, 8);
      paint(c, region((dx, y) => lift(dx, y) && y < 30 - Math.max(0, dx - 12) * 0.35), (dx, y) => {
        const sweep = dx - (30 - y) * 0.75 + (30 - y) ** 2 * 0.012;
        const strand = Math.abs(((sweep + 60) % 8) - 4) < 0.62 && y > 11;
        const glow = y > 12.5 + (dx - 2) ** 2 / 60 && y < 16.5 + (dx - 2) ** 2 / 60 && dx > -13 && dx < 12;
        return strand ? h.shade : glow ? h.light : y > 27.5 || dx > 20 ? h.shade : h.base;
      });
    },
  },
  fade: {
    front(c, h, skin) {
      const mid = mix(h.base, skin.face, 0.45);
      paint(c, region((dx, y) => inCap(dx, y, -1) && y < 29 + (Math.abs(dx) > 20.5 ? 15 : 0)), (dx, y) => (y > 35 ? mid : dx > 0 ? h.shade : h.base));
      const top = region((dx, y) => (oval(dx, y, 0, 25, 22, 8, 3) || [-17, -10, -3, 4, 11, 18].some((cx) => oval(dx, y, cx, 19.5, 4.4, 3.6))) && y < 29);
      paint(c, top, (dx, y, x, row) => ((x + row * 2) % 6 === 0 && row % 3 === 0 && dx < 8 ? h.light : (x + row) % 5 === 0 && row % 2 === 0 ? h.shade : dx > 16 ? h.shade : h.base));
    },
  },
  bob: {
    back(c, h) {
      paint(c, region((dx, y) => oval(dx, y, 0, 40, 31.5, 20.5, 3.4)), () => h.shade);
    },
    front(c, h) {
      const side = (dx, y) => Math.abs(dx) > 20.5 - Math.max(0, y - 50) * 0.5 && oval(dx, y, 0, 39.5, 31.5, 19.5, 3) && y > 26;
      const test = (dx, y) => (inCap(dx, y) && y < 33.5) || side(dx, y);
      paint(c, region(test), cloth(h, { shine: (dx, y) => band(-20, 8)(dx, y) || (Math.abs(dx + 27) < 1 && y > 34 && y < 50), strand: (dx, y) => (Math.abs(Math.abs(dx) - 8) < 0.6 && y > 27 && y < 34) || (Math.abs(Math.abs(dx) - 20.5) < 0.6 && y > 27 && y < 34) || dx > 27 }));
    },
  },
  ponytail: {
    back(c, h) {
      const tail = (dx, y) => { const t = (y - 26) / 38; return t > 0 && t < 1 && Math.abs(dx - 29.5 - 5 * Math.sin(t * 2.6)) < 5.6 * Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.78)) + 0.4; };
      paint(c, region(tail), (dx, y) => (tail(dx + 3, y) ? (tail(dx + 5.5, y) || y < 36 || y > 52 ? h.base : h.light) : h.base) && (tail(dx + 3.2, y) && !tail(dx - 3.4, y) ? h.shade : !tail(dx - 5.6, y) || y < 34 || y > 50 ? h.base : h.light));
    },
    front(c, h) {
      const fringe = (dx) => (dx < 6 ? 25.5 + (6 - dx) * 0.42 : 25.5 + (dx - 6) * 0.5) + (Math.abs(dx) > 22.5 ? 6 : 0);
      paint(c, region((dx, y) => inCap(dx, y) && y < fringe(dx)), cloth(h, { shine: band(-16, 2, -1), strand: (dx, y) => (Math.abs(y - 24 - (dx - 6) * 0.12) < 0.55 && dx > 8) || (Math.abs(y - 27 + (dx + 4) * 0.3) < 0.55 && dx < -2 && dx > -18) }));
      paint(c, region((dx, y) => Math.abs(dx - 27) < 2.6 && y > 23.5 && y < 32), () => "#5fb5a0");
    },
  },
  pixie: {
    front(c, h) {
      const tooth = (dx) => Math.abs(((dx + 63) % 9) - 4.5) * 1.3;
      const fringe = (dx) => 26 + tooth(dx) + (dx < 0 ? -dx * 0.12 : dx * 0.22) + (Math.abs(dx) > 22 ? 11 : 0);
      paint(c, region((dx, y) => (inCap(dx, y) || oval(dx, y, 6, 21.5, 15, 5.5)) && y < fringe(dx)), cloth(h, { shine: band(-14, 6, -2), strand: (dx, y) => Math.abs(((dx + (y - 20) * 0.5 + 63) % 9) - 0.6) < 0.6 && y > 23 }));
    },
  },
  crop: {
    front(c, h) {
      const bumps = [-21, -14.5, -8, -1.5, 5, 11.5, 18, 22].map((cx, i) => [cx, 21.5 + (Math.abs(cx) > 17 ? 3 : 0) - (i % 2)]);
      const top = (dx, y) => inCap(dx, y, -1) || bumps.some(([cx, cy]) => oval(dx, y, cx, cy, 4.8, 4));
      paint(c, region((dx, y) => top(dx, y) && y < 30 + (Math.floor((dx + 40) / 3) % 2) + (Math.abs(dx) > 22 ? 8 : 0)), cloth(h, { shine: (dx, y) => bumps.some(([cx, cy]) => Math.abs(dx - cx + 1) < 1.6 && Math.abs(y - cy) < 0.8 && cx < 14), strand: (dx, y) => bumps.some(([cx, cy]) => Math.abs(dx - cx - 3.2 + (y - cy) * 0.3) < 0.6 && y > cy && y < cy + 5) }));
    },
  },
  undercut: {
    front(c, h, skin) {
      const mid = mix(h.base, skin.face, 0.4);
      paint(c, region((dx, y) => inCap(dx, y, -1) && y < 28 + (Math.abs(dx) > 21 ? 14 : 0)), () => mid);
      const top = (dx, y) => (oval(dx, y, -3, 23, 25, 9, 2.4) && y < 28 + (6 - dx) * 0.24 && y < 30.5 + (6 - dx) * 0.2) || (oval(dx, y, -23, 33, 6.5, 11) && dx < -17);
      paint(c, region(top), cloth(h, { shine: (dx, y) => Math.abs(y - 19.5 - (8 - dx) * 0.2) < 1.1 && dx > -18 && dx < 9, strand: (dx, y) => (Math.abs(y - 23.5 - (12 - dx) * 0.2) < 0.55 && dx > -20 && dx < 16) || (Math.abs(dx + 23 + (y - 32) * 0.15) < 0.6 && y > 30) }));
    },
  },
  shag: {
    back(c, h) {
      paint(c, region((dx, y) => { const a = Math.abs(dx); return y > 26 && a < 31 + ((y - 26) % 9) * 0.55 && y < 61 - (a % 6) * 0.9; }), (dx, y) => (Math.abs(dx + 30) < 1 && y > 36 && y < 50 ? h.light : dx > 28 || Math.abs(dx) < 22 ? h.shade : h.base));
    },
    front(c, h) {
      const tooth = (dx) => ((Math.abs(dx) * 1 + 1) % 7) * 0.95;
      paint(c, region((dx, y) => inCap(dx, y, 1) && y < 27 + tooth(dx) + Math.max(0, Math.abs(dx) - 14) * 0.7 + (Math.abs(dx) > 22 ? 10 : 0)), cloth(h, { shine: band(-17, -2, -1), strand: (dx, y) => Math.abs(((Math.abs(dx) + 1) % 7) - 0.4) < 0.6 && y > 23 }));
    },
  },
  short: {
    front(c, h) {
      const fringe = (dx) => 27.5 + Math.abs(((dx + 70) % 12) - 6) * 0.55 + (Math.abs(dx) > 22 ? 10 : 0);
      paint(c, region((dx, y) => (inCap(dx, y) || oval(dx, y, 5, 20.5, 14, 4.6)) && y < fringe(dx)), cloth(h, { shine: band(-17, 0, -2), strand: (dx, y) => Math.abs(((dx - (y - 22) * 0.55 + 70) % 12) - 0.6) < 0.6 && y > 22 }));
    },
  },
  buzz: {
    front(c, h, skin) {
      const [mid, dark] = [mix(h.base, skin.face, 0.28), mix(h.base, skin.face, 0.12)];
      paint(c, region((dx, y) => inCap(dx, y, -1.2) && y < 28.5 + (Math.abs(dx) > 17 ? 3 : 0) + (Math.abs(dx) > 21.5 ? 10 : 0)), (dx, y, x, row) => ((x + row * 3) % 5 === 0 && row % 2 === 0 ? dark : dx > 14 && !inCap(dx + 5, y + 1) ? dark : mid));
    },
  },
  fauxhawk: {
    front(c, h, skin) {
      const mid = mix(h.shade, skin.face, 0.2);
      paint(c, region((dx, y) => inCap(dx, y, -1) && y < 28.5 + (Math.abs(dx) > 21 ? 14 : 0)), () => mid);
      // A spiked ridge down the middle, tallest at the center.
      const ridge = (dx, y) => y < 29 && Math.abs(dx) < 13 - (28 - y) * 0.12 && y > 7.5 + Math.abs(dx) * 0.42 + Math.abs(((dx + 60) % 6) - 3) * 1.25;
      paint(c, region(ridge), (dx, y) => (Math.abs(dx * (1 + (28 - y) * 0.02) % 6) < 0.6 && y > 12 && y < 27 ? h.shade : y > 14 + Math.abs(dx) * 0.4 && y < 18 + Math.abs(dx) * 0.4 && dx < 6 ? h.light : dx > 7 || y > 26.5 ? h.shade : h.base), { hideEdge: (dx, y) => y > 27 && Math.abs(dx) < 12 });
    },
  },
};
export function mix(a, b, t) {
  const [p, q] = [hexToRgb(a), hexToRgb(b)];
  return `#${[0, 1, 2].map((i) => Math.round(p[i] * (1 - t) + q[i] * t).toString(16).padStart(2, "0")).join("")}`;
}

// ---- faces ----------------------------------------------------------------
// # ink, i eye color, w white, r mouth, t tongue. Eyes are 8 wide; columns 26 and 46.
const EYE = {
  open: ["..####..", ".######.", "##ww####", "##ww####", "########", "##iiii##", "##iiiiw#", ".#iiii#.", "..####.."],
  wide: ["..####..", ".######.", "##www###", "#wwww###", "##ww####", "########", "##iiii##", "#wiiiiw#", ".#iiii#.", "..####.."],
  half: ["########", "########", "##ww#i##", "##iiii##", ".#iiii#.", "..####.."],
  up: ["..####..", ".##..##.", "##....##", "#......#"],
  down: ["#......#", "##....##", ".######.", "..####.."],
  low: ["########", "##iiii##", ".######."],
  line: ["##....##", ".######."],
  side: ["..####..", ".######.", "####ww##", "####ww##", "########", "####iiii", "#w##iiii", ".###iii.", "..####.."],
  shock: ["..####..", ".#wwww#.", "#wwwwww#", "#wwiiww#", "#wwi#ww#", "#wwiiww#", "#wwwwww#", ".#wwww#.", "..####.."],
  squeezeL: ["##......", ".###....", "...###..", "....###.", "...###..", ".###....", "##......"],
};
EYE.squeezeR = EYE.squeezeL.map((row) => [...row].reverse().join(""));
const MOUTH = {
  smile: ["#......#", "##....##", ".######."],
  open: ["##########", "#rrrrrrrr#", "#rrrrrrrr#", ".#rttttr#.", "..######.."],
  big: ["############", "#wwwwwwwwww#", "#rrrrrrrrrr#", "#rrrrrrrrrr#", ".#rrttttrr#.", "..#rttttr#..", "...######..."],
  soft: ["#....#", ".####."],
  oh: [".####.", "#rrrr#", "#rrrr#", "#rttr#", ".####."],
  smirk: [".........##", "#......###.", ".#######..."],
  proud: ["#..##..#", ".##..##."],
  teeth: ["############", "#wwwwwwwwww#", "#wwwwwwwwww#", ".#wwwwwwww#.", "..########.."],
  tiny: [".##."],
  poke: ["########..", ".....#tt#.", ".....#tt#.", "......##.."],
  flat: ["########"],
  firm: [".######.", "#......#"],
  shout: ["..####..", ".#rrrr#.", "#rrrrrr#", "#rrrrrr#", "#rrttrr#", ".#tttt#.", "..####.."],
};
const flat = ["######"];
const thick = [".#######", "########"];
const dip = ["##.....", ".####..", "...####"];
const rise = ["...####", ".####..", "##....."];
export const EXPRESSIONS = {
  smile: { eyes: ["open", "open"], mouth: "smile", brow: [flat, flat], lash: true },
  wink: { eyes: ["open", "up"], mouth: "open", brow: [flat, null], lash: true },
  proud: { eyes: ["up", "up"], mouth: "proud", brow: [flat, flat], browLift: 1, lash: true },
  calm: { eyes: ["half", "half"], mouth: "soft", brow: [flat, flat] },
  wonder: { eyes: ["wide", "wide"], mouth: "oh", brow: [flat, flat], browLift: 2 },
  happy: { eyes: ["open", "open"], mouth: "open", brow: [flat, flat] },
  smirk: { eyes: ["half", "open"], mouth: "smirk", brow: [thick, rise], browLift: 0 },
  laugh: { eyes: ["squeezeL", "squeezeR"], mouth: "big", brow: [null, null] },
  grin: { eyes: ["open", "open"], mouth: "teeth", brow: [flat, flat], browLift: 1, lash: true },
  shy: { eyes: ["side", "side"], mouth: "tiny", brow: [rise, dip], lash: true, blush: 2 },
  focused: { eyes: ["half", "half"], mouth: "poke", brow: [dip, rise], browLift: -2, lash: true },
  blink: { eyes: ["line", "line"], mouth: "soft", brow: [flat, flat] },
  sleepy: { eyes: ["low", "low"], mouth: "oh", brow: [rise, dip], browLift: -1 },
  determined: { eyes: ["open", "open"], mouth: "firm", brow: [dip, rise], browLift: -1 },
  steady: { eyes: ["open", "open"], mouth: "flat", brow: [thick, thick] },
  cool: { eyes: ["half", "half"], mouth: "smirk", brow: [thick, thick] },
  surprised: { eyes: ["shock", "shock"], mouth: "shout", brow: [thick, thick], browLift: 3 },
  gentle: { eyes: ["down", "down"], mouth: "smile", brow: [thick, thick] },
};
export function drawFace(c, expression, skin, eye) {
  const deep = Boolean(skin.tone);
  const line = deep ? "#1d0c12" : INK;
  const colors = { "#": line, i: eye, w: "#fffdf5", r: "#8c2838", t: "#ff8b89", L: "#8f5240" };
  const stampAt = (rows, left, top) => rows.forEach((row, j) => [...row].forEach((v, i) => { if (v !== ".") put(c, left + i, top + j, colors[v]); }));
  const look = EXPRESSIONS[expression];
  for (const side of [-1, 1]) paint(c, region((dx, y) => oval(dx, y, side * 17.5, 48.5, 4 + (look.blush ?? 0), 2.4 + (look.blush ?? 0) * 0.3)), () => skin.blush, { outline: false });
  look.eyes.forEach((name, i) => {
    const rows = EYE[name];
    const left = i ? 46 : 26;
    const top = 46 - rows.length - (name === "up" ? 2 : name === "down" ? 1 : name.startsWith("squeeze") ? 0 : 0);
    // A soft lighter lid keeps dark eyes readable on deep skin.
    if (skin.tone === "deepest") rows.forEach((row, j) => [...row].forEach((v, k) => { if (v !== ".") for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(c, left + k + a, top + j + b, "#7d4a37"); }));
    stampAt(rows, left, top);
    if (look.lash) for (const [d, y] of [[1, 0], [2, -1]]) put(c, i ? left + 7 + d : left - d, top + (name === "up" ? 3 : 2) + y, line);
    if (look.brow[i]) stampAt(look.brow[i], i ? 47 : 27, 33 - look.brow[i].length + 1 - (look.browLift ?? 0));
  });
  const mouth = MOUTH[look.mouth];
  const mouthTop = ["big", "shout"].includes(look.mouth) ? 48 : ["teeth", "oh"].includes(look.mouth) ? 49 : 50;
  if (skin.tone === "deepest") stampAt(mouth.map((row) => row.replaceAll("#", "L")), 40 - (mouth[0].length >> 1) + (look.mouth === "smirk" ? 1 : 0), mouthTop + 1);
  stampAt(mouth, 40 - (mouth[0].length >> 1) + (look.mouth === "smirk" ? 1 : 0), mouthTop);
}

export function drawSkull(head, s) {
  for (const side of [-1, 1]) paint(head, region((dx, y) => oval(dx, y, side * 26, 44, 4.6, 5.4)), (dx, y) => (oval(dx, y, side * 26.6, 44.4, 2, 2.6) ? s.shade : s.face));
  paint(head, region(inFace), (dx, y) => (inFace(dx + 1.5, y + 2.2) ? s.face : s.shade));
}

export function drawNewHead({ skin, hair, eye, hairstyle, expression }, { hat = false } = {}) {
  const [s, h] = [SKINS[skin], HAIRS[hair]];
  const back = makeCanvas(W, H);
  const head = makeCanvas(W, H);
  const front = makeCanvas(W, H);
  HAIRSTYLES[hairstyle].back?.(back, h);
  drawSkull(head, s);
  drawFace(head, expression, s, EYES[eye]);
  HAIRSTYLES[hairstyle].front(front, h, s);
  // Under a hat, hair above the crown is tucked in.
  if (hat) for (let y = 0; y < 21; y += 1) for (let x = 0; x < W; x += 1) for (const layer of [back, front]) if (alphaAt(layer, x, y)) layer.data[(y * W + x) * 4 + 3] = 0;
  return { back, head, front };
}

// The picture starts HAT_LIFT rows above the template, so tall hats fit.
export function drawChef(look, outfit = {}, { line = 2 } = {}) {
  const { back, head, front } = drawNewHead(look, { hat: Boolean(outfit.hat) && !outfit.hat.open });
  const { hand } = SKINS[look.skin];
  const dyes = new Map(Object.entries(wearColors(outfit.apron?.wear, hand)).map(([from, to]) => [hexToRgb(from).join(), hexToRgb(to)]));
  const worn = (layer) => {
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
      const color = alphaAt(layer, x, y) && dyes.get(getPixel(layer, x, y).slice(0, 3).join());
      if (color) setPixel(layer, x, y, color);
    }
    return layer;
  };
  const layers = [back, worn(drawBody(1)), outfit.apron && drawApron(outfit.apron), worn(drawArms(null, 1, hand)), head, front];
  const tall = H + HAT_LIFT;
  const out = makeCanvas(W, tall);
  const add = (layer, lift) => { for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) if (alphaAt(layer, x, y)) setPixel(out, x, y + lift, getPixel(layer, x, y).slice(0, 3)); };
  for (const layer of layers) if (layer) add(layer, HAT_LIFT);
  const hat = outfit.hat && drawHat(outfit.hat);
  if (hat) add(hat, 0);
  const clear = (x, y) => x < 0 || y < 0 || x >= W || y >= tall || !alphaAt(out, x, y);
  const ink = (test) => {
    const found = [];
    for (let y = 0; y < tall; y += 1) for (let x = 0; x < W; x += 1) if (test(x, y)) found.push([x, y]);
    for (const [x, y] of found) setPixel(out, x, y, hexToRgb(INK));
  };
  const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  // Close one-pixel gaps between hair and ears.
  ink((x, y) => clear(x, y) && sides.every(([a, b]) => !clear(x + a, y + b)));
  // Aiden chose the bold outline: one extra pixel of ink inside the whole silhouette.
  if (line === 2) ink((x, y) => !clear(x, y) && sides.some(([a, b]) => clear(x + a, y + b) || clear(x + 2 * a, y + 2 * b)));
  // Sparks, smoke and other loose effects sit on top of the outline.
  if (layers[2]?.fx) add(layers[2].fx, HAT_LIFT);
  if (hat?.fx) add(hat.fx, 0);
  return out;
}
