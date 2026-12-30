// Exports the gear collection, its catalog, and review sheets for gear and heads.
//   node art-source/chef-template/build-gear.mjs
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { blit, fill, makeCanvas, scaleNearest } from "../cosmetics/tools/lib/canvas.mjs";
import { drawText } from "../cosmetics/tools/lib/font.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";
import { GEAR_DESIGNS, GEAR_SETS } from "./gear.mjs";
import { EXPRESSIONS, HAIRSTYLES, drawChef } from "./heads.mjs";
import { INK, drawApron, drawHat } from "./template.mjs";

const out = join(dirname(fileURLToPath(import.meta.url)), "out/gear");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const save = (name, image) => writeFileSync(join(out, name), encodePng(image));
for (const design of GEAR_DESIGNS) save(`${design.slug}.png`, design.slot === "hat" ? drawHat(design) : drawApron(design));
writeFileSync(join(out, "catalog.json"), `${JSON.stringify({ status: "approved", canvas: [80, 88], items: GEAR_DESIGNS.map((design) => ({ ...design, file: `${design.slug}.png` })) }, null, 2)}\n`);

const face = { skin: "latte", hair: "cocoa", eye: "cocoa", expression: "smile", hairstyle: "short" };
function grid(name, rows) {
  const sheet = makeCanvas(rows[0].length * 82 + 2, rows.length * 104 + 2);
  fill(sheet, hexToRgb("#fff8e4"));
  rows.forEach((row, j) => row.forEach(([label, look, outfit], i) => {
    blit(sheet, drawChef({ ...face, ...look }, outfit), 2 + i * 82, 2 + j * 104);
    drawText(sheet, label.slice(0, 20), 3 + i * 82, 92 + j * 104, hexToRgb(INK), 1);
  }));
  save(name, scaleNearest(sheet, 2));
}
const hairs = Object.keys(HAIRSTYLES);
const oneHatPerShape = [...new Map(GEAR_DESIGNS.filter((d) => d.slot === "hat").map((d) => [d.shape, d])).values()];
grid("sheet-hats-on-hair.png", oneHatPerShape.map((hat) => hairs.map((hairstyle) => [hairstyle, { hairstyle }, { hat }])));
grid("sheet-sets.png", [GEAR_SETS.slice(0, 7), GEAR_SETS.slice(7)].map((row) => row.map((set) => [set.name, {}, set])));
grid("sheet-heads.png", [hairs.map((hairstyle) => [hairstyle, { hairstyle }, {}]), Object.keys(EXPRESSIONS).map((expression) => [expression, { expression }, {}])]);
console.log(`${GEAR_DESIGNS.length} designs, ${GEAR_SETS.length} sets, ${hairs.length} hairstyles, ${Object.keys(EXPRESSIONS).length} expressions`);
