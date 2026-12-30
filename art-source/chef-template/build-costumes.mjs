// Draws each costume set as one review sheet, every outfit worn. The chefs take turns
// with the hairstyles that most often poke out of a hat.
//   node art-source/chef-template/build-costumes.mjs [set name…]
import { mkdirSync, writeFileSync } from "node:fs";
import { blit, fill, makeCanvas, scaleNearest } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";
import { drawChef } from "./heads.mjs";
import { COSTUME_SETS } from "./sets/index.mjs";

const out = new URL("out/costumes/", import.meta.url);
mkdirSync(out, { recursive: true });
const hairstyles = ["short", "braids", "ponytail", "bob", "shag", "curls", "locs"];
const skins = ["latte", "caramel", "almond", "chocolate", "egg"];

for (const [set, pieces] of Object.entries(COSTUME_SETS)) {
  const name = set.toLowerCase().replaceAll(" ", "-");
  if (process.argv.length > 2 && !process.argv.includes(name)) continue;
  // Each hat goes with the clothes listed after it. Clothes on their own come last.
  const worn = new Set();
  const outfits = pieces.filter(({ slot }) => slot === "hat").map((hat) => {
    const apron = pieces.slice(pieces.indexOf(hat)).find((piece) => piece.slot === "apron" && piece.rarity === hat.rarity);
    worn.add(apron);
    return { hat, apron };
  });
  for (const apron of pieces) if (apron.slot === "apron" && !worn.has(apron)) outfits.push({ apron });
  const columns = 4;
  const c = makeCanvas(columns * 88, Math.ceil(outfits.length / columns) * 98);
  fill(c, hexToRgb("#fff8e4"));
  outfits.forEach((outfit, i) => blit(c, drawChef({
    skin: skins[i % skins.length], hair: "cocoa", eye: "cocoa", expression: "smile", hairstyle: hairstyles[i % hairstyles.length],
  }, outfit), (i % columns) * 88 + 4, Math.floor(i / columns) * 98 + 2));
  writeFileSync(new URL(`${name}.png`, out), encodePng(scaleNearest(c, 3)));
  console.log(`${set}: ${pieces.length} pieces`);
}
