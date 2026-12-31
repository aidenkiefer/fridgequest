// Exports the Crumbs icon, loot boxes and shop splash art, plus a review sheet.
//   node art-source/loot/build.mjs
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { blit, clone, fill, makeCanvas, overlay, scaleNearest } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";
import { PUFF_FRAMES, SCENE, drawSet, previews, puff, puffStrip, scene } from "./splash.mjs";
import { THEMED, themedClosed, themedOpen, themedParts } from "./themed.mjs";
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

// ---- the twelve themed boxes ----------------------------------------------
save("puff", puffStrip());
const ids = Object.keys(THEMED);
const [w, h] = SCENE;
const boxes = makeCanvas(6 * 200, 2 * (HEIGHT + 4));
const splashes = makeCanvas(4 * (w + 4), 6 * (h + 4));
for (const page of [boxes, splashes]) fill(page, hexToRgb("#fff8e4"));
ids.forEach((id, i) => {
  const parts = themedParts(id);
  const [closed, open] = [themedClosed(parts), themedOpen(parts)];
  const { base, openBase, mouth, lid } = parts;
  const [back, first, second] = [scene(id), ...previews(id).map(drawSet)];
  Object.entries({ closed, open, base, "open-base": openBase, mouth, lid, splash: back, "set-a": first, "set-b": second }).forEach(([part, image]) => save(`${id}-${part}`, image));
  blit(boxes, closed, (i % 6) * 200 + 2, Math.floor(i / 6) * (HEIGHT + 4) + 2);
  blit(boxes, open, (i % 6) * 200 + 100, Math.floor(i / 6) * (HEIGHT + 4) + 2);
  [first, second].forEach((set, n) => {
    const whole = clone(back);
    overlay(whole, set);
    blit(splashes, whole, ((i % 2) * 2 + n) * (w + 4) + 2, Math.floor(i / 2) * (h + 4) + 2);
  });
});
save("sheet-themed-boxes", scaleNearest(boxes, 2));
save("sheet-themed-splashes", splashes);
const smoke = makeCanvas((PUFF_FRAMES / 2) * (w + 4), 2 * (h + 4));
fill(smoke, hexToRgb("#ffc4bb"));
for (let i = 0; i < PUFF_FRAMES; i += 1) blit(smoke, puff(i), (i % 4) * (w + 4), Math.floor(i / 4) * (h + 4));
save("sheet-puff", smoke);
