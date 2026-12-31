// Builds the interface art kit: public/art/ui-kit and the review sheet beside this file.
//   node art-source/ui-kit/build.mjs           write everything
//   node art-source/ui-kit/build.mjs --check   compare the files on disk with a fresh build
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { decodePng, encodePng } from "../cosmetics/tools/lib/png.mjs";
import { alphaAt, getPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { kit } from "./kit.mjs";
import { rarity } from "./palette.mjs";

const root = new URL("../../public/art/ui-kit/", import.meta.url);
const check = process.argv.includes("--check");
const wrong = [];
for (const [name, { image }] of Object.entries(kit())) {
  const file = fileURLToPath(new URL(`${name}.png`, root));
  if (check) {
    const saved = existsSync(file) ? decodePng(readFileSync(file)) : null;
    if (!saved || saved.width !== image.width || Buffer.compare(Buffer.from(saved.data), Buffer.from(image.data))) wrong.push(name);
    continue;
  }
  mkdirSync(new URL(".", new URL(`${name}.png`, root)), { recursive: true });
  writeFileSync(file, encodePng(image));
}

// ---- Checks on the art itself ----------------------------------------------
const sizes = { actions: [16, 16], badges: [12, 12], "chef-tabs": [16, 16], chrome: [24, 24], empty: [64, 64], "item-splash": [128, 96] };
const light = (rgb) => [...rgb].slice(0, 3).map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [low, high] = [light(a), light(b)].sort((x, y) => x - y); return (high + 0.05) / (low + 0.05); };
for (const [name, { image, frames = 1 }] of Object.entries(kit())) {
  const folder = name.split("/")[0];
  const expected = sizes[folder];
  if (expected && (image.width !== expected[0] * frames || image.height !== expected[1])) wrong.push(`${name} size`);
  for (let at = 3; at < image.data.length; at += 4) if (image.data[at] !== 0 && image.data[at] !== 255) { wrong.push(`${name} has soft edges`); break; }
  if (folder !== "item-splash") continue;
  const { base } = rarity[name.split("-").pop()];
  const seen = new Set();
  for (let y = 0; y < 96; y += 1) for (let x = 0; x < 128; x += 1) {
    if (alphaAt(image, x, y) !== 255) wrong.push(`${name} is see-through at ${x},${y}`);
    seen.add([...getPixel(image, x, y)].slice(0, 3).join());
  }
  if (!seen.has(hexToRgb(base).join())) wrong.push(`${name} lost its base color`);
  // The plum line around every wearable has to stand out from every tone behind it.
  const worst = Math.min(...[...seen].map((rgb) => contrast(rgb.split(",").map(Number), hexToRgb("#442336"))));
  if (worst < 7) wrong.push(`${name} is only ${worst.toFixed(1)}:1 against the item outline`);
  if (check) console.log(`${name}: ${worst.toFixed(1)}:1 against the item outline`);
}
if (wrong.length) {
  console.error(`Problems: ${wrong.join(", ")}`);
  process.exit(1);
}
console.log(check ? "The kit matches its source." : "Kit written.");
