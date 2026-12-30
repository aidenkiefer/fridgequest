// Turn a native-size RGBA PNG into a sprite grid of palette keys, ready to recolor.
//   node --experimental-strip-types art-source/rd/tools/png-to-grid.mjs <file.png> [from=to ...]
// Each pixel takes the nearest palette color. Pairs then swap keys, which is how a
// fill becomes a slot: "o=2" makes every orange pixel slot 2 (1 light, 2 main,
// 3 shade, 4 cap, 5 cap shade). See src/components/art/sprite-tint.ts.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";
import { palette } from "../../../src/components/art/pixel-grid.ts";

export function readPng(bytes) {
  if (bytes.toString("latin1", 1, 4) !== "PNG") throw new Error("Not a PNG");
  let width, height;
  const data = [];
  for (let at = 8; at < bytes.length; ) {
    const length = bytes.readUInt32BE(at);
    const type = bytes.toString("latin1", at + 4, at + 8);
    const body = bytes.subarray(at + 8, at + 8 + length);
    if (type === "IHDR") {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      const [depth, color, , , interlace] = body.subarray(8);
      if (depth !== 8 || color !== 6 || interlace) {
        throw new Error("Expected an 8-bit RGBA PNG without interlacing");
      }
    } else if (type === "IDAT") data.push(body);
    at += length + 12;
  }
  const raw = inflateSync(Buffer.concat(data));
  const stride = width * 4;
  const pixels = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x += 1) {
      const left = x >= 4 ? pixels[y * stride + x - 4] : 0;
      const up = y ? pixels[(y - 1) * stride + x] : 0;
      const corner = x >= 4 && y ? pixels[(y - 1) * stride + x - 4] : 0;
      const guess = left + up - corner;
      const [a, b, c] = [left, up, corner].map((value) => Math.abs(guess - value));
      const paeth = a <= b && a <= c ? left : b <= c ? up : corner;
      const add = [0, left, up, (left + up) >> 1, paeth][filter];
      pixels[y * stride + x] = raw[y * (stride + 1) + 1 + x] + add;
    }
  }
  return { width, height, pixels };
}

const colors = Object.entries(palette).map(([key, hex]) => [
  key,
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)),
]);

function nearest(red, green, blue) {
  let best = ["", Infinity];
  for (const [key, [r, g, b]] of colors) {
    // Weighted toward green, roughly how eyes judge a color difference.
    const gap = 2 * (r - red) ** 2 + 4 * (g - green) ** 2 + 3 * (b - blue) ** 2;
    if (gap < best[1]) best = [key, gap];
  }
  return best[0];
}

export function toGrid({ width, height, pixels }, swaps = {}) {
  return Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => {
      const [red, green, blue, alpha] = pixels.subarray((y * width + x) * 4);
      if (alpha < 128) return ".";
      const key = nearest(red, green, blue);
      return swaps[key] ?? key;
    }).join(""),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, ...pairs] = process.argv.slice(2);
  if (!file) throw new Error("Usage: png-to-grid.mjs <file.png> [from=to ...]");
  const swaps = Object.fromEntries(pairs.map((pair) => pair.split("=")));
  const grid = toGrid(readPng(readFileSync(file)), swaps);
  console.log(`[\n${grid.map((row) => `  "${row}",`).join("\n")}\n]`);
}
