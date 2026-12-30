// Draws the small 16x16 interface icons straight into public/art.
//   node art-source/icons/build.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { makeCanvas } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";

// The colors already used by the tab icons.
const colors = {
  k: "#482835", r: "#ff695b", R: "#bd3648", c: "#fffdf2", C: "#e4c590", f: "#fff1bf", h: "#ffc0a8",
  w: "#9a6a50", W: "#7d4a37", y: "#ffd44f", Y: "#e99a2c", g: "#7dbe62", G: "#43804a", s: "#ffc0a8", S: "#e49a78",
};

const icons = {
  // A market stall: striped awning, goods on the counter.
  "nav/shop": `
................
..kkkkkkkkkkkk..
.krccrrccrrccrk.
.krccrrccrrccrk.
krrccrrccrrccrrk
krrccrrccrrccrrk
kRRCCRRCCRRCCRRk
.kkkkkkkkkkkkkk.
..kffffffffffk..
..kfrrfggfyyfk..
..kfrRfgGfyYfk..
.kkkkkkkkkkkkkk.
.kwwwWwwwwWwwwk.
.kWWWWWWWWWWWWk.
.kkkkkkkkkkkkkk.
................`,
  "icons/inbox": `
................
................
.kkkkkkkkkkkkkk.
kkcccccccccccckk
kckcccccccccckCk
kcckcccccccckcCk
kccckkkcckkkccCk
kcccckrrrrkcccCk
kccckrrrrrrkccCk
kccckrrrrrRkccCk
kcccckrrrRkcccCk
kccccckrRkccccCk
kCCCCCCkkCCCCCCk
.kkkkkkkkkkkkkk.
................
................`,
  "icons/pencil": `
...........kkk..
..........krrRk.
.........kcrrrRk
........kyCcrrRk
.......kyyyCcRk.
......kyyyyYCk..
.....kyyyyYYk...
....kyyyyYYk....
...kyyyyYYk.....
..kyyyyYYk......
..kfyyYYk.......
.kfffYYk........
.kfffkk.........
kkffk...........
kkkk............
................`,
  "icons/heart": `
................
..kkkk....kkkk..
.krrrrk..krrrrk.
krhhrrrkkrrrrrRk
krhrrrrrrrrrrrRk
krrrrrrrrrrrrrRk
krrrrrrrrrrrrRRk
.krrrrrrrrrrrRk.
..krrrrrrrrrRk..
...krrrrrrrRk...
....krrrrrRk....
.....krrrRk.....
......krRk......
.......kk.......
................
................`,
  "icons/friends": `
................
...kkkkkkkkkk...
..kWWWWWkyyyyk..
.kWWWWWWWkyyyyk.
.kWssssWWkysssk.
.ksssssssksssSk.
.kskssksSkskssk.
.ksssssSSkssSSk.
..ksssSSkssSSk..
...kkkkkkkkkk...
..krrrrrkgggGk..
.krrrrrrrkgggGk.
.krrrrrrRkgggGk.
.krrrrrRRkggGGk.
.kkkkkkkkkkkkkk.
................`,
  // A paper bag with greens, a tomato and a baguette.
  "icons/grocery": `
................
...kk.....kkk...
..kggk...kSSSk..
.kgGgkkkkSfSSk..
.kggGkrrkSSfSk..
.kgGkrhrrkSSSk..
.kkkkkkkkkkkkkk.
.kffffffffffffk.
.kkkkkkkkkkkkkk.
..kfCCCCCCCCSk..
..kfCCCrrCCCSk..
..kfCCrrrrCCSk..
..kfCCCrrCCCSk..
..kfCCCCCCCCSk..
..kkkkkkkkkkkk..
................`,
  // A recipe card with a plus.
  "icons/new-recipe": `
................
.kkkkkkkkkk.....
.kcccccccck.....
.kcrrrrrrck.....
.kcccccccck.....
.kcwwwwwwck.....
.kcccccccck.....
.kcwwwwcckkkkk..
.kcccccckgggGk..
.kcwwwckggcgGGk.
.kccccckgcccgGk.
.kCCCCCkggcgGGk.
.kkkkkkkkgggGk..
.........kkkkk..
................
................`,
};

const root = new URL("../../public/art/", import.meta.url);
mkdirSync(new URL("icons/", root), { recursive: true });
for (const [name, grid] of Object.entries(icons)) {
  const rows = grid.trim().split("\n");
  if (rows.length !== 16 || rows.some((row) => row.length !== 16)) throw new Error(`${name} is not 16x16`);
  const canvas = makeCanvas(16, 16);
  rows.forEach((row, y) => [...row].forEach((key, x) => {
    if (key !== ".") canvas.data.set([...hexToRgb(colors[key]), 255], (y * 16 + x) * 4);
  }));
  writeFileSync(fileURLToPath(new URL(`${name}.png`, root)), encodePng(canvas));
}
