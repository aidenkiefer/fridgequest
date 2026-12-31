// Writes the chef, every hairstyle and expression, and every hat and apron into the app.
//   node art-source/chef-template/export-app.mjs
// Run it after changing a design. Skin, hair and eye colors are exported as names,
// because the app fills them in for each chef. It also writes how each legendary moves.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { alphaAt, blit, fill, getPixel, makeCanvas, scaleNearest, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";
import { WEARABLES } from "./boxes.mjs";
import { CLASSIC_DESIGNS } from "./classics.mjs";
import { clock } from "./costume-kit.mjs";
import { EXPRESSIONS, HAIRSTYLES, drawChef, drawFace, drawSkull, mix } from "./heads.mjs";
import { H, W, drawApron, drawArms, drawBody, drawHat, wearColors } from "./template.mjs";

// Stand-in colors that no piece uses, so each one can be recognized after drawing.
const skin = { face: "#0000f0", shade: "#0001f0", hand: "#0002f0", blush: "#0003f0" };
const hair = { base: "#f00000", shade: "#f00010", light: "#f00020" };
const EYE = "#0100f0";
const names = new Map([[EYE, "eye"], ...Object.entries(skin).map(([k, v]) => [v, k]), ...Object.entries(hair).map(([k, v]) => [v, `hair.${k}`])]);
// Close-cropped hair lets some skin through: "hair.base+45" is 45% skin.
for (const [part, percent] of [["base", 45], ["base", 40], ["base", 28], ["base", 12], ["shade", 20]]) {
  names.set(mix(hair[part], skin.face, percent / 100), `hair.${part}+${percent}`);
}

const LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
// Rows joined by "/". Each run is an optional length and a palette letter; "." is clear.
export function encode(canvas) {
  const colors = [];
  const rows = [];
  for (let y = 0; y < H; y += 1) {
    const cells = Array.from({ length: W }, (_, x) => {
      if (!alphaAt(canvas, x, y)) return ".";
      const hex = `#${[...getPixel(canvas, x, y).slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
      const color = names.get(hex) ?? hex;
      if (!colors.includes(color)) colors.push(color);
      if (colors.length > LETTERS.length) throw new Error("Too many colors in one layer");
      return LETTERS[colors.indexOf(color)];
    }).join("").replace(/\.+$/, "");
    rows.push(cells.replace(/(.)\1+/g, (run, cell) => `${run.length}${cell}`));
  }
  return { colors: colors.join(" "), rows: rows.join("/").replace(/\/+$/, "") };
}

const drawn = (draw) => {
  const c = makeCanvas(W, H);
  draw(c);
  return encode(c);
};
const each = (table, make) => Object.fromEntries(Object.keys(table).map((key) => [key, make(key)]));
const face = (tone) => each(EXPRESSIONS, (key) => drawn((c) => drawFace(c, key, { ...skin, tone }, EYE)));

const draw = (design) => (design.slot === "hat" ? drawHat : drawApron)(design);
/** A hat or apron: its picture, plus loose sparks, dyed sleeves and hats that leave the hair out. */
function garment(design) {
  const art = draw(design);
  const named = (color) => names.get(color) ?? color;
  const dye = Object.entries(wearColors(design.wear, skin.hand)).map(([from, to]) => `${named(from)}>${to}`).join(" ");
  return { ...encode(art), ...(art.fx && { fx: encode(art.fx) }), ...(dye && { dye }), ...(design.open && { open: true }) };
}

const GONE = "#fe00fe";
names.set(GONE, "-");
/**
 * How a legendary moves. Each frame after the still picture holds the pixels that changed
 * since the frame before ("-" is cleared), then the loose sparks, if it has any.
 */
export function motionOf(design) {
  clock.frame = 0;
  let last = draw(design);
  const frames = [];
  for (clock.frame = 1; clock.frame < clock.frames; clock.frame += 1) {
    const now = draw(design);
    const change = makeCanvas(W, H);
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
      const [a, b] = [last, now].map((c) => (alphaAt(c, x, y) ? getPixel(c, x, y).slice(0, 3).join() : ""));
      if (a !== b) setPixel(change, x, y, b ? getPixel(now, x, y).slice(0, 3) : hexToRgb(GONE));
    }
    frames.push([encode(change), now.fx ? encode(now.fx) : null]);
    last = now;
  }
  clock.frame = 0;
  return frames;
}
export const motionFile = (design) => `${JSON.stringify(motionOf(design))}\n`;
export const LEGENDARIES = WEARABLES.filter(({ rarity }) => rarity === "legendary");

export function exportArt() {
  return {
    body: encode(drawBody(1)),
    arms: encode(drawArms(null, 1, skin.hand)),
    head: drawn((c) => drawSkull(c, skin)),
    hairBack: Object.fromEntries(Object.entries(HAIRSTYLES).filter(([, style]) => style.back).map(([key, style]) => [key, drawn((c) => style.back(c, hair))])),
    hairFront: each(HAIRSTYLES, (key) => drawn((c) => HAIRSTYLES[key].front(c, hair, skin))),
    // Deep skin tones use darker lines, and the deepest adds a lighter lid.
    face: { light: face(), deep: face("deep"), deepest: face("deepest") },
    clothes: Object.fromEntries([...CLASSIC_DESIGNS, ...WEARABLES].map((design) => [design.slug, garment(design)])),
  };
}

const layerText = ({ fx, ...layer }) => `{ ${Object.entries(layer).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join(", ")}${fx ? `, fx: ${layerText(fx)}` : ""} }`;
const text = (value, indent = "  ") => typeof value.rows === "string"
  ? layerText(value)
  : `{\n${Object.entries(value).map(([key, inner]) => `${indent}${/^\w+$/.test(key) ? key : JSON.stringify(key)}: ${text(inner, `${indent}  `)},\n`).join("")}${indent.slice(2)}}`;

export const artFile = () => `// Generated by art-source/chef-template/export-app.mjs. Do not edit by hand.
import type { ChefArt } from "./chef-pixels.ts";

export const chefArt: ChefArt = ${text(exportArt())};
`;

export const catalogFile = () => `// Generated by art-source/chef-template/export-app.mjs. Do not edit by hand.
// Every layered hat and apron. Its art is in src/lib/profile/chef-art.ts.
// Rarities follow docs/cosmetic-shop.md.
export const wearables = {
${WEARABLES.map(({ slug, slot, name, rarity }) => `  "${slug}": { slot: "${slot}", name: "${name}", starter: false, rarity: "${rarity}" },`).join("\n")}
} as const;
`;

// Every piece worn, in catalog order, for review.
function sheet() {
  const all = [...CLASSIC_DESIGNS, ...WEARABLES];
  const [apron, hat] = ["white", "toque"].map((slug) => all.find((design) => design.slug === slug));
  const out = makeCanvas(18 * 84, Math.ceil(all.length / 18) * 98);
  fill(out, hexToRgb("#fff8e4"));
  all.forEach((design, i) => blit(out, drawChef(
    { skin: "latte", hair: "cocoa", eye: "cocoa", expression: "smile", hairstyle: "short" },
    { hat, apron, [design.slot]: design },
  ), (i % 18) * 84 + 2, Math.floor(i / 18) * 98 + 2));
  return scaleNearest(out, 2);
}

if (import.meta.main) {
  const app = new URL("../../src/lib/", import.meta.url);
  writeFileSync(new URL("profile/chef-art.ts", app), artFile());
  writeFileSync(new URL("quests/wearables.ts", app), catalogFile());
  const motion = new URL("../../public/art/chef-motion/", import.meta.url);
  rmSync(motion, { recursive: true, force: true });
  mkdirSync(motion, { recursive: true });
  for (const design of LEGENDARIES) writeFileSync(new URL(`${design.slug}.json`, motion), motionFile(design));
  writeFileSync(new URL("out/gear/sheet-every-piece.png", import.meta.url), encodePng(sheet()));
  console.log(`${WEARABLES.length} pieces and ${CLASSIC_DESIGNS.length} original clothes`);
}
