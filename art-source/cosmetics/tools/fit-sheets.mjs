// Contact sheets of the cosmetics that ship in the app (src/lib/quests/wearables.ts).
//   node art-source/cosmetics/tools/fit-sheets.mjs
// Every chef here is drawn by the app's own ChefAvatar from the saved cosmetic ids.
import { writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { designs } from "../../../src/lib/quests/wearable-designs.ts";
import { wearables } from "../../../src/lib/quests/wearables.ts";
import { blit, fill, makeCanvas, resizeNearest, scaleNearest } from "./lib/canvas.mjs";
import { baseChef, renderFull } from "./lib/chef.mjs";
import { drawText } from "./lib/font.mjs";
import { encodePng } from "./lib/png.mjs";
import { DARK, LIGHT, combos, smallest } from "./lib/sheet.mjs";

const out = resolve(dirname(fileURLToPath(import.meta.url)), "../fitted");
const FRIEND = combos().map((c) => [c.presentation, c.hairstyle]).find(([, style]) => style === "bob") ?? Object.values(combos()[0]);
const INK = [0x44, 0x23, 0x36];
const names = {
  "stitch-pocket-apron": "apron",
  "market-pocket-apron": "apron",
  "apple-hat": "hat",
  "little-lemon-beret": "hat",
};
const idsOf = (template) => Object.keys(wearables).filter((id) => id.startsWith(`${template}-`));

function grid(title, cells, cols, scale) {
  const cw = 40 * scale + 8;
  const ch = 44 * scale + 16;
  const sheet = makeCanvas(cols * cw + 8, Math.ceil(cells.length / cols) * ch + 20);
  fill(sheet, LIGHT);
  drawText(sheet, title, 8, 6, INK, 1);
  cells.forEach(({ label, chef }, i) => {
    const x = 8 + (i % cols) * cw;
    const y = 18 + Math.floor(i / cols) * ch;
    blit(sheet, scaleNearest(renderFull(chef), scale), x, y);
    drawText(sheet, label, x, y + 44 * scale + 4, INK, 1);
  });
  return sheet;
}

const save = (name, canvas) => writeFileSync(join(out, `${name}.png`), encodePng(canvas));

for (const [template, slot] of Object.entries(names)) {
  save(
    `variations-${template}`,
    grid(
      `${template.replaceAll("-", " ")} fitted to the chef`,
      idsOf(template).map((id) => ({
        label: id.slice(template.length + 1).replace(/-trim$/, "").replaceAll("-", " "),
        chef: baseChef(...FRIEND, { [slot]: id }),
      })),
      8,
      4,
    ),
  );
}

save(
  "designs-batch-2",
  grid(
    "Batch 2 designs fitted to the chef",
    Object.keys(designs).map((id) => ({
      label: id.replaceAll("-", " ").slice(0, 38),
      chef: baseChef(...FRIEND, { [wearables[id].slot]: id }),
    })),
    7,
    5,
  ),
);

// Every hairstyle under both hats, each hat with one of the aprons.
for (const [hat, apron] of [
  ["apple-hat", "stitch-pocket-apron"],
  ["little-lemon-beret", "market-pocket-apron"],
  ["button-mushroom-cap", "tangerine-ruffle-cafe-apron"],
  ["sunny-side-beret", "denim-kitchen-overalls"],
  ["steel-stockpot-helmet", "carrot-patch-overalls"],
  ["berry-knotted-kerchief", "watermelon-ruffle-cafe-apron"],
]) {
  save(
    `hairstyles-${hat}`,
    grid(
      `${hat.replaceAll("-", " ")} and ${apron.replaceAll("-", " ")} on every hairstyle`,
      combos().map(({ presentation, hairstyle }) => ({
        label: `${presentation.slice(0, 5)} ${hairstyle}`,
        chef: baseChef(presentation, hairstyle, {
          hat: wearables[hat] ? hat : `${hat}-berry-plain`,
          apron: wearables[apron] ? apron : `${apron}-cream-plain`,
        }),
      })),
      6,
      4,
    ),
  );
}

// The smallest size in the app, a 48 px wide box, on light and dark.
const variants = idsOf("apple-hat").map((id) => id.slice("apple-hat-".length));
const small = makeCanvas(24 * (smallest.width + 4) + 4, 4 * (smallest.height + 4) + 4);
[LIGHT, DARK].forEach((color, half) => {
  const panel = makeCanvas(small.width, small.height / 2);
  fill(panel, color);
  blit(small, panel, 0, (half * small.height) / 2);
  [["apple-hat", "stitch-pocket-apron"], ["little-lemon-beret", "market-pocket-apron"]].forEach(([hat, apron], row) =>
    variants.forEach((variant, i) => {
      const chef = baseChef(...FRIEND, { hat: `${hat}-${variant}`, apron: `${apron}-${variant}` });
      const image = resizeNearest(renderFull(chef), smallest.width, smallest.height);
      blit(small, image, 4 + i * (smallest.width + 4), 4 + (half * 2 + row) * (smallest.height + 4));
    }),
  );
});
save("smallest-size", small);
