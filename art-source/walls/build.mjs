// Draws the patterned kitchen backgrounds as small repeating tiles.
//   node art-source/walls/build.mjs
// Each one repeats in every direction and is shown at twice its size.
import { mkdirSync, writeFileSync } from "node:fs";
import { blit, fill, makeCanvas, scaleNearest, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";

const mod = (a, n) => ((a % n) + n) % n;
const draw = (width, height, color) => {
  const c = makeCanvas(width, height);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) setPixel(c, x, y, hexToRgb(color(x, y)));
  return c;
};
// Stamps wrap around the edges, so a motif can sit on a seam.
const stamp = (c, rows, left, top, colors) => rows.forEach((row, y) => [...row].forEach((key, x) => {
  if (key !== ".") setPixel(c, mod(left + x, c.width), mod(top + y, c.height), hexToRgb(colors[key]));
}));

const LEMON = ["......GG...", ".....gGG...", "...yyyg....", "..yfyyyy...", ".yffyyyyy..", ".yfyyyyyo..", ".yyyyyyoo..", "..yyyyoo...", "...yooo....", "....o......"];
const LEAF = ["...gg", ".gggG", "gggG.", "gGG.."];
// One quarter of the painted tile; it is mirrored both ways.
const PETAL = ["bb......", "bbb..n..", ".bbnnn..", "..nbbn..", "..nbbbn.", ".nnnbbb.", "....nbyb", "......by"];

export const walls = {
  "diner-check": draw(16, 16, (x, y) => {
    const dark = (x < 8) === (y < 8);
    const [u, v] = [x % 8, y % 8];
    return dark ? (u === 0 || v === 0 ? "#737a8e" : "#5a6073") : u === 7 || v === 7 ? "#e4dcc4" : "#fffaf0";
  }),
  "teal-subway-tile": draw(24, 16, (x, y) => {
    const [u, v] = [mod(x + (y < 8 ? 0 : 6), 12), y % 8];
    if (u === 11 || v === 7) return "#e8f3e8";
    return v === 0 || u === 0 ? "#8fd3c8" : v === 6 || u === 10 ? "#3f9d98" : "#5cb8ae";
  }),
  "terracotta-hex": draw(16, 24, (x, y) => {
    // Two rows of pointed hexagons, the second one half a tile across.
    const near = [[8, 6], [-8, 6], [24, 6], [0, 18], [16, 18], [8, 30], [-8, 30], [24, 30], [0, -6], [16, -6]]
      .map(([cx, cy]) => [Math.max(Math.abs(x + 0.5 - cx), Math.abs(x + 0.5 - cx) / 2 + Math.abs(y + 0.5 - cy)), cx, cy])
      .sort((a, b) => a[0] - b[0]);
    const [[d, cx, cy], [next]] = near;
    if (next - d < 1.1) return "#f3dcc0";
    const tone = cy === 6 || cy === 30 ? ["#dc8156", "#c96c44"] : ["#e59a6c", "#d2835a"];
    return y + 0.5 - cy + (x + 0.5 - cx) > 5 ? tone[1] : tone[0];
  }),
  "painted-tile": draw(16, 16, (x, y) => {
    const key = PETAL[y < 8 ? y : 15 - y][x < 8 ? x : 15 - x];
    return { ".": "#fdf8ea", b: "#5b8fd0", n: "#355a9e", y: "#f3bd4a" }[key];
  }),
  "lemon-grove": (() => {
    const c = draw(32, 32, () => "#d3eef2");
    const colors = { y: "#ffd44f", f: "#fff1b0", o: "#eda83a", g: "#7dbe62", G: "#4f8f4c" };
    stamp(c, LEMON, 2, 2, colors);
    stamp(c, LEMON, 18, 18, colors);
    stamp(c, LEAF, 21, 5, colors);
    stamp(c, LEAF, 5, 21, colors);
    stamp(c, ["ww", "ww"], 16, 13, { w: "#ffffff" });
    stamp(c, ["ww", "ww"], 0, 29, { w: "#ffffff" });
    return c;
  })(),
  "cozy-cabin": (() => {
    const tones = [["#c98f5e", "#b77d4e", "#d9a472"], ["#c08453", "#ad7345", "#d09a67"], ["#d09868", "#be8556", "#dfae7e"]];
    const c = draw(48, 24, (x, y) => {
      const board = Math.floor(y / 8);
      const [base, grain, light] = tones[board];
      const v = y % 8;
      if (v === 7 || x === [10, 34, 22][board]) return "#7d5236";
      if (v === 0) return light;
      const wave = Math.round(1.2 * Math.sin((x / 48) * Math.PI * 4 + board * 2));
      return v === 3 + wave || (v === 5 && mod(x + board * 13, 24) < 11) ? grain : base;
    });
    for (const [x, y] of [[26, 2], [4, 10], [38, 18]]) stamp(c, [".kk.", "kddk", ".kk."], x, y, { k: "#a0683f", d: "#7d5236" });
    return c;
  })(),
};

if (import.meta.main) {
  const out = new URL("../../public/art/walls/", import.meta.url);
  mkdirSync(out, { recursive: true });
  for (const [name, canvas] of Object.entries(walls)) writeFileSync(new URL(`${name}.png`, out), encodePng(canvas));
  // A review sheet, each tile repeated.
  const sheet = makeCanvas(6 * 100, 100);
  fill(sheet, hexToRgb("#fff8e4"));
  Object.values(walls).forEach((tile, i) => {
    const wall = makeCanvas(96, 96);
    for (let y = 0; y < 96; y += 1) for (let x = 0; x < 96; x += 1) wall.data.set(tile.data.subarray(((y % tile.height) * tile.width + (x % tile.width)) * 4, ((y % tile.height) * tile.width + (x % tile.width)) * 4 + 4), (y * 96 + x) * 4);
    blit(sheet, wall, i * 100 + 2, 2);
  });
  writeFileSync(new URL("sheet.png", import.meta.url), encodePng(scaleNearest(sheet, 3)));
}
