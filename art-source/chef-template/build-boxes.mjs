// Draws every planned loot box as one sheet, and writes the full contents list.
//   node art-source/chef-template/build-boxes.mjs [folder]
// With a folder, it also saves clear-background sheets and boxes.json there for a review page.
import { mkdirSync, writeFileSync } from "node:fs";
import { blit, fill, makeCanvas, scaleNearest } from "../cosmetics/tools/lib/canvas.mjs";
import { hexToRgb } from "../cosmetics/tools/lib/palettes.mjs";
import { encodePng } from "../cosmetics/tools/lib/png.mjs";
import { BOXES, EXISTING, PAIRS, RARITIES, oneIn, tier } from "./boxes.mjs";
import { drawChef } from "./heads.mjs";

const out = new URL("out/boxes/", import.meta.url);
mkdirSync(out, { recursive: true });
const COLUMNS = 8;
const [CELL_W, CELL_H] = [88, 98];
const chefs = [["latte", "bob"], ["caramel", "braids"], ["almond", "short"], ["chocolate", "curls"], ["egg", "ponytail"]];

/** A hat goes with the clothes made for it, or with plain clothes in the same cloth. */
const start = (name) => name.split(" ").slice(0, 2).join(" ");
const outfits = (pieces) => {
  const left = pieces.filter(({ slot }) => slot === "apron");
  const looks = pieces.filter(({ slot }) => slot === "hat").map((hat) => {
    const next = pieces[pieces.indexOf(hat) + 1];
    const mate = PAIRS[hat.name] ? left.find(({ name }) => name === PAIRS[hat.name]) : hat.set
      ? (next?.set === hat.set && next)
      : left.find((piece) => !piece.set && (start(piece.name) === start(hat.name) || (hat.rarity !== "common" && piece.name.split(" ")[0] === hat.name.split(" ")[0])));
    const apron = mate && left.includes(mate) ? left.splice(left.indexOf(mate), 1)[0] : null;
    return { hat, apron };
  });
  return [...looks, ...left.map((apron) => ({ hat: null, apron }))];
};

const lines = ["# Loot box contents", "", "Every piece in each planned box. `node art-source/chef-template/build-boxes.mjs` writes this file from `art-source/chef-template/boxes.mjs`, so change that file instead. The plan is in [Themed loot boxes](loot-box-themes.md). A star marks a piece that is already in the game.", ""];
export const sheets = BOXES.map((box) => {
  const rows = [];
  for (const rarity of [...RARITIES].reverse()) {
    const looks = outfits(tier(box, rarity));
    for (let i = 0; i < looks.length; i += COLUMNS) rows.push({ rarity, looks: looks.slice(i, i + COLUMNS) });
  }
  const c = makeCanvas(COLUMNS * CELL_W, rows.length * CELL_H);
  let turn = 0;
  rows.forEach(({ looks }, y) => looks.forEach(({ hat, apron }, x) => {
    const [skin, hairstyle] = chefs[turn++ % chefs.length];
    blit(c, drawChef({ skin, hair: "cocoa", eye: "cocoa", expression: "smile", hairstyle }, { ...(hat && { hat }), ...(apron && { apron }) }), x * CELL_W + 4, y * CELL_H + 2);
  }));
  if (process.argv[2]) writeFileSync(`${process.argv[2]}/${box.id}.png`, encodePng(scaleNearest(c, 2)));
  const page = makeCanvas(COLUMNS * CELL_W, rows.length * CELL_H);
  fill(page, hexToRgb("#fff8e4"));
  blit(page, c, 0, 0);
  writeFileSync(new URL(`${box.id}.png`, out), encodePng(scaleNearest(page, 2)));
  lines.push(`## ${box.name}`, "", `![${box.name}, worn](../art-source/chef-template/out/boxes/${box.id}.png)`, "");
  for (const rarity of [...RARITIES].reverse()) {
    const pieces = tier(box, rarity);
    lines.push(`- **${rarity[0].toUpperCase()}${rarity.slice(1)}** (${pieces.length}, each 1 in ${oneIn(box, rarity)}): ${pieces.map(({ name, set }) => name + (set ? "" : "*")).join(", ")}`);
  }
  lines.push("");
  return { id: box.id, name: box.name, set: box.set, height: rows.length, rows: rows.map(({ rarity, looks }) => ({ rarity, looks: looks.map(({ hat, apron }) => [hat, apron].filter(Boolean).map(({ name, set }) => ({ name, isNew: Boolean(set) }))) })), counts: RARITIES.map((rarity) => tier(box, rarity).length), oneIn: RARITIES.map((rarity) => oneIn(box, rarity)) };
});
writeFileSync(new URL("../../docs/loot-box-contents.md", import.meta.url), lines.join("\n"));

const moved = EXISTING.filter(({ was, rarity }) => was !== rarity);
if (process.argv[2]) writeFileSync(`${process.argv[2]}/boxes.json`, JSON.stringify({ boxes: sheets, moved: moved.map(({ name, was, rarity }) => ({ name, was, rarity })) }));
console.log(`${sheets.length} boxes, ${BOXES.flatMap(({ pieces }) => pieces).length} pieces, ${moved.length} older pieces change rarity`);
