// Stacks the chef's layers into pixels. The art comes from
// art-source/chef-template; run its export-app.mjs after changing a design.
import { eyeColors, hairColors, skins, type Chef } from "./chef.ts";
import { chefArt } from "./chef-art.ts";

export const chefWidth = 80;
export const chefHeight = 88;
/** Tall hats rise up to this many rows above the chef's own canvas. */
export const hatLift = 6;
const tall = chefHeight + hatLift;
const ink = "#442336";

/**
 * One picture. `colors` lists its colors, or names such as "hair.light" that each
 * chef fills in. `rows` holds runs like "12a3b", where "." is clear.
 */
export type ChefLayer = { colors: string; rows: string };

export type ChefArt = {
  body: ChefLayer;
  arms: ChefLayer;
  head: ChefLayer;
  hairBack: Partial<Record<Chef["hairstyle"], ChefLayer>>;
  hairFront: Record<Chef["hairstyle"], ChefLayer>;
  face: Record<"light" | "deep" | "deepest", Record<Chef["expression"], ChefLayer>>;
  clothes: Record<string, ChefLayer>;
};

const letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const sweat: ChefLayer = {
  colors: `${ink} #7ec8ea #d7f4ff`,
  rows: `${"/".repeat(33)}59.2a/58.a2ba/57.a4ba/56.a2c3ba/56.ac4ba/56.a5ba/57.a4ba/58.4a`,
};
// Hats sit over the crown, so hair above this row is tucked in.
const crown = 21;

function blend(from: string, to: string, share: number) {
  const channel = (at: number) => {
    const [a, b] = [from, to].map((color) => parseInt(color.slice(at, at + 2), 16));
    return Math.round(a * (1 - share) + b * share).toString(16).padStart(2, "0");
  };
  return `#${channel(1)}${channel(3)}${channel(5)}`;
}

function chefColors({ skin, hairColor, eyeColor }: Chef) {
  const { face, shade, hand, blush } = skins[skin];
  const { hair, shine, shade: hairShade } = hairColors[hairColor];
  const named: Record<string, string> = {
    face, shade, hand, blush,
    eye: eyeColors[eyeColor],
    "hair.base": hair,
    "hair.light": shine,
    "hair.shade": hairShade,
  };
  return (color: string) => {
    if (color.startsWith("#")) return color;
    // "hair.base+45" is close-cropped hair with 45% skin showing through.
    const [name, share] = color.split("+");
    return share ? blend(named[name], face, Number(share) / 100) : named[name];
  };
}

type Pixels = (string | undefined)[];

function stack(
  pixels: Pixels,
  layer: ChefLayer | undefined,
  colorOf: (color: string) => string,
  { lift = hatLift, from = 0 } = {},
) {
  if (!layer) return;
  const colors = layer.colors.split(" ").map(colorOf);
  layer.rows.split("/").forEach((row, y) => {
    if (y < from) return;
    let x = 0;
    for (const [, length, key] of row.matchAll(/(\d*)(\D)/g)) {
      const end = x + Number(length || 1);
      const start = (y + lift) * chefWidth;
      if (key !== ".") pixels.fill(colors[letters.indexOf(key)], start + x, start + end);
      x = end;
    }
  });
}

/**
 * The finished chef, one color per pixel, or undefined where it is clear. The
 * first `hatLift` rows are above the chef's canvas.
 */
export function chefPixels(chef: Chef, mood: "idle" | "sweat" = "idle"): Pixels {
  const pixels: Pixels = new Array(chefWidth * tall).fill(undefined);
  const colorOf = chefColors(chef);
  const tone = chef.skin === "darkChocolate" ? "deepest" : chef.skin === "chocolate" ? "deep" : "light";
  const add = (layer?: ChefLayer, place?: { lift?: number; from?: number }) =>
    stack(pixels, layer, colorOf, place);
  add(chefArt.hairBack[chef.hairstyle], { from: crown });
  add(chefArt.body);
  add(chefArt.clothes[chef.apron]);
  add(chefArt.arms);
  add(chefArt.head);
  add(chefArt.face[tone][mood === "sweat" ? "wonder" : chef.expression]);
  add(chefArt.hairFront[chef.hairstyle], { from: crown });
  add(chefArt.clothes[chef.hat], { lift: 0 });

  const filled = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < chefWidth && y < tall && pixels[y * chefWidth + x] !== undefined;
  const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const inked = (test: (x: number, y: number) => boolean) => {
    const found = pixels.flatMap((_, at) => (test(at % chefWidth, Math.floor(at / chefWidth)) ? [at] : []));
    for (const at of found) pixels[at] = ink;
  };
  // Close one-pixel gaps between hair and ears.
  inked((x, y) => !filled(x, y) && sides.every(([a, b]) => filled(x + a, y + b)));
  // The bold outline: two pixels of ink inside the whole silhouette.
  inked((x, y) => filled(x, y) && sides.some(([a, b]) => !filled(x + a, y + b) || !filled(x + 2 * a, y + 2 * b)));
  if (mood === "sweat") add(sweat);
  return pixels;
}

/** Pixels as one path per color on the chef's canvas, joining equal runs on neighboring rows. */
export function pixelPaths(pixels: Pixels) {
  const paths = new Map<string, string>();
  const done = new Uint8Array(pixels.length);
  for (let y = 0; y < tall; y += 1) {
    for (let x = 0; x < chefWidth; x += 1) {
      const at = y * chefWidth + x;
      const fill = pixels[at];
      if (!fill || done[at]) continue;
      let width = 1;
      while (x + width < chefWidth && pixels[at + width] === fill && !done[at + width]) width += 1;
      let height = 1;
      const fits = (row: number) => {
        for (let i = 0; i < width; i += 1) if (pixels[at + row * chefWidth + i] !== fill) return false;
        return true;
      };
      while (y + height < tall && fits(height)) height += 1;
      for (let row = 0; row < height; row += 1) done.fill(1, at + row * chefWidth, at + row * chefWidth + width);
      paths.set(fill, `${paths.get(fill) ?? ""}M${x} ${y - hatLift}h${width}v${height}h-${width}z`);
    }
  }
  return [...paths].map(([fill, d]) => ({ fill, d }));
}

const drawn = new Map<string, ReturnType<typeof pixelPaths>>();

/** The chef as SVG paths. Recent looks are kept, since most screens redraw the same chef. */
export function chefPaths(chef: Chef, mood: "idle" | "sweat" = "idle") {
  const { skin, hairColor, eyeColor, hairstyle, expression, apron, hat } = chef;
  const key = [skin, hairColor, eyeColor, hairstyle, expression, apron, hat, mood].join();
  const saved = drawn.get(key);
  if (saved) return saved;
  const paths = pixelPaths(chefPixels(chef, mood));
  if (drawn.size >= 60) drawn.delete(drawn.keys().next().value!);
  drawn.set(key, paths);
  return paths;
}
