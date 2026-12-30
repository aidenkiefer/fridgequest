// Writes the everyday shapes, their catalog, and two review sheets.
//   node art-source/chef-template/build-shapes.mjs
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { blit, fill, makeCanvas, scaleNearest } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";
import { HAIRSTYLES, drawChef } from "./heads.mjs";
import { SHAPE_DESIGNS } from "./shapes.mjs";
import { drawApron, drawHat } from "./template.mjs";

const out = new URL("out/shapes/", import.meta.url);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const save = (name, image) => writeFileSync(new URL(name, out), encodePng(image));
for (const design of SHAPE_DESIGNS) save(`${design.slug}.png`, design.slot === "hat" ? drawHat(design) : drawApron(design));
writeFileSync(new URL("catalog.json", out), `${JSON.stringify({ canvas: [80, 88], items: SHAPE_DESIGNS.map((design) => ({ ...design, file: `${design.slug}.png` })) }, null, 2)}\n`);

const face = { skin: "latte", hair: "cocoa", eye: "cocoa", expression: "smile", hairstyle: "short" };
function grid(name, rows) {
  const sheet = makeCanvas(Math.max(...rows.map((row) => row.length)) * 82 + 2, rows.length * 98 + 2);
  fill(sheet, hexToRgb("#fff8e4"));
  rows.forEach((row, j) => row.forEach(([look, outfit], i) => blit(sheet, drawChef({ ...face, ...look }, outfit), 2 + i * 82, 2 + j * 98)));
  save(name, scaleNearest(sheet, 2));
}
const shapes = [...Map.groupBy(SHAPE_DESIGNS, (design) => design.shape).values()];
grid("sheet-shapes.png", shapes.map((designs) => designs.map((design) => [{}, { [design.slot]: design }])));
grid("sheet-hats-on-hair.png", shapes.filter(([design]) => design.slot === "hat").map(([hat]) => Object.keys(HAIRSTYLES).map((hairstyle) => [{ hairstyle }, { hat }])));
console.log(`${SHAPE_DESIGNS.length} designs in ${shapes.length} shapes`);
