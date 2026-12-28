import {
  emptyFlavor,
  type CostTier,
  type FlavorProfile,
  type IngredientTags,
  type KitchenTag,
} from "./types.ts";

type FlavorTuple = [
  sweet: number,
  savory: number,
  salty: number,
  sour: number,
  spicy: number,
  umami: number,
];

type CatalogSeed = {
  cost: CostTier;
  flavor: FlavorTuple;
  tags: KitchenTag[];
  pairs?: string[];
  swaps?: string[];
};

const veg: KitchenTag[] = ["vegetarian", "vegan"];
const dairy: KitchenTag[] = ["vegetarian"];
const protein: KitchenTag[] = ["high-protein"];

const catalog: Record<string, CatalogSeed> = {
  apple: { cost: 1, flavor: [4, 1, 0, 2, 0, 0], tags: [...veg, "crunchy"], pairs: ["oats", "cinnamon", "cabbage"], swaps: ["banana"] },
  avocado: { cost: 2, flavor: [0, 3, 0, 0, 0, 2], tags: [...veg, "creamy"], pairs: ["lemon", "bread", "salt"], swaps: ["yogurt"] },
  banana: { cost: 1, flavor: [5, 0, 0, 0, 0, 0], tags: veg, pairs: ["oats", "peanut-butter", "yogurt"], swaps: ["apple"] },
  "bell-pepper": { cost: 1, flavor: [2, 2, 0, 0, 0, 1], tags: [...veg, "crunchy"], pairs: ["onion", "chicken", "tortillas"], swaps: ["zucchini"] },
  blueberries: { cost: 2, flavor: [4, 0, 0, 2, 0, 0], tags: veg, pairs: ["yogurt", "oats", "honey"], swaps: ["banana"] },
  broccoli: { cost: 1, flavor: [1, 2, 0, 0, 0, 2], tags: veg, pairs: ["garlic", "cheddar", "chicken"], swaps: ["spinach"] },
  cabbage: { cost: 1, flavor: [1, 2, 0, 0, 0, 1], tags: [...veg, "crunchy"], pairs: ["carrot", "vinegar", "apple"], swaps: ["spinach"] },
  carrot: { cost: 1, flavor: [3, 1, 0, 0, 0, 1], tags: [...veg, "crunchy"], pairs: ["cabbage", "cumin", "honey"], swaps: ["sweet-potato"] },
  cucumber: { cost: 1, flavor: [1, 1, 0, 1, 0, 0], tags: [...veg, "crunchy"], pairs: ["yogurt", "tomato", "vinegar"], swaps: ["cabbage"] },
  garlic: { cost: 1, flavor: [0, 3, 0, 0, 1, 3], tags: veg, pairs: ["tomato", "onion", "butter"], swaps: ["onion"] },
  lemon: { cost: 1, flavor: [1, 0, 0, 5, 0, 0], tags: veg, pairs: ["avocado", "chicken", "yogurt"], swaps: ["vinegar"] },
  mushrooms: { cost: 2, flavor: [0, 3, 0, 0, 0, 5], tags: veg, pairs: ["garlic", "butter", "soy-sauce"], swaps: ["tofu"] },
  onion: { cost: 1, flavor: [2, 3, 0, 0, 0, 2], tags: veg, pairs: ["garlic", "bell-pepper", "potato"], swaps: ["garlic"] },
  potato: { cost: 1, flavor: [1, 3, 0, 0, 0, 1], tags: veg, pairs: ["onion", "cheddar", "eggs"], swaps: ["sweet-potato"] },
  spinach: { cost: 1, flavor: [0, 2, 0, 0, 0, 2], tags: veg, pairs: ["eggs", "garlic", "chickpeas"], swaps: ["cabbage"] },
  "sweet-potato": { cost: 1, flavor: [4, 2, 0, 0, 0, 1], tags: veg, pairs: ["cumin", "black-beans", "salsa"], swaps: ["potato"] },
  tomato: { cost: 1, flavor: [2, 2, 0, 2, 0, 3], tags: veg, pairs: ["garlic", "basil", "mozzarella"], swaps: ["crushed-tomatoes"] },
  zucchini: { cost: 1, flavor: [1, 2, 0, 0, 0, 1], tags: veg, pairs: ["garlic", "eggs", "parmesan"], swaps: ["bell-pepper"] },

  butter: { cost: 2, flavor: [1, 3, 2, 0, 0, 1], tags: [...dairy, "creamy"], pairs: ["bread", "garlic", "eggs"], swaps: ["oil"] },
  cheddar: { cost: 2, flavor: [0, 3, 3, 0, 0, 3], tags: dairy, pairs: ["bread", "tomato", "potato"], swaps: ["mozzarella"] },
  milk: { cost: 1, flavor: [2, 1, 0, 0, 0, 0], tags: [...dairy, "creamy"], pairs: ["oats", "eggs", "butter"], swaps: ["coconut-milk"] },
  mozzarella: { cost: 2, flavor: [0, 2, 2, 0, 0, 2], tags: [...dairy, "creamy"], pairs: ["tomato", "basil", "tortillas"], swaps: ["cheddar"] },
  parmesan: { cost: 3, flavor: [0, 3, 4, 0, 0, 5], tags: dairy, pairs: ["pasta", "butter", "lemon"], swaps: ["cheddar"] },
  yogurt: { cost: 1, flavor: [1, 1, 0, 3, 0, 0], tags: [...dairy, "creamy"], pairs: ["honey", "cucumber", "chickpeas"], swaps: ["sour-cream"] },

  "black-beans": { cost: 1, flavor: [0, 3, 1, 0, 0, 2], tags: [...veg, "high-protein"], pairs: ["rice", "cumin", "salsa"], swaps: ["chickpeas"] },
  chicken: { cost: 2, flavor: [0, 4, 1, 0, 0, 3], tags: protein, pairs: ["broccoli", "garlic", "lemon"], swaps: ["tofu"] },
  chickpeas: { cost: 1, flavor: [1, 3, 1, 0, 0, 2], tags: [...veg, "high-protein"], pairs: ["cumin", "lemon", "spinach"], swaps: ["black-beans"] },
  eggs: { cost: 1, flavor: [0, 4, 1, 0, 0, 2], tags: [...dairy, "high-protein"], pairs: ["spinach", "cheddar", "bread"], swaps: ["tofu"] },
  "red-lentils": { cost: 1, flavor: [0, 3, 0, 0, 0, 2], tags: [...veg, "high-protein"], pairs: ["cumin", "coconut-milk", "carrot"], swaps: ["chickpeas"] },
  tofu: { cost: 2, flavor: [0, 2, 0, 0, 0, 2], tags: [...veg, "high-protein"], pairs: ["soy-sauce", "rice", "garlic"], swaps: ["chicken"] },
  tuna: { cost: 2, flavor: [0, 3, 2, 0, 0, 4], tags: protein, pairs: ["yogurt", "cucumber", "pasta"], swaps: ["chickpeas"] },

  "baking-powder": { cost: 1, flavor: [0, 0, 1, 0, 0, 0], tags: veg, pairs: ["flour", "milk"], swaps: [] },
  "black-pepper": { cost: 1, flavor: [0, 1, 0, 0, 3, 1], tags: veg, pairs: ["salt", "eggs"], swaps: ["cumin"] },
  bread: { cost: 1, flavor: [1, 2, 1, 0, 0, 1], tags: veg, pairs: ["butter", "eggs", "avocado"], swaps: ["tortillas"] },
  broth: { cost: 1, flavor: [0, 3, 2, 0, 0, 3], tags: veg, pairs: ["rice", "onion", "carrot"], swaps: ["soy-sauce"] },
  cinnamon: { cost: 1, flavor: [3, 1, 0, 0, 1, 0], tags: veg, pairs: ["apple", "oats", "sugar"], swaps: ["honey"] },
  "coconut-milk": { cost: 2, flavor: [2, 1, 0, 0, 0, 1], tags: [...veg, "creamy"], pairs: ["curry-powder", "chickpeas", "rice"], swaps: ["milk"] },
  "crushed-tomatoes": { cost: 1, flavor: [2, 2, 1, 2, 0, 3], tags: veg, pairs: ["garlic", "pasta", "onion"], swaps: ["tomato"] },
  cumin: { cost: 1, flavor: [0, 2, 0, 0, 2, 2], tags: veg, pairs: ["chickpeas", "black-beans", "sweet-potato"], swaps: ["curry-powder"] },
  "curry-powder": { cost: 1, flavor: [0, 2, 0, 0, 3, 2], tags: veg, pairs: ["coconut-milk", "chickpeas", "rice"], swaps: ["cumin"] },
  flour: { cost: 1, flavor: [1, 1, 0, 0, 0, 0], tags: veg, pairs: ["eggs", "milk", "butter"], swaps: ["oats"] },
  honey: { cost: 2, flavor: [5, 0, 0, 0, 0, 0], tags: ["vegetarian"], pairs: ["yogurt", "oats", "soy-sauce"], swaps: ["sugar"] },
  oats: { cost: 1, flavor: [1, 1, 0, 0, 0, 0], tags: veg, pairs: ["milk", "banana", "honey"], swaps: ["rice"] },
  oil: { cost: 1, flavor: [0, 1, 0, 0, 0, 0], tags: veg, pairs: ["garlic", "eggs", "potato"], swaps: ["butter"] },
  pasta: { cost: 1, flavor: [0, 2, 0, 0, 0, 1], tags: veg, pairs: ["crushed-tomatoes", "garlic", "parmesan"], swaps: ["rice"] },
  "peanut-butter": { cost: 1, flavor: [1, 2, 1, 0, 0, 2], tags: [...veg, "high-protein", "creamy"], pairs: ["banana", "bread", "honey"], swaps: ["yogurt"] },
  rice: { cost: 1, flavor: [0, 1, 0, 0, 0, 0], tags: veg, pairs: ["soy-sauce", "eggs", "black-beans"], swaps: ["pasta"] },
  salsa: { cost: 1, flavor: [1, 2, 2, 2, 3, 2], tags: veg, pairs: ["tortillas", "black-beans", "eggs"], swaps: ["crushed-tomatoes"] },
  salt: { cost: 1, flavor: [0, 0, 5, 0, 0, 1], tags: veg, pairs: ["black-pepper", "eggs"], swaps: ["soy-sauce"] },
  "soy-sauce": { cost: 1, flavor: [0, 2, 5, 0, 0, 4], tags: veg, pairs: ["rice", "tofu", "garlic"], swaps: ["salt"] },
  sugar: { cost: 1, flavor: [5, 0, 0, 0, 0, 0], tags: veg, pairs: ["cinnamon", "butter", "flour"], swaps: ["honey"] },
  tortillas: { cost: 1, flavor: [0, 2, 1, 0, 0, 0], tags: veg, pairs: ["salsa", "black-beans", "chicken"], swaps: ["bread"] },
  vinegar: { cost: 1, flavor: [0, 0, 0, 5, 0, 0], tags: veg, pairs: ["cabbage", "cucumber", "oil"], swaps: ["lemon"] },
  corn: { cost: 1, flavor: [3, 1, 0, 0, 0, 1], tags: veg, pairs: ["black-beans", "butter", "cumin"], swaps: ["peas"] },
  peas: { cost: 1, flavor: [2, 1, 0, 0, 0, 1], tags: veg, pairs: ["pasta", "butter", "rice"], swaps: ["corn"] },
};

