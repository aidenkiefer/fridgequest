import { ingredientSprites, ingredientSpriteKey } from "./ingredient-sprites.ts";
import type { Sprite } from "./pixel-grid.ts";
import {
  foodTemplates,
  spriteTemplates,
  type FoodTemplate,
  type SpriteTemplate,
} from "./sprite-templates.ts";
import { patterns, ramps, tint, type Pattern, type RampName } from "./sprite-tint.ts";

export type Look = readonly [
  base: SpriteTemplate,
  fill: RampName,
  pattern?: Pattern,
  cap?: RampName,
];

/** Catalog ids drawn as a shared base in their own colors. */
export const looks: Readonly<Record<string, Look>> = {
  // Spices, powders and seeds
  "baking-powder": ["jar", "white"],
  cardamom: ["jar", "green", "flecks"],
  "cayenne-pepper": ["jar", "orange", "flecks"],
  "chili-powder": ["jar", "red"],
  cinnamon: ["jar", "brown"],
  cloves: ["jar", "cocoa"],
  "coriander-seeds": ["jar", "tan", "flecks"],
  "curry-powder": ["jar", "gold"],
  "dried-mint": ["jar", "green"],
  oregano: ["jar", "forest"],
  fenugreek: ["jar", "gold", "flecks"],
  "garam-masala": ["jar", "brown", "flecks"],
  "garlic-powder": ["jar", "cream"],
  "ground-allspice": ["jar", "cocoa", "bands"],
  "ground-ginger": ["jar", "cream", "bands"],
  "ground-mahleb": ["jar", "pink"],
  "italian-seasoning": ["jar", "green", "bands"],
  "mustard-powder": ["jar", "yellow", "flecks"],
  nutmeg: ["jar", "brown", "bands"],
  paprika: ["jar", "orange"],
  "peanut-butter": ["jar", "tan"],
  "red-chilli-flakes": ["jar", "red", "flecks"],
  seeds: ["jar", "steel", "flecks"],
  "sesame-seed": ["jar", "cream", "flecks"],
  "smoked-paprika": ["jar", "crimson"],
  turmeric: ["jar", "yellow"],
  yeast: ["jar", "tan", "bands"],
  "achiote-paste": ["jar", "crimson", "bands"],
  "ginger-paste": ["jar", "yellow", "bands"],

  // Sauces, vinegars, juices and drinks
  "almond-essence": ["bottle", "tan", "plain", "brown"],
  "apple-cider-vinegar": ["bottle", "gold", "plain", "green"],
  "chilli-sauce": ["bottle", "red", "flecks", "green"],
  "dark-beer": ["bottle", "cocoa", "plain", "yellow"],
  "enchilada-sauce": ["bottle", "orange", "bands", "red"],
  "fish-sauce": ["bottle", "brown", "plain", "sky"],
  "garlic-sauce": ["bottle", "cream", "flecks", "green"],
  honey: ["bottle", "gold", "plain", "yellow"],
  hotsauce: ["bottle", "orange", "plain", "red"],
  "lemon-juice": ["bottle", "yellow", "plain", "green"],
  mayonnaise: ["bottle", "cream", "plain", "sky"],
  mustard: ["bottle", "yellow", "plain", "red"],
  "orange-juice": ["bottle", "orange", "plain", "green"],
  "oyster-sauce": ["bottle", "cocoa", "plain", "orange"],
  "red-wine": ["bottle", "grape", "plain", "cocoa"],
  "rice-vinegar": ["bottle", "white", "plain", "red"],
  sake: ["bottle", "white", "plain", "sky"],
  salsa: ["bottle", "red", "flecks", "yellow"],
  "salsa-lizano": ["bottle", "brown", "flecks", "green"],
  "sesame-seed-oil": ["bottle", "gold", "plain", "orange"],
  "tomato-ketchup": ["bottle", "red", "plain", "white"],
  "tomato-sauce": ["bottle", "crimson", "plain", "green"],
  vinegar: ["bottle", "steel", "plain", "red"],
  "white-wine": ["bottle", "lime", "plain", "cocoa"],
  "white-wine-vinegar": ["bottle", "lime", "plain", "yellow"],
  "worcestershire-sauce": ["bottle", "brown", "plain", "orange"],

  // Beans and other cans
  "black-beans": ["can", "grape", "plain", "plum"],
  chickpeas: ["can", "tan", "plain", "yellow"],
  "coconut-milk": ["can", "white", "plain", "sky"],
  corn: ["can", "yellow", "plain", "green"],
  "evaporated-milk": ["can", "cream", "plain", "red"],
  "green-olives": ["can", "forest", "plain", "lime"],
  peas: ["can", "green", "plain", "white"],
  "soya-bean": ["can", "cream", "plain", "green"],

  // Flour, grains and dry goods
  "cassava-flour": ["bag", "tan", "plain", "green"],
  "corn-flour": ["bag", "yellow", "plain", "green"],
  cornmeal: ["bag", "gold", "plain", "red"],
  cornstarch: ["bag", "sky", "plain", "sky"],
  farine: ["bag", "red", "plain", "red"],
  grits: ["bag", "cream", "flecks", "orange"],
  oats: ["bag", "tan", "flecks", "red"],
  quinoa: ["bag", "orange", "flecks", "green"],
  raisins: ["bag", "plum", "flecks", "plum"],
  "red-lentils": ["bag", "orange", "plain", "orange"],
  "rye-flour": ["bag", "brown", "plain", "brown"],
  "rye-grain": ["bag", "brown", "flecks", "brown"],
  "self-raising-flour": ["bag", "pink", "plain", "red"],
  "tempura-flour": ["bag", "crimson", "plain", "yellow"],
  "white-cornmeal": ["bag", "steel", "plain", "red"],

  // Cream and cartons
  buttermilk: ["carton", "yellow"],
  cream: ["carton", "pink"],
  "creme-fraiche": ["carton", "lime"],
  "double-cream": ["carton", "plum"],
  "heavy-cream": ["carton", "red"],
  "sour-cream": ["carton", "green"],

  // Cheese
  cheese: ["cheese", "yellow"],
  "colby-jack-cheese": ["cheese", "orange", "bands"],
  "cottage-cheese": ["cheese", "white", "flecks"],
  feta: ["cheese", "white"],
  "gouda-cheese": ["cheese", "gold"],
  "gruy-re": ["cheese", "tan"],
  "monterey-jack-cheese": ["cheese", "cream"],
  mozzarella: ["cheese", "white", "bands"],
  parmesan: ["cheese", "yellow", "flecks"],
  "queso-fresco": ["cheese", "cream", "flecks"],
  "shredded-mexican-cheese": ["cheese", "orange", "flecks"],

  // One shape, another color
  "jerusalem-artichokes": ["tuber", "cream"],
  lime: ["citrus", "green"],
  "sweet-potato": ["tuber", "orange"],

  // Herbs and leaves
  basil: ["greens", "green"],
  "bay-leaf": ["greens", "olive"],
  cilantro: ["greens", "lime"],
  dill: ["greens", "lime", "flecks"],
  lettuce: ["greens", "lime", "bands"],
  mint: ["greens", "mint"],
  mulukhiyah: ["greens", "green", "bands"],
  parsley: ["greens", "deep"],
  thyme: ["greens", "sage"],
};

