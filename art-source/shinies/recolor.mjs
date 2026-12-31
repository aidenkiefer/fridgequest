// Moves a group of related colors to a new base color and keeps their light, shade and
// saturation in step, so the shading of the original drawing survives.

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gamma = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
const bytes = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const hexOf = (rgb) => `#${rgb.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("")}`;

/** Lightness, chroma and hue as people see them (OKLCH). */
export function lch(hex) {
  const [r, g, b] = bytes(hex).map((v) => linear(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
}

function rgbOf([L, C, H]) {
  const [A, B] = [C * Math.cos(H), C * Math.sin(H)];
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** The nearest screen color: gives up saturation before lightness or hue. */
function hex([L, C, H]) {
  let chroma = C;
  while (chroma > 0 && rgbOf([L, chroma, H]).some((v) => v < -0.0005 || v > 1.0005)) chroma -= 0.002;
  return hexOf(rgbOf([L, Math.max(0, chroma), H]).map((v) => gamma(clamp(v, 0, 1)) * 255));
}

/** `color` after its group's `base` becomes `target`. */
export function shift(color, base, target) {
  if (color === base) return target;
  const [[l, c, h], [bl, bc, bh], [tl, tc, th]] = [color, base, target].map(lch);
  // Steps get smaller near black and white instead of running into them.
  const room = l > bl ? (0.985 - tl) / (1 - bl) : (tl - 0.08) / (bl - 0.08);
  const gray = bc < 0.045;
  const turn = gray || c < 0.03 ? 0 : Math.atan2(Math.sin(h - bh), Math.cos(h - bh)) * 0.6;
  // Dark yellow looks olive, so gold shades lean toward orange, as they do in the original art.
  const yellow = th > 1.2 && th < 2 && tc > 0.05 ? Math.max(0, bl - l) * 2.4 : 0;
  const chroma = gray ? tc * (l > bl ? 0.6 : 1) : tc * clamp(c / bc, 0.25, 1.25);
  return hex([tl + (l - bl) * Math.min(1, Math.max(0.4, room)), chroma, th + turn - Math.min(0.6, yellow)]);
}

export const mix = (from, to, share) => {
  const [a, b] = [from, to].map(bytes);
  return hexOf(a.map((v, i) => v * (1 - share) + b[i] * share));
};
