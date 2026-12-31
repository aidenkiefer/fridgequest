// Draws every legendary look as a strip of frames, one look per row, for a CSS steps() animation.
//   node art-source/chef-template/build-motion.mjs [folder]
// It also prints how much picture text the app would carry for the motion. With a folder, it
// saves motion.json there for the review page.
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { alphaAt, blit, getPixel, makeCanvas, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";
import { BOXES, PAIRS, tier } from "./boxes.mjs";
import { clock } from "./costume-kit.mjs";
import { encode } from "./export-app.mjs";
import { drawChef } from "./heads.mjs";
import { drawApron, drawHat } from "./template.mjs";

const out = new URL("out/motion/", import.meta.url);
mkdirSync(out, { recursive: true });
const [W, H] = [88, 98];
const chefs = [["latte", "bob"], ["caramel", "braids"], ["almond", "short"], ["chocolate", "curls"], ["egg", "ponytail"]];

const looks = BOXES.flatMap((box) => {
  const pieces = tier(box, "legendary");
  const clothes = pieces.filter(({ slot }) => slot === "apron");
  return pieces.filter(({ slot }) => slot === "hat").map((hat) => {
    const next = pieces[pieces.indexOf(hat) + 1];
    return { box: box.name, hat, apron: clothes.find(({ name }) => name === PAIRS[hat.name]) ?? next };
  });
});
const sheet = makeCanvas(W * clock.frames, H * looks.length);
for (clock.frame = 0; clock.frame < clock.frames; clock.frame += 1) {
  looks.forEach(({ hat, apron }, row) => {
    const [skin, hairstyle] = chefs[row % chefs.length];
    blit(sheet, drawChef({ skin, hair: "cocoa", eye: "cocoa", expression: "smile", hairstyle }, { hat, apron }), clock.frame * W + 4, row * H + 2);
  });
}
clock.frame = 0;
const png = encodePng(sheet);
writeFileSync(new URL("legendaries.png", out), png);
if (process.argv[2]) {
  writeFileSync(`${process.argv[2]}/legendaries.png`, png);
  writeFileSync(`${process.argv[2]}/motion.json`, JSON.stringify(looks.map(({ box, hat, apron }) => ({ box, hat: hat.name, apron: apron.name }))));
}

// The app would keep the still picture and add only the pixels that change in each frame.
const text = { still: "", motion: "" };
for (const piece of looks.flatMap(({ hat, apron }) => [hat, apron])) {
  const draw = () => (piece.slot === "hat" ? drawHat : drawApron)(piece);
  const still = draw();
  text.still += JSON.stringify(encode(still));
  let last = still;
  for (clock.frame = 1; clock.frame < clock.frames; clock.frame += 1) {
    const now = draw();
    const change = makeCanvas(now.width, now.height);
    for (let y = 0; y < now.height; y += 1) for (let x = 0; x < now.width; x += 1) {
      const [a, b] = [last, now].map((c) => (alphaAt(c, x, y) ? getPixel(c, x, y).slice(0, 3).join() : ""));
      if (a !== b) setPixel(change, x, y, b ? getPixel(now, x, y) : [255, 0, 255]);
    }
    for (const part of [change, now.fx]) if (part) { const art = encode(part); if (art.rows.replaceAll("/", "")) text.motion += JSON.stringify(art); }
    last = now;
  }
  clock.frame = 0;
}
const kb = (value) => `${Math.round(value.length / 1024)} KB (${Math.round(gzipSync(value).length / 1024)} KB zipped)`;
console.log(`${looks.length} looks. Still art ${kb(text.still)}, motion ${kb(text.motion)}, sheet ${Math.round(png.length / 1024)} KB`);
