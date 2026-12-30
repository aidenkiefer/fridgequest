// Builds the template layers, the finished outfits and the review sheets.
//   node art-source/chef-template/build.mjs
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { blit, fill, makeCanvas, scaleNearest } from "../cosmetics/tools/lib/canvas.mjs";
import { chefLooks, renderChef } from "../cosmetics/tools/lib/chef.mjs";
import { drawText } from "../cosmetics/tools/lib/font.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";
import { DESIGNS } from "../rd/tools/cosmetic-designs.mjs";
import { ANCHORS, H, INK, LAYERS, W, baseChef, chefLayers, compose } from "./template.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const design = (name) => {
  const found = DESIGNS.find((item) => item.name === name);
  if (!found) throw new Error(`No design named ${name}`);
  return found;
};
export const OUTFITS = [
  { slug: "midnight-snack", name: "Midnight Snack", hat: design("Midnight Snack Mushroom Cap"), apron: design("Midnight Snack Overalls") },
  { slug: "koi-pond", name: "Koi Pond", hat: design("Koi Pond Stockpot Helmet"), apron: design("Koi Pond Market Pocket Apron") },
  { slug: "heart-patch", name: "Heart Patch", hat: design("Gingham Knotted Kerchief"), apron: design("Heart Patch Stitch Pocket Apron") },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = join(here, "out");
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const save = (file, image) => writeFileSync(join(out, file), encodePng(image));
  const chef = baseChef("woman", "waves");
  const base = chefLayers(chef);
  for (const [name, layer] of Object.entries(base)) if (layer) save(`base-${name}.png`, layer);
  for (const { slug, hat, apron } of OUTFITS) {
    const layers = chefLayers(chef, { hat, apron });
    save(`${slug}-hat.png`, layers.hatFront);
    save(`${slug}-apron.png`, layers.apron);
    save(`${slug}-worn.png`, compose(layers));
  }
  save("base-worn.png", compose(base));

  // Every hairstyle, bareheaded and in each outfit.
  const heads = Object.entries(chefLooks()).flatMap(([presentation, look]) => Object.keys(look.hairstyle).map((hair) => [presentation, hair]));
  const sheet = makeCanvas(heads.length * 84 + 4, 4 * 98 + 4);
  fill(sheet, hexToRgb("#fff8e4"));
  heads.forEach(([presentation, hair], i) => {
    const wearer = baseChef(presentation, hair);
    [{}, ...OUTFITS].forEach((outfit, j) => blit(sheet, compose(chefLayers(wearer, outfit)), 4 + i * 84, 4 + j * 98));
    drawText(sheet, hair, 6 + i * 84, 4 + 4 * 98 - 8, hexToRgb(INK), 1);
  });
  save("sheet-hairstyles.png", scaleNearest(sheet, 2));

  const compare = makeCanvas(4 * 250, 2 * 275);
  fill(compare, hexToRgb("#fff8e4"));
  blit(compare, scaleNearest(renderChef(chef, {}), 6), 5, 5);
  [{}, ...OUTFITS].forEach((outfit, i) => blit(compare, scaleNearest(compose(chefLayers(chef, outfit)), 3), 5 + i * 250, 280));
  save("sheet-outfits.png", compare);
  writeFileSync(join(here, "template.json"), `${JSON.stringify({ canvas: [W, H], layers: LAYERS, anchors: ANCHORS, outfits: OUTFITS.map(({ slug, name, hat, apron }) => ({ slug, name, hat: hat.slug, apron: apron.slug })) }, null, 2)}\n`);
  console.log(`${OUTFITS.length} outfits, ${heads.length} hairstyles`);
}
