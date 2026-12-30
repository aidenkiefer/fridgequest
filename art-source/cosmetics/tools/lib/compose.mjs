// Turn one part's mask layers into a colored RGBA layer. Pure and deterministic.
import { alphaAt, getPixel, makeCanvas, setPixel } from "./canvas.mjs";
import { hexToRgb, patternCell } from "./palettes.mjs";

const has = (layer, x, y) => Boolean(layer) && alphaAt(layer, x, y) > 0;

// Priority per pixel: outline, then details (authored colors), then cloth.
// Cloth takes the light ramp, else the shade ramp, else the base ramp; where the
// pattern cell is on, the accent ramp replaces base and shade (highlights stay).
export function colorizePart(part, palette, pattern, origin = [0, 0]) {
  const { width, height } = part.outline;
  const out = makeCanvas(width, height);
  const ramp = Object.fromEntries(
    ["base", "light", "shade", "accent", "accentShade"].map((key) => [key, hexToRgb(palette[key])]),
  );
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (has(part.outline, x, y)) {
        setPixel(out, x, y, getPixel(part.outline, x, y));
      } else if (has(part.details, x, y)) {
        setPixel(out, x, y, getPixel(part.details, x, y));
      } else if (has(part.cloth, x, y)) {
        const accent = patternCell(pattern, x, y, origin);
        if (has(part.light, x, y)) setPixel(out, x, y, ramp.light);
        else if (has(part.shade, x, y)) setPixel(out, x, y, accent ? ramp.accentShade : ramp.shade);
        else setPixel(out, x, y, accent ? ramp.accent : ramp.base);
      }
    }
  }
  return out;
}
