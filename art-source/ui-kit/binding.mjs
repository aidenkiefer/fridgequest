// The spiral along the top of a notepad drawer: five 14x16 rings, each with its own torn paper.
// The page's 3px border sits on rows 5 and 6. What is above it pokes out over the page behind.
// Keys are in palette.mjs, plus "h" for the dark behind a hole and "H" for its lit rim.
import { drawGrid, strip } from "./shapes.mjs";
import { colors } from "./palette.mjs";

const keys = { ...colors, h: "#6b4a56", H: "#8d6b74" };

const ring = `
.....kkkkk....
....kWWssSk...
...kWsskkSSk..
...kWsk..kSk..
...kWsk..kSk..
...kWsk..kkk..
...kWsk.......
...kWsk.......
...kWsk.......
...kWskkkk....
..kkWskhhhk...
..khksskhhk...
..khhkkhhhk...
..kHhhhhhHk...
...kkkkkkk....
..............`;

/** What torn-off pages leave behind, drawn over a ring as [row, column, pixels]. */
const scraps = [
  // Crumpled bits in the hole.
  [[11, 8, "W"], [12, 7, "WWc"], [13, 5, "cWWWC"]],
  [[13, 4, "WWc"]],
  // A torn stub beside the ring, still part of the page.
  [[2, 1, "k"], [3, 0, "kWk"], [4, 0, "kWW"], [5, 0, "kWW"], [6, 0, "WWW"], [12, 8, "W"], [13, 7, "WW"]],
  // A scrap caught inside the coil.
  [[3, 7, "kk"], [4, 7, "WW"], [5, 7, "WW"], [6, 7, "WW"], [13, 3, "cWW"]],
  [[10, 7, "WW"], [11, 8, "Wc"], [12, 7, "WWW"], [13, 6, "cWWW"]],
];

export const notepadBinding = () => strip(scraps.map((marks) => {
  const rows = ring.trim().split("\n").map((row) => [...row]);
  for (const [y, x, pixels] of marks) rows[y].splice(x, pixels.length, ...pixels);
  return drawGrid(rows.map((row) => row.join("")).join("\n"), keys);
}));