/** Like Look, but on a shape only catalog foods use. Never saved, so parseLook ignores these. */
export type FoodLook = readonly [
  base: FoodTemplate,
  fill: RampName,
  pattern?: Pattern,
  cap?: RampName,
];

/** Catalog foods drawn on a Retro Diffusion batch 2 shape (foodTemplates), one color per food. */
export const foodLooks: Readonly<Record<string, FoodLook>> = {
  // Steaks and chops
  beef: ["steak", "crimson"],
  "beef-brisket": ["steak", "crimson", "bands"],
  lamb: ["steak", "red"],
  pork: ["steak", "pink"],

  // Mince on a tray
  "doner-meat": ["mince", "brown", "bands"],
  "ground-beef": ["mince", "crimson"],
  "ground-pork": ["mince", "pink"],

  // Fish fillets
  "fish-fillet": ["fillet", "pink"],
  salmon: ["fillet", "orange"],
  tuna: ["fillet", "crimson"],
  "white-fish-fillets": ["fillet", "white"],

  // Shrimp and prawns
  prawns: ["prawn", "orange"],
  "raw-king-prawns": ["prawn", "steel"],
  shrimp: ["prawn", "pink"],

  // Long onions and their cousins
  chives: ["scallion", "deep"],
  leek: ["scallion", "lime"],
  scallions: ["scallion", "green"],

  // Chillies, with the stem as the cap
  "green-chilli": ["chilli", "green", "plain", "forest"],
  "red-chilli": ["chilli", "red", "plain", "green"],

  // Long squashes, with the stem as the cap
  cucumber: ["gourd", "lime", "plain", "green"],
  "egg-plants": ["gourd", "plum", "plain", "green"],
  squash: ["gourd", "gold", "plain", "green"],
  zucchini: ["gourd", "green", "plain", "forest"],
};

