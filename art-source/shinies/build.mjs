// Works out every shiny's color swaps, checks them, and draws the review sheets.
//   node art-source/shinies/build.mjs           write out/
//   node art-source/shinies/build.mjs --check   fail if out/swaps.json is out of date
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chefArt } from "../../src/lib/profile/chef-art.ts";
import { chefHeight, chefPixels, chefWidth, garmentFrames, hatLift } from "../../src/lib/profile/chef-pixels.ts";
import { cosmetics } from "../../src/lib/quests/catalog.ts";
import { fill, makeCanvas, scaleNearest, setPixel } from "../cosmetics/tools/lib/canvas.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";
import { outfits } from "./designs.mjs";
import { lch, mix, shift } from "./recolor.mjs";

const ink = "#442336";
const out = new URL("out/", import.meta.url);
const motion = (id) => JSON.parse(readFileSync(new URL(`../../public/art/chef-motion/${id}.json`, import.meta.url)));
const colorsOf = (layer) => (layer?.colors ? layer.colors.split(" ").filter((color) => color.startsWith("#")) : []);
const dyesOf = (piece) => (piece.dye?.split(" ") ?? []).map((dye) => dye.split(">")[1]);
const problems = [];

/** Every color a piece uses, still or moving. */
function usedColors(id) {
  const piece = chefArt.clothes[id];
  const drawn = [...colorsOf(piece), ...colorsOf(piece.fx), ...dyesOf(piece)];
  return { drawn: [...new Set(drawn)], moving: [...new Set(motion(id).flatMap(([change, fx]) => [...colorsOf(change), ...colorsOf(fx)]))] };
}

/** Glints wash a color toward white, so find which color that was and wash its new one alike. */
function washed(color, drawn) {
  for (const base of drawn) {
    for (let share = 20; share <= 80; share += 1) if (mix(base, "#ffffff", share / 100) === color) return { base, share: share / 100 };
  }
}

/** One piece's swaps for one palette, as { "#old": "#new" }. */
function swapsFor(id, groups, palette) {
  const { drawn, moving } = usedColors(id);
  const group = new Map(Object.entries(groups).flatMap(([name, list]) => list.split(" ").map((color) => [color, name])));
  const recolor = (color) => {
    const name = group.get(color);
    return name && palette[name] ? shift(color, groups[name].split(" ")[0], palette[name]) : color;
  };
  const swaps = {};
  for (const color of [...drawn, ...moving]) {
    const wash = !group.has(color) && !drawn.includes(color) && washed(color, drawn);
    const to = wash ? mix(recolor(wash.base), "#ffffff", wash.share) : recolor(color);
    if (to !== color) swaps[color] = to;
  }
  return swaps;
}

export const shinies = Object.fromEntries(outfits.flatMap(({ hat, apron, groups, palettes }) =>
  [hat, apron].map((id) => [id, Object.fromEntries(Object.entries(palettes).map(([name, palette]) => [name, swapsFor(id, groups, palette)]))])));

const gap = (one, two) => {
  const [[l, c, h], [m, d, k]] = [one, two].map(lch);
  return Math.hypot(l - m, c * Math.cos(h) - d * Math.cos(k), c * Math.sin(h) - d * Math.sin(k));
};

/** Pairs of colors that touch in the still picture, and how many pixel edges they share. */
function neighbors(id) {
  const { pixels } = garmentFrames(id, [])[0];
  const edges = new Map();
  pixels.forEach((color, at) => [at + 1, at + chefWidth].forEach((beside) => {
    const other = pixels[beside];
    if (!color || !other || color === other || (beside === at + 1 && beside % chefWidth === 0)) return;
    const key = [color, other].sort().join();
    edges.set(key, (edges.get(key) ?? 0) + 1);
  }));
  return [...edges].map(([key, count]) => [...key.split(","), count]);
}

