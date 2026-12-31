// Small moving extras for the legendaries. They all loop with the kit's clock.
import { COLORS, INK, mod, sway, turn } from "../costume-kit.mjs";

/** Specks that drift up from a row and fade out, such as embers, spores or bubbles. */
export const motes = (p, spots, colors, rise = 14) => spots.forEach(([x, y], i) => {
  const t = turn(1, i / spots.length);
  if (t > 0.86) return;
  const [dx, dy] = [Math.round(x + Math.sin(t * 7 + i * 2) * 1.6), Math.round(y - t * rise)];
  p.fx.dots(t < 0.4 ? [[dx, dy], [dx + 1, dy], [dx, dy + 1], [dx + 1, dy + 1]] : [[dx, dy]], colors[mod(i, colors.length)]);
});
/** A bubble with a bright rim that rises and pops. */
export const bubbles = (p, spots, rise = 16) => spots.forEach(([x, y], i) => {
  const t = turn(1, i / spots.length);
  const [dx, dy] = [Math.round(x + Math.sin(t * 6 + i) * 1.4), Math.round(y - t * rise)];
  if (t < 0.85) p.fx.dots([[dx, dy - 2], [dx + 1, dy - 2], [dx - 1, dy - 1], [dx + 2, dy - 1], [dx - 1, dy], [dx + 2, dy], [dx, dy + 1], [dx + 1, dy + 1]], "#8fe0f0");
  if (t < 0.85) p.fx.dots([[dx, dy - 1]], "#ffffff"); else p.fx.dots([[dx - 2, dy - 2], [dx + 3, dy - 2], [dx - 2, dy + 1], [dx + 3, dy + 1]], "#8fe0f0");
});
/** A firework: a ring of sparks that spreads, then nothing until its next turn. */
export const burst = (p, x, y, offset, color, bright = "#fffdf2") => {
  const t = turn(1, offset) * 2.4;
  if (t >= 1) return;
  for (let i = 0; i < 8; i += 1) {
    const [ux, uy] = [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)];
    p.fx.dots([[Math.round(x + ux * (1 + t * 6)), Math.round(y + uy * (1 + t * 6))]], color);
    if (t < 0.7) p.fx.dots([[Math.round(x + ux * t * 5), Math.round(y + uy * t * 5)]], bright);
  }
};
/** A little bat that flaps and bobs. */
export const bat = (p, x, y, offset = 0) => p.fx.art(turn(4, offset) < 0.5
  ? ["k...........k", "kk...k.k...kk", "kkkk.kkk.kkkk", ".kkkkrkrkkkk.", "..k.kkkkk.k..", ".....kkk....."]
  : [".....k.k.....", "...kkkkkkk...", ".kkkkrkrkkkk.", "kkkkkkkkkkkkk", "kk.k.kkk.k.kk", "k...........k"], 40 + x, Math.round(y + sway(1, offset) * 2), { k: INK, r: COLORS.r });