/** The same food, or close enough to share its picture. */
export const sameFood: Readonly<Record<string, string>> = {
  "bay-leaves": "bay-leaf",
  "flank-steak": "beef",
  "lean-minced-beef": "ground-beef",
  "minced-pork": "ground-pork",
  "skirty-steak": "beef",
  "spring-onions": "scallions",
  "chicken-legs": "chicken",
  "chicken-thighs": "chicken",
  "chicken-wings": "chicken",
  "chilli-powder": "chili-powder",
  coriander: "cilantro",
  "cubed-feta-cheese": "feta",
  "dried-oregano": "oregano",
  farfalle: "pasta",
  "fish-stock": "broth",
  "fresh-basil": "basil",
  "freshly-chopped-parsley": "parsley",
  "full-fat-sour-cream": "sour-cream",
  "lasagne-sheets": "pasta",
  macaroni: "pasta",
  "mozzarella-balls": "mozzarella",
  "red-pepper-flakes": "red-chilli-flakes",
  "rice-noodles": "pasta",
  "rye-bread": "bread",
  "shredded-monterey-jack-cheese": "monterey-jack-cheese",
  starch: "cornstarch",
  "turmeric-powder": "turmeric",
};

/** A typed name or new catalog id still gets a likely container. First match wins. */
const guesses: readonly (readonly [RegExp, Look])[] = [
  [/\b(sauce|vinegar|syrup|juice|wine|beer|ketchup|dressing|oil|soda|marinade)$/, ["bottle", "tan"]],
  [/\b(powder|spices?|seasoning|seeds?|flakes|rub|jam|jelly|paste|spread|pickles)$/, ["jar", "tan"]],
  [/^ground (?!beef|pork|lamb|turkey|chicken|meat|coffee)/, ["jar", "tan"]],
  [/\b(flour|meal|starch|oatmeal|grains?|quinoa|couscous|lentils)$/, ["bag", "tan"]],
  [/\b(beans|chickpeas)$|^(canned|tinned) /, ["can", "tan", "plain", "green"]],
  [/\b(cheese|brie|halloumi)$/, ["cheese", "yellow"]],
  [/\b(cream|creamer|milk)$/, ["carton", "sky"]],
  [/\b(basil|parsley|mint|kale|chard|arugula|rocket|lettuce|herbs?)$/, ["greens", "green"]],
];

export type IngredientArt = {
  /** What was drawn: a sprite key, "base:fill:pattern:cap", or "unknown". */
  key: string;
  sprite: Sprite;
};

const drawn = new Map<string, IngredientArt>();

/** The text saved for a chosen look, "base:fill:pattern:cap". */
export function formatLook([base, fill, pattern = "plain", cap = "red"]: Look | FoodLook) {
  return [base, fill, pattern, cap].join(":");
}

/** Read saved or submitted text. Anything the app can't draw is null. */
export function parseLook(value: unknown): Look | null {
  if (typeof value !== "string") return null;
  const [base, fill, pattern, cap, ...rest] = value.split(":");
  const known =
    !rest.length &&
    Object.hasOwn(spriteTemplates, base) &&
    Object.hasOwn(ramps, fill ?? "") &&
    patterns.includes(pattern as Pattern) &&
    Object.hasOwn(ramps, cap ?? "");
  return known ? ([base, fill, pattern, cap] as unknown as Look) : null;
}

function draw(look: Look | FoodLook): IngredientArt {
  const [base, fill, pattern = "plain", cap = "red"] = look;
  const key = formatLook(look);
  let art = drawn.get(key);
  if (!art) {
    const template = Object.hasOwn(foodTemplates, base)
      ? foodTemplates[base as FoodTemplate]
      : spriteTemplates[base as SpriteTemplate];
    art = { key, sprite: tint(template, fill, pattern, cap) };
    drawn.set(key, art);
  }
  return art;
}

/** A likely container for a name the catalog doesn't draw. */
export function guessLook(name: string): Look | null {
  const words = name.trim().toLowerCase().replaceAll("-", " ");
  return guesses.find(([pattern]) => pattern.test(words))?.[1] ?? null;
}

/**
 * The picture for an ingredient: the look a cook chose, its own sprite, the same food's sprite, its
 * family in its own colors, a guess from the name, then the plain crate.
 */
export function ingredientArt(id?: string, name = "", look?: string | null): IngredientArt {
  const chosen = parseLook(look);
  if (chosen) return draw(chosen);
  const food = id && Object.hasOwn(sameFood, id) ? sameFood[id] : id;
  const own = ingredientSpriteKey(food);
  if (own !== "unknown") return { key: own, sprite: ingredientSprites[own] };
  if (food && Object.hasOwn(looks, food)) return draw(looks[food]);
  if (food && Object.hasOwn(foodLooks, food)) return draw(foodLooks[food]);
  const guess = guessLook(name || id || "");
  return guess ? draw(guess) : { key: "unknown", sprite: ingredientSprites.unknown };
}
