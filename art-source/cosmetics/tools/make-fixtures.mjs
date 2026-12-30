// LOCAL TEST FIXTURES, NOT APPROVED ART.
// Draws the two sample silhouettes (a bib apron and a puff cap) as plain shapes,
// then splits each into the layer PNGs the build reads. Run with --check to confirm
// the committed PNGs still match, or without flags to rewrite them.
//   node art-source/cosmetics/tools/make-fixtures.mjs [--check]
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { HEIGHT, WIDTH } from "./lib/config.mjs";
import { makeCanvas, setPixel } from "./lib/canvas.mjs";
import { decodePng, encodePng } from "./lib/png.mjs";

const here = dirname(fileURLToPath(import.meta.url));
export const fixturesDir = join(here, "..", "fixtures");

const INK = [0x44, 0x23, 0x36]; // the chef's own outline color, #442336
const WHITE = [255, 255, 255];

// A silhouette is rows of [y, x0, x1): pixels x0..x1-1 on row y.
const rows = (...spans) => new Set(spans.flatMap(([y0, y1, x0, x1]) =>
  Array.from({ length: y1 - y0 }, (_, i) => y0 + i).flatMap((y) =>
    Array.from({ length: x1 - x0 }, (_, i) => `${x0 + i},${y}`))));

function split(shape, details = []) {
  const has = (x, y) => shape.has(`${x},${y}`);
  const layer = () => makeCanvas(WIDTH, HEIGHT);
  const out = { outline: layer(), cloth: layer(), light: layer(), shade: layer(), details: layer() };
  for (const key of shape) {
    const [x, y] = key.split(",").map(Number);
    const edge = (dx, dy) => !has(x + dx, y + dy);
    if (edge(-1, 0) || edge(1, 0) || edge(0, -1) || edge(0, 1)) {
      setPixel(out.outline, x, y, INK);
      continue;
    }
    setPixel(out.cloth, x, y, WHITE);
    // Upper-left light: a pixel beside the left or top outline catches light,
    // beside the right or bottom outline it falls into shade.
    if (edge(-1, 0) || edge(0, -1)) setPixel(out.light, x, y, WHITE);
    else if (edge(1, 0) || edge(0, 1)) setPixel(out.shade, x, y, WHITE);
  }
  for (const [x, y, color] of details) setPixel(out.details, x, y, color);
  return out;
}

const apronShape = rows(
  [30, 35, 16, 24], // bib
  [35, 36, 14, 26],
  [36, 39, 12, 28], // skirt
  [39, 40, 13, 27], // hem row, same width as the leg tops
);
const apronDetails = [
  ...[17, 18, 19, 20, 21, 22].map((x) => [x, 37, [0xe4, 0xd3, 0xb0]]), // pocket seam
  ...[16, 23].map((x) => [x, 35, [0xf3, 0xe2, 0xb8]]), // little ties at the waist
];

const hatFrontShape = rows(
  [4, 5, 14, 26],
  [5, 7, 10, 30],
  [7, 11, 9, 31],
  [11, 14, 8, 32], // band, lower edge at y=14
);
const hatRearShape = rows(
  [7, 8, 8, 32],
  [8, 9, 7, 33],
  [9, 13, 6, 34], // back puff, wider than the front, sits behind the hair
);
const hatDetails = [
  [19, 5, [0xff, 0xd4, 0x4f]],
  [20, 5, [0xff, 0xd4, 0x4f]],
  ...Array.from({ length: 22 }, (_, i) => [9 + i, 12, [0xe4, 0xd3, 0xb0]]),
];

export function buildFixtures() {
  const files = new Map();
  const add = (base, part, layers) => {
    for (const [role, canvas] of Object.entries(layers)) {
      if (role === "details" && !canvas.data.some((value, i) => i % 4 === 3 && value)) continue;
      files.set(`LOCAL-TEST-FIXTURE-${base}/${part}-${role}.png`, canvas);
    }
  };
  add("apron-bib", "front", split(apronShape, apronDetails));
  add("hat-puff", "front", split(hatFrontShape, hatDetails));
  add("hat-puff", "rear", split(hatRearShape));
  return files;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  let stale = 0;
  for (const [name, canvas] of buildFixtures()) {
    const file = join(fixturesDir, name);
    if (check) {
      const same = existsSync(file) && Buffer.compare(Buffer.from(decodePng(readFileSync(file)).data), Buffer.from(canvas.data)) === 0;
      if (!same) {
        console.error(`stale fixture: ${name}`);
        stale += 1;
      }
    } else {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, encodePng(canvas));
    }
  }
  if (stale) process.exit(1);
  console.log(check ? "fixtures up to date" : "fixtures written");
}