const meat = /beef|pork|lamb|bacon|sausage|chicken|turkey|doner|steak|brisket|minced/;
const seafood = /tuna|salmon|prawn|shrimp|fish|oyster/;
const cheese = /cheese|cheddar|mozzarella|parmesan|feta|gouda|gruy|queso|jack/;
const cream = /cream|yogurt|butter|milk|buttermilk|mayo/;
const sweet = /sugar|honey|raisin|banana|apple|berry|juice|coconut|cinnamon|essence/;
const spicy = /chilli|chili|pepper-flake|cayenne|hotsauce|curry|salsa|paprika|achiote/;
const sour = /lemon|lime|vinegar|pickle|yogurt|tomato/;
const salty = /salt|soy|sauce|stock|broth|bacon|cheese|olive|fish-sauce|oyster/;
const crunchy = /cabbage|carrot|cucumber|lettuce|sprout|celery|pepper|apple|nut|seed|toast|fries/;
const leafy = /spinach|lettuce|cabbage|basil|cilantro|parsley|mint|chive|dill|kale|herb/;

export function catalogIngredientTags(
  id: string,
  name = id,
  category: string = "other",
): IngredientTags {
  const known = catalog[id];
  if (known) return expand(known);
  return expand(heuristic(id, name, category));
}

export function knownCatalogIds() {
  return Object.keys(catalog);
}

