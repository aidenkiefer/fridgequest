// Exports the Crumbs icon, loot boxes and shop splash art, plus a review sheet.
//   node art-source/loot/build.mjs
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { blit, fill, makeCanvas, scaleNearest } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";
import { HEIGHT, LOOKS, SPLASH, boxParts, closedBox, crumbs, openBox, splash } from "./loot.mjs";

const out = join(dirname(fileURLToPath(import.meta.url)), "out");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const save = (name, image) => writeFileSync(join(out, `${name}.png`), encodePng(image));

for (const size of [16, 32]) save(`crumbs-${size}`, crumbs(size));
const names = Object.keys(LOOKS);
const sheet = makeCanvas(names.length * (SPLASH[0] + 4), SPLASH[1] + HEIGHT * 2 + 12);
fill(sheet, hexToRgb("#fff8e4"));
names.forEach((name, i) => {
  const { base, openBase, mouth, lid, lidOff } = boxParts(name);
  const [closed, open, shop] = [closedBox(name), openBox(name), splash(name)];
  Object.entries({ closed, open, splash: shop, base, "open-base": openBase, mouth, lid, "lid-off": lidOff }).forEach(([part, image]) => save(`${name}-${part}`, image));
  const left = i * (SPLASH[0] + 4) + 2;
  blit(sheet, shop, left, 2);
  blit(sheet, closed, left + 40, SPLASH[1] + 6);
  blit(sheet, open, left + 40, SPLASH[1] + HEIGHT + 10);
});
save("sheet", scaleNearest(sheet, 2));
const icons = makeCanvas(60, 36);
fill(icons, hexToRgb("#fff8e4"));
blit(icons, crumbs(32), 2, 2);
blit(icons, crumbs(16), 40, 10);
save("sheet-crumbs", scaleNearest(icons, 10));
