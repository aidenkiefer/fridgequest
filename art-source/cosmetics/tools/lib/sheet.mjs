// Contact sheet: one outfit on the real chef across every hairstyle (each under
// its presentation), on a light and a dark background, plus small-size strips.
import { blit, clone, fill, makeCanvas, resizeNearest, scaleNearest } from "./canvas.mjs";
import { chefLooks, baseChef, renderChef } from "./chef.mjs";
import { drawText, textWidth } from "./font.mjs";
import { HEIGHT, WIDTH } from "./config.mjs";

export const LIGHT = [0xff, 0xf8, 0xe4];
export const DARK = [0x2d, 0x2a, 0x3e];
const TEXT_ON = { light: [0x41, 0x23, 0x34], dark: [0xff, 0xf1, 0xbf] };
const SCALE = 4;
const COLS = 6;
const GAP = 8;
const LABEL = 12;
const APP_SMALLEST_W = 48; // h-14 w-12 chef boxes in the friends feed and panel
const APP_SMALLEST_H = Math.round((APP_SMALLEST_W * HEIGHT) / WIDTH);

// Every presentation with each of its hairstyles. chef.ts has no mixed combos:
// a hairstyle belongs to one presentation.
export function combos() {
  const looks = chefLooks();
  return Object.entries(looks).flatMap(([presentation, look]) =>
    Object.keys(look.hairstyle).map((hairstyle) => ({ presentation, hairstyle })),
  );
}

// `outfit` = { apron: canvas|undefined, hatRear, hatFront }, already colored.
export function renderOutfit(outfit, combo, stats) {
  return renderChef(baseChef(combo.presentation, combo.hairstyle), outfit, stats);
}

function backdrop(canvas, theme, left, top, width, height) {
  const panel = makeCanvas(width, height);
  fill(panel, theme === "light" ? LIGHT : DARK);
  blit(canvas, panel, left, top);
}

export function contactSheet(title, outfit, stats) {
  const list = combos();
  const rowsPerPanel = Math.ceil(list.length / COLS);
  const cellW = WIDTH * SCALE;
  const cellH = HEIGHT * SCALE + LABEL;
  const width = COLS * (cellW + GAP) + GAP;
  const gridH = rowsPerPanel * (cellH + GAP) + GAP;
  const stripH = LABEL + HEIGHT + GAP + APP_SMALLEST_H + GAP;
  const titleH = 18;
  const height = titleH + 2 * gridH + 2 * stripH;
  const sheet = makeCanvas(width, height);
  fill(sheet, [0x80, 0x80, 0x80]);
  drawText(sheet, `${title}  CHEF 40X44 SCALE ${SCALE}  LOCAL TEST FIXTURES - NOT APPROVED ART`, 4, 6, [255, 255, 255], 1);

  const renders = list.map((combo) => renderOutfit(outfit, combo, stats));
  const bare = renderOutfit({}, list[0], stats);
  let top = titleH;
  for (const theme of ["light", "dark"]) {
    backdrop(sheet, theme, 0, top, width, gridH);
    const ink = TEXT_ON[theme];
    list.forEach((combo, index) => {
      const x = GAP + (index % COLS) * (cellW + GAP);
      const y = top + GAP + Math.floor(index / COLS) * (cellH + GAP);
      blit(sheet, scaleNearest(renders[index], SCALE), x, y);
      drawText(sheet, `${combo.presentation.slice(0, 5)} ${combo.hairstyle}`, x, y + HEIGHT * SCALE + 3, ink, 1);
    });
    top += gridH;
  }
  // Small sizes: native 1x, and the smallest size the app shows (48px wide boxes,
  // approximated with nearest-neighbor, since the browser scales 1.2x with crisp edges).
  for (const theme of ["light", "dark"]) {
    backdrop(sheet, theme, 0, top, width, stripH);
    const ink = TEXT_ON[theme];
    drawText(sheet, `${theme} 1X NATIVE, THEN 48 WIDE (APP SMALLEST). FIRST CHEF IS BARE (OLD PIECES REMOVED)`, GAP, top + 3, ink, 1);
    const draw = (rowTop, scaleFn, w) => {
      [bare, ...renders].forEach((canvas, index) => {
        blit(sheet, scaleFn(canvas), GAP + index * (w + 4), rowTop);
      });
    };
    draw(top + LABEL, (c) => clone(c), WIDTH);
    draw(top + LABEL + HEIGHT + GAP, (c) => resizeNearest(c, APP_SMALLEST_W, APP_SMALLEST_H), APP_SMALLEST_W);
    top += stripH;
  }
  return sheet;
}

export const smallest = { width: APP_SMALLEST_W, height: APP_SMALLEST_H };
export { textWidth };
