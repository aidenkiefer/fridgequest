// A small shape toolkit for the larger pieces: each shape is a test, "is this pixel inside?"
import { alphaAt, makeCanvas, overlay, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { colors } from "./palette.mjs";

export const put = (c, x, y, color) => {
  if (x >= 0 && y >= 0 && x < c.width && y < c.height) setPixel(c, x, y, hexToRgb(colors[color] ?? color));
};
export const rect = (l, t, r, b) => (x, y) => x >= l && x <= r && y >= t && y <= b;
export const oval = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
export const poly = (...points) => (x, y) => {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [[ax, ay], [bx, by]] = [points[i], points[j]];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
};
export const any = (...tests) => (x, y) => tests.some((test) => test(x, y));
export const cut = (test, hole) => (x, y) => test(x, y) && !hole(x, y);

/** Fills a shape and puts a one-pixel plum line around it. `paint` picks each pixel's color. */
export function piece(c, test, paint, line = "k") {
  const shape = makeCanvas(c.width, c.height);
  const inside = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.height && test(x, y);
  for (let y = 0; y < c.height; y += 1) for (let x = 0; x < c.width; x += 1) {
    if (inside(x, y)) put(shape, x, y, typeof paint === "function" ? paint(x, y, inside) : paint);
    else if (line && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) put(shape, x, y, line);
  }
  overlay(c, shape);
}
/** Light along the upper left edge, shade along the lower right, flat between. */
export const lit = (light, base, shade, deep = 2) => (x, y, inside) => {
  if (!inside(x - 1, y) || !inside(x, y - 1)) return light;
  for (let n = 1; n <= deep; n += 1) if (!inside(x + n, y) || !inside(x, y + n)) return shade;
  return base;
};
export const dots = (c, color, ...spots) => spots.forEach(([x, y]) => put(c, x, y, color));
export const line = (c, color, l, y, r) => { for (let x = l; x <= r; x += 1) put(c, x, y, color); };

export function drawGrid(grid, keys = colors, { mirror = false } = {}) {
  const rows = grid.trim().split("\n");
  const width = rows[0].length;
  const bad = rows.findIndex((row) => row.length !== width);
  if (bad >= 0) throw new Error(`Row ${bad} is ${rows[bad].length} wide, not ${width}: ${rows[bad]}`);
  const c = makeCanvas(mirror ? width * 2 : width, rows.length);
  // The mirrored side faces away from the light.
  const away = { p: "r" };
  rows.forEach((row, y) => [...row].forEach((key, x) => {
    if (key === ".") return;
    if (!keys[key]) throw new Error(`Unknown key ${key}`);
    put(c, x, y, keys[key]);
    if (mirror) put(c, width * 2 - 1 - x, y, keys[away[key] ?? key]);
  }));
  return c;
}
export function strip(frames) {
  const [{ width, height }] = frames;
  const c = makeCanvas(width * frames.length, height);
  frames.forEach((frame, at) => {
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) if (alphaAt(frame, x, y)) {
      c.data.set(frame.data.subarray((y * width + x) * 4, (y * width + x) * 4 + 4), (y * c.width + at * width + x) * 4);
    }
  });
  return c;
}
