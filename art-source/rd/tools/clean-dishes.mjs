// Redraw the outlines of the batch 1 dishes into copies. The originals stay as they are.
//   node --experimental-strip-types art-source/rd/tools/clean-dishes.mjs
// Reads public/art/dishes/*.png. Writes public/art/dishes/clean/*.png and
// src/components/art/dish-templates-clean.ts.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";
import { palette } from "../../../src/components/art/pixel-grid.ts";
import { readPng, toGrid } from "./png-to-grid.mjs";

const root = new URL("../../../", import.meta.url);
const size = 32;
const load = (name) =>
  toGrid(readPng(readFileSync(new URL(`public/art/dishes/${name}.png`, root)))).map((row) => [...row]);

function toPng(grid) {
  const chunk = (type, body) => {
    const name = Buffer.concat([Buffer.from(type, "latin1"), body]);
    const out = Buffer.alloc(name.length + 8);
    out.writeUInt32BE(body.length, 0);
    name.copy(out, 4);
    out.writeUInt32BE(crc32(name), name.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6], 8);
  const rows = grid.map((row) =>
    Buffer.from([
      0,
      ...row.flatMap((key) =>
        key === "." ? [0, 0, 0, 0] : [...Buffer.from(palette[key].slice(1), "hex"), 255],
      ),
    ]),
  );
  return Buffer.concat([
    Buffer.from("\x89PNG\r\n\x1a\n", "latin1"),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(rows), { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const near = [[0, 1], [0, -1], [1, 0], [-1, 0]];

/** Ink every edge pixel, so gaps and stray colors in the outline close up. */
function ink(grid, from = 0) {
  return grid.map((row, y) =>
    row.map((key, x) => {
      const edge = near.some(([dx, dy]) => (grid[y + dy]?.[x + dx] ?? ".") === ".");
      return y >= from && key !== "." && edge ? "k" : key;
    }),
  );
}

/** The last row of the front lip in a column. It curves with the bowl's opening. */
const lipRow = (x, top) => Math.round(top - 6 + 7 * Math.sqrt(1 - ((x - 15.5) / 13.5) ** 2));

/** One even bowl, 12 rows tall, in place of each hand-wobbled one, with a curved lip. */
function bowl(grid, top, shade = "C") {
  const left = [2, 2, 3, 3, 4, 4, 5, 6, 7, 8, 9];
  left.forEach((start, at) => {
    const end = size - 1 - start;
    const next = left[at + 1] ?? 11;
    grid[top + at] = Array.from({ length: size }, (_, x) => {
      const side = Math.min(x, size - 1 - x);
      if (side < start) return ".";
      if (side === start || side < next) return "k";
      if (at > 2 && at < 6 && x === start + 3) return "w";
      return x >= end - 5 - (at >> 1) || at > 8 ? shade : "c";
    });
  });
  for (let x = 2; x < size - 2; x += 1) {
    const lip = lipRow(x, top);
    const light = x < 23 ? "w" : "c";
    // Fill the lip under the food, then the side of the bowl up to it.
    if ("wcCyYt".includes(grid[lip - 1][x])) grid[lip - 1][x] = light;
    if (grid[lip][x] !== "k") grid[lip][x] = light;
    for (let y = lip + 1; y < top + 3; y += 1) {
      if (grid[y][x] === "k" || grid[y][x] === ".") continue;
      if (y === lip + 1 || (y < top && x > 23)) grid[y][x] = shade;
      else if (y < top) grid[y][x] = "c";
    }
  }
  grid[top + 11] = Array.from({ length: size }, (_, x) => (x > 10 && x < 21 ? "k" : "."));
  return grid;
}

const inside = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

function drawPlate() {
  const grid = Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_, x) => {
      if (!inside(x, y, 15.5, 16.5, 16, 10)) return ".";
      // A shaded well with a light upper rim.
      const well = inside(x, y, 15.5, 16, 12.2, 6.8);
      const ring = well && !inside(x, y, 15.5, 16, 11.2, 5.9);
      if (ring) return y > 16 ? "w" : "C";
      if (!well && y + x / 4 > 25.5) return "C";
      if (!well && !inside(x, y, 16.2, 17.3, 15, 9)) return "w";
      return "c";
    }),
  );
  return ink(grid);
}

/** The egg and toast, found as whatever the plate's own colors don't reach. */
function breakfastFood(grid) {
  const reached = new Set();
  const queue = [[4, 16]];
  while (queue.length) {
    const [x, y] = queue.pop();
    const at = y * size + x;
    if (reached.has(at) || !"cwCy".includes(grid[y]?.[x] ?? "k")) continue;
    reached.add(at);
    for (const [dx, dy] of near) queue.push([x + dx, y + dy]);
  }
  return grid.map((row, y) =>
    row.map((key, x) =>
      y > 9 && y < 22 && x > 3 && x < 28 && !reached.has(y * size + x) ? key : ".",
    ),
  );
}

const plate = drawPlate();
const food = breakfastFood(load("breakfast"));
const clean = {
  breakfast: plate.map((row, y) => row.map((key, x) => (food[y][x] === "." ? key : food[y][x]))),
  pasta: bowl(ink(load("pasta")), 19),
  "rice-bowl": bowl(ink(load("rice-bowl")), 18),
  salad: bowl(ink(load("salad")), 18, "t"),
  sandwich: ink(load("sandwich")),
  // Above row 9 is steam, which has no outline.
  soup: bowl(ink(load("soup"), 9), 19),
};

mkdirSync(new URL("public/art/dishes/clean/", root), { recursive: true });
for (const [name, grid] of Object.entries(clean)) {
  writeFileSync(new URL(`public/art/dishes/clean/${name}.png`, root), toPng(grid));
}

/** Turn food colors into slots 1 to 3 in some rows, and the bowl into 4 and 5. */
function slots(name, [from, to], keys, top) {
  return clean[name].map((row, y) =>
    row
      .map((key, x) => {
        if (y > lipRow(x, top)) return { c: "4", C: "5", t: "5" }[key] ?? key;
        return y >= from && y <= to ? (keys[key] ?? key) : key;
      })
      .join(""),
  );
}
const soup = slots("soup", [11, 18], { y: "1", o: "2", r: "3" }, 19).map((row, y) =>
  y >= 11 && y <= 18 ? row.replace(/(?<=[123])c(?=[123])/g, "1") : row,
);
const templates = {
  pasta: slots("pasta", [8, 17], { r: "1", o: "1", O: "2", R: "3" }, 19),
  plate: plate.map((row) => row.join("")),
  "rice-bowl": slots("rice-bowl", [5, 16], { y: "2", C: "3" }, 18),
  salad: slots("salad", [3, 14], { o: "1", r: "2", O: "2", R: "3" }, 18),
  soup,
};
const body = Object.entries(templates)
  .map(([name, rows]) => {
    const key = name.includes("-") ? `"${name}"` : name;
    return `  ${key}: [\n${rows.map((row) => `    "${row}",\n`).join("")}  ],\n`;
  })
  .join("");
writeFileSync(
  new URL("src/components/art/dish-templates-clean.ts", root),
  `import type { Sprite } from "./pixel-grid.ts";

// Written by art-source/rd/tools/clean-dishes.mjs. These are dish-templates.ts with
// redrawn outlines, bowls and plate. The slots are the same.
export const dishTemplates = {
${body}} as const satisfies Record<string, Sprite>;
`,
);
