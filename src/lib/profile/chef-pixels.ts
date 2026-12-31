// Stacks the chef's layers into pixels. The art comes from
// art-source/chef-template; run its export-app.mjs after changing a design.
import { eyeColors, hairColors, skins, type Chef, type DrawnChef } from "./chef.ts";
import { isShiny, shinies } from "../quests/shinies.ts";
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

/**
 * One hat or apron. `fx` are loose sparks that go on last, `dye` recolors the chef's own
 * sleeves, trousers and gloves ("from>to"), and an `open` hat leaves the hair out.
 */
export type Garment = ChefLayer & { fx?: ChefLayer; dye?: string; open?: boolean };

/** A legendary mid-movement: its picture, and the sparks around it. */
export type GarmentFrame = { pixels: Pixels; fx: ChefLayer | null };

export type ChefArt = {
  body: ChefLayer;
  arms: ChefLayer;
  head: ChefLayer;
  hairBack: Partial<Record<Chef["hairstyle"], ChefLayer>>;
  hairFront: Record<Chef["hairstyle"], ChefLayer>;
  face: Record<"light" | "deep" | "deepest", Record<Chef["expression"], ChefLayer>>;
  clothes: Record<string, Garment>;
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

function chefColors({ skin, hairColor, eyeColor }: DrawnChef) {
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

export type Pixels = (string | undefined)[];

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
      if (key !== ".") {
        const color = colors[letters.indexOf(key)];
        pixels.fill(color === "-" ? undefined : color, start + x, start + end);
      }
      x = end;
    }
  });
}

const plainColor = (color: string) => color;

/** Reads "from>to from>to". */
const colorChanges = (list = "") => new Map(list.split(" ").map((change) => change.split(">") as [string, string]));

export function recolor<Layer extends ChefLayer>(layer: Layer, swap: string): Layer {
  const changes = colorChanges(swap);
  return { ...layer, colors: layer.colors.split(" ").map((color) => changes.get(color) ?? color).join(" ") };
}

/** Swaps the colors of a whole piece: its picture, its sparks, and what it dyes the chef's clothes. */
export function recolorGarment(piece: Garment, swap: string): Garment {
  const changes = colorChanges(swap);
  return {
    ...recolor(piece, swap),
    fx: piece.fx && recolor(piece.fx, swap),
    dye: piece.dye?.split(" ").map((dye) => dye.split(">")).map(([from, to]) => `${from}>${changes.get(to) ?? to}`).join(" "),
  };
}

/** The art for a hat or apron, Shinies included. */
export function garmentArt(id: string): Garment | undefined {
  return isShiny(id) ? recolorGarment(chefArt.clothes[shinies[id].shinyOf], shinies[id].swap) : chefArt.clothes[id];
}

/** Every frame of a legendary, from its still picture and the changes in public/art/chef-motion. */
export function garmentFrames(id: string, changes: readonly (readonly [ChefLayer, ChefLayer | null])[]): GarmentFrame[] {
  const still = garmentArt(id)!;
  const swap = isShiny(id) ? shinies[id].swap : "";
  const pixels: Pixels = new Array(chefWidth * chefHeight).fill(undefined);
  stack(pixels, still, plainColor, { lift: 0 });
  return [
    { pixels: [...pixels], fx: still.fx ?? null },
    ...changes.map(([change, fx]) => {
      stack(pixels, recolor(change, swap), plainColor, { lift: 0 });
      return { pixels: [...pixels], fx: fx && recolor(fx, swap) };
    }),
  ];
}

/**
 * The finished chef, one color per pixel, or undefined where it is clear. The
 * first `hatLift` rows are above the chef's canvas. `moving` swaps in one frame of a piece.
 */
export function chefPixels(
  chef: DrawnChef,
  mood: "idle" | "sweat" = "idle",
  moving: { apron?: GarmentFrame; hat?: GarmentFrame } = {},
): Pixels {
  const pixels: Pixels = new Array(chefWidth * tall).fill(undefined);
  const colorOf = chefColors(chef);
  const tone = chef.skin === "darkChocolate" ? "deepest" : chef.skin === "chocolate" ? "deep" : "light";
  const add = (layer?: ChefLayer, place?: { lift?: number; from?: number }) =>
    stack(pixels, layer, colorOf, place);
  const [apron, hat] = [garmentArt(chef.apron), chef.hat ? garmentArt(chef.hat) : undefined];
  const wear = (piece: Garment | undefined, frame: GarmentFrame | undefined, lift: number) => {
    if (!frame) return add(piece, { lift });
    frame.pixels.forEach((color, at) => {
      if (color) pixels[at + lift * chefWidth] = color;
    });
  };
  const dyes = colorChanges(apron?.dye);
  const dyed = (color: string) => colorOf(dyes.get(color) ?? color);
  const hair = { from: hat && !hat.open ? crown : 0 };

  add(chefArt.hairBack[chef.hairstyle], hair);
  stack(pixels, chefArt.body, dyed);
  wear(apron, moving.apron, hatLift);
  stack(pixels, chefArt.arms, dyed);
  add(chefArt.head);
  add(chefArt.face[tone][mood === "sweat" ? "wonder" : chef.expression]);
  add(chefArt.hairFront[chef.hairstyle], hair);
  wear(hat, moving.hat, 0);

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
  // Sparks, smoke and other loose effects sit on top of the outline.
  add((moving.apron ?? apron)?.fx ?? undefined);
  add((moving.hat ?? hat)?.fx ?? undefined, { lift: 0 });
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
export function chefPaths(chef: DrawnChef, mood: "idle" | "sweat" = "idle") {
  const { skin, hairColor, eyeColor, hairstyle, expression, apron, hat } = chef;
  const key = [skin, hairColor, eyeColor, hairstyle, expression, apron, hat, mood].join();
  const saved = drawn.get(key);
  if (saved) return saved;
  const paths = pixelPaths(chefPixels(chef, mood));
  if (drawn.size >= 60) drawn.delete(drawn.keys().next().value!);
  drawn.set(key, paths);
  return paths;
}
