// Draws the themed loot box costumes as review sheets: every outfit worn, and every
// hat on all hairstyles.
//   node art-source/chef-template/build-costumes.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { blit, fill, makeCanvas, scaleNearest } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";
import { THEMED_BOXES } from "./costumes.mjs";
import { HAIRS, HAIRSTYLES, SKINS, drawChef } from "./heads.mjs";

const out = new URL("out/costumes/", import.meta.url);
mkdirSync(out, { recursive: true });
const hairs = Object.keys(HAIRSTYLES);
const skins = Object.keys(SKINS);
const hairColors = Object.keys(HAIRS);
const chef = (i, hairstyle) => ({ skin: skins[(i * 3 + 3) % skins.length], hair: hairColors[i % hairColors.length], eye: "cocoa", expression: "smile", hairstyle });

function sheet(name, chefs, columns, scale) {
  const c = makeCanvas(columns * 88, Math.ceil(chefs.length / columns) * 100);
  fill(c, hexToRgb("#fff8e4"));
  chefs.forEach((image, i) => blit(c, image, (i % columns) * 88 + 4, Math.floor(i / columns) * 100 + 3));
  writeFileSync(new URL(name, out), encodePng(scaleNearest(c, scale)));
}

for (const [box, pieces] of Object.entries(THEMED_BOXES)) {
  const name = box.toLowerCase().replaceAll(" ", "-");
  const hats = pieces.filter(({ slot }) => slot === "hat");
  // Each hat goes with the outfit listed after it.
  const outfits = hats.map((hat) => ({ hat, apron: pieces.slice(pieces.indexOf(hat)).find(({ slot }) => slot === "apron") }));
  sheet(`${name}.png`, outfits.map((outfit, i) => drawChef(chef(i, hairs[(i * 5 + 15) % hairs.length]), outfit)), 4, 4);
  sheet(`${name}-hairstyles.png`, hats.flatMap((hat, i) => hairs.map((hairstyle) => drawChef(chef(i, hairstyle), { hat }))), hairs.length, 1);
  console.log(`${box}: ${pieces.length} pieces`);
}