function expand(seed: CatalogSeed): IngredientTags {
  const flavor = emptyFlavor();
  flavor.sweet = seed.flavor[0];
  flavor.savory = seed.flavor[1];
  flavor.salty = seed.flavor[2];
  flavor.sour = seed.flavor[3];
  flavor.spicy = seed.flavor[4];
  flavor.umami = seed.flavor[5];
  return {
    cost: seed.cost,
    flavor,
    tags: seed.tags,
    pairs: seed.pairs ?? [],
    swaps: seed.swaps ?? [],
  };
}

function heuristic(id: string, name: string, category: string): CatalogSeed {
  const text = `${id} ${name}`.toLowerCase();
  const flavor: FlavorTuple = [0, 2, 0, 0, 0, 1];
  const tags: KitchenTag[] = [];
  let cost: CostTier = 1;

  if (sweet.test(text)) flavor[0] = 4;
  if (sour.test(text)) flavor[3] = 3;
  if (spicy.test(text)) flavor[4] = 4;
  if (salty.test(text)) flavor[2] = 4;
  if (cheese.test(text) || seafood.test(text) || meat.test(text)) flavor[5] = 4;
  if (cheese.test(text) || cream.test(text)) flavor[1] = 3;

  if (meat.test(text) || seafood.test(text) || category === "protein") {
    tags.push("high-protein");
    cost = seafood.test(text) || /lamb|steak|brisket|salmon/.test(text) ? 3 : 2;
  } else if (cheese.test(text) || category === "dairy" || cream.test(text)) {
    tags.push("vegetarian");
    if (cream.test(text)) tags.push("creamy");
    cost = cheese.test(text) ? 2 : 1;
  } else {
    tags.push("vegetarian", "vegan");
  }

  if (crunchy.test(text) || leafy.test(text) || category === "produce") {
    if (crunchy.test(text)) tags.push("crunchy");
  }
  if (/wine|beer|saffron|pine-nut|lamb|salmon/.test(text)) cost = 3;

  const pairs: string[] = [];
  const swaps: string[] = [];
  if (cheese.test(text)) {
    pairs.push("bread", "tomato");
    swaps.push("cheddar");
  }
  if (meat.test(text)) {
    pairs.push("garlic", "onion");
    swaps.push("tofu");
  }
  if (seafood.test(text)) {
    pairs.push("lemon", "rice");
    swaps.push("chickpeas");
  }
  if (leafy.test(text)) pairs.push("garlic", "lemon");
  if (spicy.test(text)) pairs.push("rice", "yogurt");
  if (id === "sour-cream" || id === "full-fat-sour-cream") swaps.push("yogurt");
  if (id === "yogurt") swaps.push("sour-cream");
  if (id === "basil" || id === "fresh-basil") pairs.push("tomato", "garlic", "mozzarella");
  if (id === "quinoa") swaps.push("rice");

  return { cost, flavor, tags: unique(tags), pairs: unique(pairs), swaps: unique(swaps) };
}

function unique<T>(values: T[]) {
  return [...new Set(values)];
}

export function flavorTuple(flavor: FlavorProfile): FlavorTuple {
  return [
    flavor.sweet,
    flavor.savory,
    flavor.salty,
    flavor.sour,
    flavor.spicy,
    flavor.umami,
  ];
}
