import assert from "node:assert/strict";
import test from "node:test";
import { makeCanvas, setPixel } from "../tools/lib/canvas.mjs";
import { colorizePart } from "../tools/lib/compose.mjs";
import { PALETTES, PATTERNS, hexToRgb, patternCell } from "../tools/lib/palettes.mjs";

const INK = [1, 2, 3];
const W = [255, 255, 255];

// A 6x4 canvas: outline ring, 4x2 interior of cloth.
function part({ light = [], shade = [], details = [] } = {}) {
  const make = () => makeCanvas(6, 4);
  const p = { outline: make(), cloth: make(), light: make(), shade: make(), details: make() };
  for (let y = 0; y < 4; y += 1) {
    for (let x = 0; x < 6; x += 1) {
      const edge = x === 0 || y === 0 || x === 5 || y === 3;
      setPixel(edge ? p.outline : p.cloth, x, y, edge ? INK : W);
    }
  }
  for (const [x, y] of light) setPixel(p.light, x, y, W);
  for (const [x, y] of shade) setPixel(p.shade, x, y, W);
  for (const [x, y, rgb] of details) setPixel(p.details, x, y, rgb);
  return p;
}

const px = (canvas, x, y) => [...canvas.data.subarray((y * canvas.width + x) * 4, (y * canvas.width + x) * 4 + 4)];

test("patterns tile and honor the origin", () => {
  const dots = PATTERNS.dots;
  assert.equal(patternCell(dots, 1, 1), true);
  assert.equal(patternCell(dots, 5, 5), true, "tile repeats every 4");
  assert.equal(patternCell(dots, 0, 0), false);
  assert.equal(patternCell(dots, 2, 1, [1, 0]), true, "origin shifts the tile");
  assert.equal(patternCell(dots, -3, -3), true, "negative coordinates wrap");
  assert.equal(patternCell(PATTERNS.plain, 7, 9), false);
});

test("every palette is six-digit hex and every pattern tile is rectangular", () => {
  for (const palette of Object.values(PALETTES)) {
    for (const key of ["base", "light", "shade", "accent", "accentShade"]) assert.doesNotThrow(() => hexToRgb(palette[key]));
  }
  for (const { tile } of Object.values(PATTERNS)) {
    assert.ok(tile.every((row) => row.length === tile[0].length && /^[01]+$/.test(row)));
  }
});

test("colorize: outline wins, then details, then light, shade, base", () => {
  const detail = [9, 8, 7];
  const out = colorizePart(part({ light: [[1, 1]], shade: [[2, 1]], details: [[3, 1, detail], [0, 1, detail]] }), PALETTES.berry, PATTERNS.plain);
  assert.deepEqual(px(out, 0, 1), [...INK, 255], "outline beats details");
  assert.deepEqual(px(out, 1, 1), [...hexToRgb(PALETTES.berry.light), 255]);
  assert.deepEqual(px(out, 2, 1), [...hexToRgb(PALETTES.berry.shade), 255]);
  assert.deepEqual(px(out, 3, 1), [...detail, 255]);
  assert.deepEqual(px(out, 4, 1), [...hexToRgb(PALETTES.berry.base), 255]);
  assert.deepEqual(px(out, 0, 0), [...INK, 255]);
});

test("colorize: pattern cells use the accent ramp, highlights stay light", () => {
  const dots = { tile: ["1"] }; // every cell on
  const out = colorizePart(part({ light: [[1, 1]], shade: [[2, 1]] }), PALETTES.mint, dots);
  assert.deepEqual(px(out, 1, 1), [...hexToRgb(PALETTES.mint.light), 255]);
  assert.deepEqual(px(out, 2, 1), [...hexToRgb(PALETTES.mint.accentShade), 255]);
  assert.deepEqual(px(out, 3, 1), [...hexToRgb(PALETTES.mint.accent), 255]);
});

test("colorize is deterministic and leaves transparent pixels transparent", () => {
  const a = colorizePart(part({ light: [[1, 1]] }), PALETTES.sky, PATTERNS.gingham);
  const b = colorizePart(part({ light: [[1, 1]] }), PALETTES.sky, PATTERNS.gingham);
  assert.deepEqual(Buffer.from(a.data), Buffer.from(b.data));
  assert.equal(a.data.every((value, i) => i % 4 !== 3 || value === 0 || value === 255), true);
  const empty = colorizePart({ outline: makeCanvas(2, 2) }, PALETTES.sky, PATTERNS.plain);
  assert.equal(empty.data.every((value) => value === 0), true);
});