function check() {
  const legendary = Object.entries(cosmetics).filter(([, piece]) => piece.rarity === "legendary").map(([id]) => id);
  for (const id of legendary) if (!shinies[id]) problems.push(`${id}: has no shinies`);
  for (const { id: outfit, hat, apron, groups, palettes } of outfits) {
    const used = [hat, apron].flatMap((id) => Object.values(usedColors(id)).flat());
    const grouped = Object.values(groups).flatMap((list) => list.split(" "));
    const twice = grouped.filter((color, at) => grouped.indexOf(color) !== at);
    if (twice.length) problems.push(`${outfit}: ${twice.join(" ")} in two groups`);
    if (grouped.includes(ink)) problems.push(`${outfit}: recolors the outline`);
    for (const [name, list] of Object.entries(groups)) if (!used.includes(list.split(" ")[0])) problems.push(`${outfit}: ${name} starts with a color it never uses`);
    if (Object.keys(palettes).length !== 5) problems.push(`${outfit}: needs five palettes`);
    for (const [name, palette] of Object.entries(palettes)) for (const key of Object.keys(palette)) if (!groups[key]) problems.push(`${outfit}, ${name}: no group called ${key}`);
  }
  for (const [id, palettes] of Object.entries(shinies)) {
    const { drawn } = usedColors(id);
    for (const [name, swaps] of Object.entries(palettes)) {
      // Neighbors that looked different must still look different, or detail is lost. Dark cloth
      // may sit close to the outline, as it does on the original wizards and vampires.
      for (const [a, b, edges] of neighbors(id)) {
        if (a !== ink && b !== ink && edges >= 8 && gap(a, b) > 0.08 && gap(swaps[a] ?? a, swaps[b] ?? b) < 0.035) problems.push(`${id}, ${name}: ${a} and ${b} run together (${edges} edges)`);
      }
      if (drawn.every((color) => !swaps[color])) problems.push(`${id}, ${name}: nothing changed`);
    }
  }
}

const recolored = (layer, swaps) => layer && { ...layer, colors: layer.colors.split(" ").map((color) => swaps[color] ?? color).join(" ") };
/** Adds a recolored copy of a piece to the art in memory, so the app's own code draws it. */
function dress(id, name) {
  if (!name) return id;
  const key = `${id}~${name}`;
  const swaps = shinies[id][name];
  const piece = chefArt.clothes[id];
  chefArt.clothes[key] ??= {
    ...recolored(piece, swaps),
    ...(piece.fx && { fx: recolored(piece.fx, swaps) }),
    ...(piece.dye && { dye: piece.dye.split(" ").map((dye) => { const [from, to] = dye.split(">"); return `${from}>${swaps[to] ?? to}`; }).join(" ") }),
  };
  return key;
}
const moves = (id, name) => garmentFrames(dress(id, name), motion(id).map((pair) => pair.map((layer) => recolored(layer, name ? shinies[id][name] : {}))));

const chef = { skin: "latte", hairColor: "cocoa", eyeColor: "cocoa", hairstyle: "bob", expression: "calm" };
const tall = chefHeight + hatLift;
function paint(canvas, pixels, left, top) {
  pixels.forEach((color, at) => {
    if (!color) return;
    const value = parseInt(color.slice(1), 16);
    setPixel(canvas, left + (at % chefWidth), top + Math.floor(at / chefWidth), [value >> 16, (value >> 8) & 255, value & 255]);
  });
}

/** An outfit's strip: the original then five shinies across, and its 16 frames down. */
function strip({ hat, apron, palettes }) {
  const names = [null, ...Object.keys(palettes)];
  const canvas = makeCanvas(names.length * chefWidth, 16 * tall);
  names.forEach((name, column) => {
    const [hats, aprons] = [hat, apron].map((id) => moves(id, name));
    for (let frame = 0; frame < 16; frame += 1) {
      const pixels = chefPixels({ ...chef, hat: dress(hat, name), apron: dress(apron, name) }, "idle", { hat: hats[frame], apron: aprons[frame] });
      paint(canvas, pixels, column * chefWidth, frame * tall);
    }
  });
  return canvas;
}

/** Four outfits on a page, for looking over the colors. */
function sheet(page) {
  const canvas = makeCanvas(6 * 84, page.length * 98);
  fill(canvas, [255, 248, 228]);
  page.forEach(({ hat, apron, palettes }, row) => [null, ...Object.keys(palettes)].forEach((name, column) =>
    paint(canvas, chefPixels({ ...chef, hat: dress(hat, name), apron: dress(apron, name) }), column * 84 + 2, row * 98 + 2)));
  return scaleNearest(canvas, 3);
}

if (import.meta.main) {
  check();
  const text = `${JSON.stringify(shinies, null, 1)}\n`;
  if (process.argv.includes("--check")) {
    if (readFileSync(new URL("swaps.json", out), "utf8") !== text) problems.push("out/swaps.json is out of date");
  } else {
    mkdirSync(new URL("strips/", out), { recursive: true });
    writeFileSync(new URL("swaps.json", out), text);
    for (const outfit of outfits) writeFileSync(new URL(`strips/${outfit.id}.png`, out), encodePng(strip(outfit)));
    for (let at = 0; at < outfits.length; at += 4) writeFileSync(new URL(`sheet-${at / 4 + 1}.png`, out), encodePng(sheet(outfits.slice(at, at + 4))));
  }
  for (const problem of problems) console.error(problem);
  console.log(`${Object.keys(shinies).length} pieces, ${Object.values(shinies).reduce((sum, one) => sum + Object.keys(one).length, 0)} shinies, ${problems.length} problems`);
  if (problems.length) process.exitCode = 1;
}
