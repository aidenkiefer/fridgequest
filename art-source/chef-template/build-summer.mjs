// Writes the summer set, its catalog, and a review sheet on several hairstyles.
//   node art-source/chef-template/build-summer.mjs
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { blit, fill, makeCanvas, scaleNearest } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";
import { HAIRSTYLES, drawChef } from "./heads.mjs";
import { SUMMER_DESIGNS } from "./summer.mjs";
import { drawApron, drawHat } from "./template.mjs";

const out = new URL("out/summer/", import.meta.url);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const save = (name, image) => writeFileSync(new URL(name, out), encodePng(image));
for (const design of SUMMER_DESIGNS) save(`${design.slug}.png`, design.slot === "hat" ? drawHat(design) : drawApron(design));
writeFileSync(new URL("catalog.json", out), `${JSON.stringify({ canvas: [80, 88], items: SUMMER_DESIGNS.map((design) => ({ ...design, file: `${design.slug}.png` })) }, null, 2)}\n`);

const hairs = Object.keys(HAIRSTYLES);
const hat = SUMMER_DESIGNS.find((design) => design.slot === "hat");
const aprons = SUMMER_DESIGNS.filter((design) => design.slot === "apron");
const rows = [aprons.map((apron) => ["short", { apron }]), hairs.slice(0, 9).map((style) => [style, { hat }]), hairs.slice(9).map((style) => [style, { hat }])];
const sheet = makeCanvas(9 * 82 + 2, rows.length * 98 + 2);
fill(sheet, hexToRgb("#fff8e4"));
rows.forEach((row, j) => row.forEach(([hairstyle, outfit], i) => blit(sheet, drawChef({ skin: "latte", hair: "cocoa", eye: "cocoa", expression: "smile", hairstyle }, outfit), 2 + i * 82, 2 + j * 98)));
save("sheet-summer.png", scaleNearest(sheet, 2));
console.log(`${SUMMER_DESIGNS.length} designs`);
