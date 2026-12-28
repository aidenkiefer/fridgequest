/** TheMealDB starter-recipe import: official API only, catalog mapping, parsed measures. */

export const MEALDB_API = "https://www.themealdb.com/api/json/v1/1";
export const MEALDB_ATTRIBUTION =
  "Recipe data and imagery: TheMealDB (https://www.themealdb.com/)";

export type QuantityUnit = "count" | "g" | "ml";
export type IngredientCategory = "produce" | "dairy" | "protein" | "pantry" | "other";

export type CatalogItem = {
  id: string;
  name: string;
  category: IngredientCategory;
  unit: QuantityUnit;
};

export type MealDbMeal = {
  idMeal: string;
  strMeal: string;
  strCategory: string | null;
  strArea: string | null;
  strInstructions: string | null;
  strMealThumb: string | null;
  strSource: string | null;
  [key: string]: string | null;
};

export type ParsedLine = {
  ingredientId: string;
  quantity: number;
  unit: QuantityUnit;
  rawMeasure: string;
  catalog: CatalogItem;
};

export type CuratedRecipe = {
  id: string;
  sourceId: string;
  title: string;
  sourceUrl: string;
  imageUrl: string | null;
  attribution: string;
  ingredients: ParsedLine[];
  steps: { instruction: string; timerSeconds: number | null }[];
  newCatalog: CatalogItem[];
};

const EVERYDAY = new Set([
  "Vegetarian",
  "Chicken",
  "Pasta",
  "Breakfast",
  "Side",
  "Vegan",
  "Miscellaneous",
  "Starter",
  "Beef",
  "Seafood",
  "Pork",
  "Lamb",
]);

export const EXISTING_CATALOG: Record<string, CatalogItem> = {
  apple: { id: "apple", name: "Apple", category: "produce", unit: "count" },
  avocado: { id: "avocado", name: "Avocado", category: "produce", unit: "count" },
  banana: { id: "banana", name: "Banana", category: "produce", unit: "count" },
  "bell-pepper": { id: "bell-pepper", name: "Bell pepper", category: "produce", unit: "count" },
  blueberries: { id: "blueberries", name: "Blueberries", category: "produce", unit: "g" },
  broccoli: { id: "broccoli", name: "Broccoli", category: "produce", unit: "g" },
  cabbage: { id: "cabbage", name: "Cabbage", category: "produce", unit: "g" },
  carrot: { id: "carrot", name: "Carrot", category: "produce", unit: "count" },
  cucumber: { id: "cucumber", name: "Cucumber", category: "produce", unit: "count" },
  garlic: { id: "garlic", name: "Garlic cloves", category: "produce", unit: "count" },
  lemon: { id: "lemon", name: "Lemon", category: "produce", unit: "count" },
  mushrooms: { id: "mushrooms", name: "Mushrooms", category: "produce", unit: "g" },
  onion: { id: "onion", name: "Onion", category: "produce", unit: "count" },
  potato: { id: "potato", name: "Potato", category: "produce", unit: "count" },
  spinach: { id: "spinach", name: "Spinach", category: "produce", unit: "g" },
  "sweet-potato": { id: "sweet-potato", name: "Sweet potato", category: "produce", unit: "count" },
  tomato: { id: "tomato", name: "Tomato", category: "produce", unit: "count" },
  zucchini: { id: "zucchini", name: "Zucchini", category: "produce", unit: "count" },
  butter: { id: "butter", name: "Butter", category: "dairy", unit: "g" },
  cheddar: { id: "cheddar", name: "Cheddar cheese", category: "dairy", unit: "g" },
  milk: { id: "milk", name: "Milk", category: "dairy", unit: "ml" },
  mozzarella: { id: "mozzarella", name: "Mozzarella", category: "dairy", unit: "g" },
  parmesan: { id: "parmesan", name: "Parmesan", category: "dairy", unit: "g" },
  yogurt: { id: "yogurt", name: "Plain yogurt", category: "dairy", unit: "g" },
  "black-beans": { id: "black-beans", name: "Canned black beans (drained)", category: "protein", unit: "g" },
  chicken: { id: "chicken", name: "Boneless chicken breast", category: "protein", unit: "g" },
  chickpeas: { id: "chickpeas", name: "Canned chickpeas (drained)", category: "protein", unit: "g" },
  eggs: { id: "eggs", name: "Eggs", category: "protein", unit: "count" },
  "red-lentils": { id: "red-lentils", name: "Dry red lentils", category: "protein", unit: "g" },
  tofu: { id: "tofu", name: "Firm tofu", category: "protein", unit: "g" },
  tuna: { id: "tuna", name: "Canned tuna (drained)", category: "protein", unit: "g" },
  "baking-powder": { id: "baking-powder", name: "Baking powder", category: "pantry", unit: "g" },
  "black-pepper": { id: "black-pepper", name: "Ground black pepper", category: "pantry", unit: "g" },
  bread: { id: "bread", name: "Bread slices", category: "pantry", unit: "count" },
  broth: { id: "broth", name: "Vegetable broth", category: "pantry", unit: "ml" },
  cinnamon: { id: "cinnamon", name: "Ground cinnamon", category: "pantry", unit: "g" },
  "coconut-milk": { id: "coconut-milk", name: "Canned coconut milk", category: "pantry", unit: "ml" },
  "crushed-tomatoes": { id: "crushed-tomatoes", name: "Crushed tomatoes", category: "pantry", unit: "g" },
  cumin: { id: "cumin", name: "Ground cumin", category: "pantry", unit: "g" },
  "curry-powder": { id: "curry-powder", name: "Curry powder", category: "pantry", unit: "g" },
  flour: { id: "flour", name: "All-purpose flour", category: "pantry", unit: "g" },
  honey: { id: "honey", name: "Honey", category: "pantry", unit: "g" },
  oats: { id: "oats", name: "Rolled oats", category: "pantry", unit: "g" },
  oil: { id: "oil", name: "Cooking oil", category: "pantry", unit: "ml" },
  pasta: { id: "pasta", name: "Dry pasta", category: "pantry", unit: "g" },
  "peanut-butter": { id: "peanut-butter", name: "Peanut butter", category: "pantry", unit: "g" },
  rice: { id: "rice", name: "White rice (dry)", category: "pantry", unit: "g" },
  salsa: { id: "salsa", name: "Salsa", category: "pantry", unit: "g" },
  salt: { id: "salt", name: "Salt", category: "pantry", unit: "g" },
  "soy-sauce": { id: "soy-sauce", name: "Soy sauce", category: "pantry", unit: "ml" },
  sugar: { id: "sugar", name: "Sugar", category: "pantry", unit: "g" },
  tortillas: { id: "tortillas", name: "Flour tortillas", category: "pantry", unit: "count" },
  vinegar: { id: "vinegar", name: "Vinegar", category: "pantry", unit: "ml" },
  corn: { id: "corn", name: "Frozen corn", category: "other", unit: "g" },
  peas: { id: "peas", name: "Frozen peas", category: "other", unit: "g" },
};

const ALIASES: Record<string, string> = {
  water: "WATER",
  "cold water": "WATER",
  "warm water": "WATER",
  "hot water": "WATER",
  "boiling water": "WATER",
  ice: "WATER",
  salt: "salt",
  "kosher salt": "salt",
  "sea salt": "salt",
  pepper: "black-pepper",
  "black pepper": "black-pepper",
  "olive oil": "oil",
  "vegetable oil": "oil",
  oil: "oil",
  "peanut oil": "oil",
  "sunflower oil": "oil",
  "canola oil": "oil",
  garlic: "garlic",
  "garlic clove": "garlic",
  "garlic cloves": "garlic",
  "minced garlic": "garlic",
  onion: "onion",
  onions: "onion",
  "red onion": "onion",
  "red onions": "onion",
  "chopped onion": "onion",
  "yellow onion": "onion",
  tomato: "tomato",
  tomatoes: "tomato",
  "chopped tomatoes": "crushed-tomatoes",
  "diced tomatoes": "crushed-tomatoes",
  "tinned tomatoes": "crushed-tomatoes",
  "canned tomatoes": "crushed-tomatoes",
  "tomato puree": "crushed-tomatoes",
  "tomato paste": "crushed-tomatoes",
  potato: "potato",
  potatoes: "potato",
  "small potatoes": "potato",
  "floury potatoes": "potato",
  "sweet potato": "sweet-potato",
  "sweet potatoes": "sweet-potato",
  carrot: "carrot",
  carrots: "carrot",
  broccoli: "broccoli",
  "chinese broccoli": "broccoli",
  spinach: "spinach",
  rocket: "spinach",
  arugula: "spinach",
  mushroom: "mushrooms",
  mushrooms: "mushrooms",
  cabbage: "cabbage",
  cucumber: "cucumber",
  zucchini: "zucchini",
  courgette: "zucchini",
  "bell pepper": "bell-pepper",
  "green pepper": "bell-pepper",
  "red pepper": "bell-pepper",
  lemon: "lemon",
  apple: "apple",
  apples: "apple",
  butter: "butter",
  "salted butter": "butter",
  "unsalted butter": "butter",
  "vegan butter": "butter",
  milk: "milk",
  "semi skimmed milk": "milk",
  "skimmed milk": "milk",
  "soya milk": "milk",
  "soy milk": "milk",
  cheddar: "cheddar",
  "cheddar cheese": "cheddar",
  mozzarella: "mozzarella",
  parmesan: "parmesan",
  "parmesan cheese": "parmesan",
  "parmigiano reggiano": "parmesan",
  yogurt: "yogurt",
  yoghurt: "yogurt",
  "greek yogurt": "yogurt",
  egg: "eggs",
  eggs: "eggs",
  chicken: "chicken",
  "chicken breast": "chicken",
  "chicken breasts": "chicken",
  "black beans": "black-beans",
  chickpeas: "chickpeas",
  "red lentils": "red-lentils",
  lentils: "red-lentils",
  "green red lentils": "red-lentils",
  "brown lentils": "red-lentils",
  "french lentils": "red-lentils",
  flour: "flour",
  "plain flour": "flour",
  "all purpose flour": "flour",
  sugar: "sugar",
  "brown sugar": "sugar",
  "caster sugar": "sugar",
  honey: "honey",
  rice: "rice",
  "basmati rice": "rice",
  "brown rice": "rice",
  "white rice": "rice",
  pasta: "pasta",
  spaghetti: "pasta",
  "penne rigate": "pasta",
  penne: "pasta",
  "bowtie pasta": "pasta",
  noodles: "pasta",
  "rice stick noodles": "pasta",
  bread: "bread",
  tortillas: "tortillas",
  "corn tortillas": "tortillas",
  "flour tortillas": "tortillas",
  "soy sauce": "soy-sauce",
  "dark soy sauce": "soy-sauce",
  vinegar: "vinegar",
  "white vinegar": "vinegar",
  "balsamic vinegar": "vinegar",
  cumin: "cumin",
  "cumin seeds": "cumin",
  "ground cumin": "cumin",
  cinnamon: "cinnamon",
  "curry powder": "curry-powder",
  broth: "broth",
  "vegetable stock": "broth",
  "chicken stock": "broth",
  "beef stock": "broth",
  "vegetable broth": "broth",
  corn: "corn",
  sweetcorn: "corn",
  "sweet corn": "corn",
  peas: "peas",
};

const UNICODE_FRACTIONS: Record<string, string> = {
  "½": "1/2",
  "⅓": "1/3",
  "⅔": "2/3",
  "¼": "1/4",
  "¾": "3/4",
  "⅛": "1/8",
};

const G_PER_CUP: Record<string, number> = {
  flour: 120,
  sugar: 200,
  rice: 185,
  oats: 90,
  parmesan: 100,
  cheddar: 113,
  mozzarella: 113,
  yogurt: 245,
  honey: 340,
  butter: 227,
  "red-lentils": 190,
  corn: 165,
  peas: 145,
  "black-beans": 170,
  spinach: 30,
  mushrooms: 70,
  cabbage: 90,
  broccoli: 90,
  pasta: 100,
  salt: 273,
  cinnamon: 8,
  cumin: 6,
  "curry-powder": 6,
  "baking-powder": 110,
  "black-pepper": 7,
  quinoa: 170,
  cornstarch: 120,
  "pine-nuts": 135,
  "sesame-seed": 144,
};

const G_PER_TSP: Record<string, number> = {
  salt: 6,
  cumin: 2.1,
  cinnamon: 2.6,
  "black-pepper": 2.3,
  "curry-powder": 2.0,
  "baking-powder": 4,
  garlic: 2.8,
};

export function normalizeName(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function slugify(value: string) {
  return normalizeName(value).replace(/\s+/g, "-");
}

export function mealSourceUrl(idMeal: string) {
  return `https://www.themealdb.com/meal/${idMeal}`;
}

export function recipeUuid(idMeal: string) {
  return `b0000000-0000-4000-8000-${idMeal.padStart(12, "0")}`;
}

const COMMERCIAL_PUBLISHERS = [
  "bbcgoodfood.com",
  "bbc.co.uk",
  "allrecipes.com",
  "allrecipes.co.uk",
  "simplyrecipes.com",
  "olivemagazine.com",
  "thespruceeats.com",
  "thespruce.com",
  "delish.com",
  "geniuskitchen.com",
  "food.com",
  "theguardian.com",
  "ottolenghi.co.uk",
  "greatbritishchefs.com",
  "goodtoknow.co.uk",
  "nytimes.com",
  "deliciousmagazine.co.uk",
  "delicious.com.au",
  "seriouseats.com",
  "telegraph.co.uk",
  "thehappyfoodie.co.uk",
  "tesco.com",
  "rivercottage.net",
  "bonappetit.com",
  "epicurious.com",
  "skinnytaste.com",
  "tablespoon.com",
  "tasty.co",
  "dailymail.co.uk",
  "tasteatlas.com",
  "homestylemag.co.uk",
  "recipetineats.com",
  "saveur.com",
  "joyofbaking.com",
  "thekitchn.com",
  "sainsburysmagazine.co.uk",
  "tasteofhome.com",
  "ricardocuisine.com",
  "natashaskitchen.com",
  "sanjeevkapoor.com",
  "instagram.com",
  "youtube.com",
  "cookpad.com",
  "munchery.com",
  "facebook.com",
  "tiktok.com",
];

function sourceHost(source: string) {
  try {
    return new URL(source).hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
  } catch {
    return "";
  }
}

/** Skip commercial publishers, aggregators, and social reposts. Empty or independent sources stay eligible. */
export function rightsAreClear(meal: Pick<MealDbMeal, "strSource">) {
  const source = meal.strSource?.trim() ?? "";
  if (!source) return true;
  const host = sourceHost(source);
  if (!host) return false;
  if (host.includes("themealdb.com")) return true;
  return !COMMERCIAL_PUBLISHERS.some((publisher) => host === publisher || host.endsWith(`.${publisher}`));
}

export function isEverydayMeal(meal: Pick<MealDbMeal, "strCategory" | "strMeal" | "strInstructions">) {
  const category = meal.strCategory ?? "";
  if (!EVERYDAY.has(category)) return false;
  const title = meal.strMeal.toLowerCase();
  if (title.includes("cake") || title.includes("pudding") || title.includes("tart")) return false;
  if (/\b(jam|pickle|pickled|frog legs?|achiote oil)\b/.test(title)) return false;
  if (/\boil\b/.test(title) && !/\b(chicken|beef|pork|fish|salad|soup|pasta)\b/.test(title)) return false;
  const instructions = meal.strInstructions?.trim() ?? "";
  return instructions.length >= 80 && instructions.toLowerCase() !== "make and enjoy";
}

function stripPrefixes(name: string) {
  return name.replace(
    /^(fresh|dried|chopped|minced|sliced|grated|ground|large|small|diced|lean|raw|hot|shredded|cubed|cooked|king|boneless|free range)\s+/g,
    "",
  );
}

export function mapIngredientName(
  name: string,
  measure = "",
): { id: string; catalog?: CatalogItem } | { id: "WATER" } | null {
  const raw = normalizeName(name);
  const measureName = normalizeName(measure);
  if (raw === "pepper" || raw === "peppers") {
    if (/\b(red|green|yellow|bell)\b/.test(measureName) || /\bpepper\b/.test(raw) && /\b(red|green)\b/.test(normalizeName(name + " " + measure))) {
      return { id: "bell-pepper", catalog: EXISTING_CATALOG["bell-pepper"] };
    }
    if (/\b(pinch|tsp|teaspoon|taste)\b/.test(measureName) || measureName === "") {
      return { id: "black-pepper", catalog: EXISTING_CATALOG["black-pepper"] };
    }
  }
  if ((raw === "tomatoes" || raw === "tomato") && /\b(can|tin|g|kg|oz|lb)\b/.test(measureName)) {
    return { id: "crushed-tomatoes", catalog: EXISTING_CATALOG["crushed-tomatoes"] };
  }

  const candidates = [raw, stripPrefixes(raw), stripPrefixes(stripPrefixes(raw))];
  for (const candidate of candidates) {
    const alias = ALIASES[candidate];
    if (alias === "WATER") return { id: "WATER" };
    if (alias) return { id: alias, catalog: EXISTING_CATALOG[alias] };
  }
  return null;
}

export function inferCatalogItem(name: string): CatalogItem {
  const n = normalizeName(name);
  const id = slugify(name);
  let unit: QuantityUnit = "g";
  let category: IngredientCategory = "other";
  if (/(sauce|oil|milk|cream|wine|stock|vinegar|juice|extract|sake|ketchup)/.test(n)) {
    unit = "ml";
    category = "pantry";
  } else if (/(lime|chilli|chili|scallion|spring onion|leek|lettuce|celery|squash|rocket)/.test(n) && !/(powder|flake|sauce)/.test(n)) {
    unit = "count";
    category = "produce";
  } else if (/(beef|pork|lamb|salmon|fish|prawn|bacon|chicken|goat|doner|meat)/.test(n)) {
    unit = "g";
    category = "protein";
  } else if (/(cheese|cream|butter|yogurt|yoghurt)/.test(n)) {
    unit = n.includes("cream") && !n.includes("cheese") ? "ml" : "g";
    category = "dairy";
  } else if (/(powder|spice|seed|masala|thyme|parsley|mint|basil|oregano|coriander|nutmeg|paprika|cumin|herb|seasoning|flake)/.test(n)) {
    unit = "g";
    category = "pantry";
  } else if (/(bay leaf|bay leaves)/.test(n)) {
    unit = "count";
    category = "pantry";
  } else if (/(basil|parsley|cilantro|mint|dill|chives|coriander|rocket|herb)/.test(n)) {
    unit = "g";
    category = "produce";
  } else if (/(pastry|sheet|tortilla)/.test(n)) {
    unit = "count";
    category = "pantry";
  } else if (/(flour|sugar|rice|quinoa|oat|lentil|bean|corn|starch)/.test(n)) {
    unit = "g";
    category = "pantry";
  }
  const pretty = name.trim().replace(/\s+/g, " ");
  return { id, name: pretty.charAt(0).toUpperCase() + pretty.slice(1), category, unit };
}

function parseFractionToken(token: string) {
  const mixed = token.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  const frac = token.match(/^(\d+)\/(\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const num = Number(token);
  return Number.isFinite(num) ? num : null;
}

export function parseMeasureNumber(raw: string) {
  let text = raw.trim();
  for (const [glyph, ascii] of Object.entries(UNICODE_FRACTIONS)) {
    text = text.replaceAll(glyph, ` ${ascii} `);
  }
  text = text.replace(/(\d)([a-zA-Z])/g, "$1 $2").replace(/\s+/g, " ").trim();
  const metric = text.match(/(\d+(?:\.\d+)?)\s*(kg|g|ml)\b/i);
  if (metric && /\/|lb|oz/i.test(raw) === false) {
    return Number(metric[1]);
  }
  const lead = text.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)/);
  if (lead) return parseFractionToken(lead[1]);
  const any = text.match(/(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)/);
  return any ? parseFractionToken(any[1]) : null;
}

export function detectMeasureUnit(raw: string) {
  const text = raw
    .trim()
    .replace(/(\d)([a-zA-Z])/g, "$1 $2")
    .toLowerCase();
  if (/\bkg\b/.test(text)) return "kg";
  if (/\bml\b/.test(text)) return "ml";
  if (/\b(litres?|liters?)\b/.test(text)) return "l";
  if (/\b(grams?|g)\b/.test(text) && !/\bkg\b/.test(text)) return "g";
  if (/\b(tablespoons?|tbs|tbsp)\b/.test(text)) return "tbsp";
  if (/\b(teaspoons?|tsp)\b/.test(text)) return "tsp";
  if (/\bcups?\b/.test(text)) return "cup";
  if (/\b(pounds?|lbs?)\b/.test(text)) return "lb";
  if (/\b(ounces?|oz)\b/.test(text)) return "oz";
  if (/\bcloves?\b/.test(text)) return "clove";
  if (/\bslices?\b/.test(text)) return "slice";
  if (/\b(cans?|tins?)\b/.test(text)) return "can";
  if (/\bheads?\b/.test(text)) return "head";
  if (/\bpackets?\b/.test(text)) return "packet";
  if (/\bpinch\b/.test(text)) return "pinch";
  if (/\bto taste\b/.test(text)) return "taste";
  if (/\bsprinkl/.test(text) || /\bsprink/.test(text)) return "sprinkle";
  if (/\bhandful\b/.test(text)) return "handful";
  if (/\btopping\b/.test(text)) return "topping";
  if (/\bgrating\b/.test(text)) return "grating";
  if (/\bjuice\b/.test(text)) return "juice";
  if (/\bzest\b/.test(text)) return "zest";
  if (/\bleaves\b/.test(text)) return "leaf";
  if (/\bsprigs?\b/.test(text)) return "sprig";
  if (/\bsticks?\b/.test(text)) return "stick";
  return null;
}

function roundQty(value: number) {
  return Math.round(value * 10000) / 10000;
}

function spiceGrams(id: string, qty: number, unit: "tsp" | "tbsp") {
  const tsp = unit === "tbsp" ? qty * 3 : qty;
  const per = G_PER_TSP[id] ?? 2.5;
  return tsp * per;
}

export function convertMeasure(
  catalog: CatalogItem,
  rawMeasure: string,
): { quantity: number; unit: QuantityUnit } | null {
  const raw = rawMeasure.trim();
  if (!raw) {
    if (catalog.id === "salt") return { quantity: 1, unit: "g" };
    if (catalog.id === "black-pepper") return { quantity: 0.5, unit: "g" };
    if (catalog.id === "bay-leaf" || catalog.id.includes("bay-leaf")) return { quantity: 1, unit: "count" };
    return null;
  }
  if (/^(chopped|sliced|diced|minced|fresh|dried|to serve)?$/i.test(raw) && catalog.unit === "g") {
    return { quantity: 10, unit: "g" };
  }

  const metricG = raw.match(/(\d+(?:\.\d+)?)\s*kg\b/i);
  if (metricG && catalog.unit === "g") {
    return { quantity: roundQty(Number(metricG[1]) * 1000), unit: "g" };
  }
  const grams = raw.match(/(\d+(?:\.\d+)?)\s*g\b/i);
  if (grams && catalog.unit === "g" && !/\bkg\b/i.test(raw)) {
    return { quantity: roundQty(Number(grams[1])), unit: "g" };
  }
  if (grams && catalog.id === "potato") {
    return { quantity: Math.max(1, Math.round(Number(grams[1]) / 170)), unit: "count" };
  }
  const ml = raw.match(/(\d+(?:\.\d+)?)\s*ml\b/i);
  if (ml && catalog.unit === "ml") {
    return { quantity: roundQty(Number(ml[1])), unit: "ml" };
  }

  const qty = parseMeasureNumber(raw);
  const unit = detectMeasureUnit(raw);

  if (catalog.id === "lemon" && (unit === "juice" || unit === "zest" || /juice|zest/i.test(raw))) {
    return { quantity: /half/i.test(raw) ? 0.5 : 1, unit: "count" };
  }

  if (unit === "pinch" || unit === "taste" || unit === "sprinkle" || unit === "handful" || unit === "topping" || unit === "grating") {
    if (catalog.id === "salt") return { quantity: 1, unit: "g" };
    if (catalog.id === "black-pepper") return { quantity: 0.5, unit: "g" };
    if (catalog.id === "parmesan") return { quantity: 10, unit: "g" };
    if (catalog.unit === "g") return { quantity: unit === "handful" ? 10 : 1, unit: "g" };
    if (catalog.unit === "ml") return { quantity: 15, unit: "ml" };
    return null;
  }

  if (qty == null) {
    if (catalog.id === "rice") return { quantity: 150, unit: "g" };
    return null;
  }

  if (unit == null) {
    if (catalog.unit === "count") return { quantity: roundQty(qty), unit: "count" };
    if (catalog.id === "chicken") return { quantity: roundQty(qty * (qty <= 8 ? 225 : 1)), unit: "g" };
    if (catalog.id === "broccoli") return { quantity: roundQty(qty * 300), unit: "g" };
    if (catalog.id === "cabbage") return { quantity: roundQty(qty * 900), unit: "g" };
    if (catalog.id === "pork" || catalog.id === "ground-beef") {
      return { quantity: roundQty(qty * 225), unit: "g" };
    }
    if (catalog.unit === "g" && catalog.category === "protein") {
      return { quantity: roundQty(qty * 200), unit: "g" };
    }
    if (catalog.id === "broth" && qty <= 8) return { quantity: roundQty(qty * 240), unit: "ml" };
    if (catalog.id === "soy-sauce" && qty <= 8) return { quantity: roundQty(qty * 15), unit: "ml" };
    if (catalog.unit === "g" && qty <= 4 && (catalog.category === "pantry" || catalog.id.includes("powder"))) {
      return { quantity: roundQty(spiceGrams(catalog.id, qty, "tsp")), unit: "g" };
    }
    return null;
  }

  if (unit === "clove" && catalog.id === "garlic") return { quantity: roundQty(qty), unit: "count" };
  if ((unit === "slice" || unit === "leaf" || unit === "sprig" || unit === "stick" || unit === "head") && catalog.unit === "count") {
    return { quantity: roundQty(qty), unit: "count" };
  }
  if (unit === "head" && catalog.id === "broccoli") return { quantity: roundQty(qty * 300), unit: "g" };
  if (unit === "head" && catalog.id === "cabbage") return { quantity: roundQty(qty * 900), unit: "g" };
  if (unit === "g" && catalog.unit === "g") return { quantity: roundQty(qty), unit: "g" };
  if (unit === "kg" && catalog.unit === "g") return { quantity: roundQty(qty * 1000), unit: "g" };
  if (unit === "ml" && catalog.unit === "ml") return { quantity: roundQty(qty), unit: "ml" };
  if (unit === "l" && catalog.unit === "ml") return { quantity: roundQty(qty * 1000), unit: "ml" };
  if ((unit === "tsp" || unit === "tbsp") && catalog.id.includes("bay-leaf")) {
    return { quantity: Math.max(1, Math.round(qty)), unit: "count" };
  }
  if (unit === "leaf" && catalog.unit === "g") {
    return { quantity: roundQty(qty * 0.5), unit: "g" };
  }
  if (unit === "lb") {
    const g = qty * 453.592;
    if (catalog.unit === "g") return { quantity: roundQty(g), unit: "g" };
    if (catalog.id === "potato") return { quantity: Math.max(1, Math.round(g / 170)), unit: "count" };
    return null;
  }
  if (unit === "oz") {
    if (catalog.unit === "g") return { quantity: roundQty(qty * 28.3495), unit: "g" };
    if (catalog.unit === "ml") return { quantity: roundQty(qty * 29.5735), unit: "ml" };
    if (catalog.id === "carrot") return { quantity: Math.max(1, Math.round((qty * 28.3495) / 60)), unit: "count" };
    return null;
  }
  if (unit === "tsp" || unit === "tbsp" || unit === "cup") {
    const mlAmount = qty * (unit === "cup" ? 240 : unit === "tbsp" ? 15 : 5);
    if (catalog.unit === "ml") return { quantity: roundQty(mlAmount), unit: "ml" };
    if (catalog.id === "garlic" && (unit === "tsp" || unit === "tbsp")) {
      return { quantity: roundQty(unit === "tbsp" ? qty * 3 : qty), unit: "count" };
    }
    if (catalog.id === "onion" && unit === "tbsp") {
      return { quantity: roundQty(qty / 16), unit: "count" };
    }
    if (catalog.id === "onion" && unit === "cup") {
      return { quantity: roundQty(qty), unit: "count" };
    }
    if (catalog.unit === "g") {
      if (unit === "tsp" || unit === "tbsp") {
        if (catalog.category === "pantry" || G_PER_TSP[catalog.id] || catalog.id.includes("powder") || catalog.id.includes("seed")) {
          return { quantity: roundQty(spiceGrams(catalog.id, qty, unit)), unit: "g" };
        }
        const cupG = G_PER_CUP[catalog.id];
        if (cupG) return { quantity: roundQty((mlAmount / 240) * cupG), unit: "g" };
        return { quantity: roundQty(spiceGrams(catalog.id, qty, unit)), unit: "g" };
      }
      const cupG = G_PER_CUP[catalog.id] ?? (catalog.category === "dairy" ? 113 : catalog.category === "protein" ? 140 : 120);
      return { quantity: roundQty(qty * cupG), unit: "g" };
    }
  }
  if (unit === "can") {
    const embedded = raw.match(/(\d+(?:\.\d+)?)\s*g\b/i);
    if (embedded && catalog.unit === "g") return { quantity: roundQty(Number(embedded[1]) * qty), unit: "g" };
    if (catalog.unit === "g") return { quantity: roundQty(qty * 400), unit: "g" };
    if (catalog.unit === "ml") return { quantity: roundQty(qty * 400), unit: "ml" };
  }
  if (unit === "packet") {
    if (catalog.unit === "g") return { quantity: roundQty(qty * 85), unit: "g" };
    if (catalog.unit === "count") return { quantity: roundQty(qty), unit: "count" };
    return null;
  }
  if (unit === "slice" && catalog.unit === "g") {
    return { quantity: roundQty(qty * 20), unit: "g" };
  }
  return null;
}

function isJunkStep(part: string) {
  return (
    /^\d+$/.test(part) ||
    /^(instructions?|method|steps?|directions?)$/i.test(part) ||
    /^serves?\s+\d+/i.test(part) ||
    /^\d+\s+servings?$/i.test(part)
  );
}

export function splitInstructions(instructions: string) {
  const cleaned = instructions.replace(/\r/g, "\n").replace(/\u00a0/g, " ").trim();
  let parts = cleaned
    .split(/\n+/)
    .map((part) => part.replace(/^\s*(?:step\s*)?\d+[\).\:-]?\s*/i, "").trim())
    .filter((part) => part && !isJunkStep(part));
  if (parts.length <= 1) {
    parts = cleaned
      .split(/(?=\b(?:step\s*)?\d+[\).\:]\s+)/i)
      .map((part) => part.replace(/^\s*(?:step\s*)?\d+[\).\:-]?\s*/i, "").trim())
      .filter((part) => part && !isJunkStep(part));
  }
  if (parts.length === 1 && cleaned.length > 280) {
    parts = cleaned
      .split(/(?<=\.)\s+(?=[A-Z])/)
      .map((part) => part.trim())
      .filter((part) => part && !isJunkStep(part));
  }
  return parts.slice(0, 100).map((instruction) => {
    const timer = instruction.match(/\b(\d+)\s*(minutes?|mins?)\b/i);
    const seconds = timer ? Number(timer[1]) * 60 : null;
    return {
      instruction,
      timerSeconds: seconds && seconds > 0 && seconds <= 14400 ? seconds : null,
    };
  });
}

export function mealIngredients(meal: MealDbMeal) {
  const lines: { name: string; measure: string }[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`]?.trim() ?? "";
    const measure = meal[`strMeasure${i}`]?.trim() ?? "";
    if (name) lines.push({ name, measure });
  }
  return lines;
}

export function curateMeal(meal: MealDbMeal): CuratedRecipe | { skip: string } {
  if (!rightsAreClear(meal)) return { skip: "unclear publisher rights" };
  if (!isEverydayMeal(meal)) return { skip: "not an everyday recipe with complete instructions" };

  const catalog = { ...EXISTING_CATALOG };
  const newCatalog: CatalogItem[] = [];
  const merged = new Map<string, ParsedLine>();

  for (const line of mealIngredients(meal)) {
    const mapped = mapIngredientName(line.name, line.measure);
    if (mapped?.id === "WATER") continue;
    let item: CatalogItem;
    if (mapped && "catalog" in mapped && mapped.catalog) {
      item = mapped.catalog;
    } else if (mapped && catalog[mapped.id]) {
      item = catalog[mapped.id];
    } else {
      item = inferCatalogItem(line.name);
      if (!catalog[item.id]) {
        catalog[item.id] = item;
        newCatalog.push(item);
      } else {
        item = catalog[item.id];
      }
    }
    const converted = convertMeasure(item, line.measure);
    if (!converted || !(converted.quantity > 0) || converted.unit !== item.unit) {
      return { skip: `could not parse ${line.name} [${line.measure || "blank"}]` };
    }
    const prior = merged.get(item.id);
    if (prior) {
      prior.quantity = roundQty(prior.quantity + converted.quantity);
      prior.rawMeasure = `${prior.rawMeasure}; ${line.measure || line.name}`;
    } else {
      merged.set(item.id, {
        ingredientId: item.id,
        quantity: converted.quantity,
        unit: converted.unit,
        rawMeasure: line.measure || line.name,
        catalog: item,
      });
    }
  }

  const ingredients = [...merged.values()];
  if (!ingredients.length) return { skip: "no mapped ingredients" };
  const steps = splitInstructions(meal.strInstructions ?? "");
  if (!steps.length) return { skip: "no instructions" };

  return {
    id: recipeUuid(meal.idMeal),
    sourceId: meal.idMeal,
    title: meal.strMeal.trim(),
    sourceUrl: mealSourceUrl(meal.idMeal),
    imageUrl: meal.strMealThumb?.trim() || null,
    attribution: MEALDB_ATTRIBUTION,
    ingredients,
    steps,
    newCatalog,
  };
}

function sqlString(value: string) {
  return `'${value.replace(/'/g, "''")}'`;
}

export function curatedRecipesToSql(recipes: CuratedRecipe[]) {
  const catalog = new Map<string, CatalogItem>();
  for (const recipe of recipes) {
    for (const item of recipe.newCatalog) catalog.set(item.id, item);
  }
  const lines = [
    "-- TheMealDB starter recipes imported from the official API.",
    "-- Commercial publisher, aggregator, and social URLs were skipped. Credit: TheMealDB.",
  ];
  if (catalog.size) {
    lines.push(
      "insert into public.ingredients (id, name, category, icon_key, default_unit)",
      "values",
      [...catalog.values()]
        .map(
          (item) =>
            `  (${sqlString(item.id)}, ${sqlString(item.name)}, '${item.category}', ${sqlString(item.id)}, '${item.unit}')`,
        )
        .join(",\n") + "\non conflict (id) do nothing;",
      "",
    );
  }
  for (const recipe of recipes) {
    lines.push(
      `insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)`,
      `values (${sqlString(recipe.id)}::uuid, null, ${sqlString(recipe.title)}, 'themealdb', ${sqlString(recipe.sourceId)}, ${sqlString(recipe.sourceUrl)}, ${sqlString(recipe.attribution)}, ${recipe.imageUrl ? sqlString(recipe.imageUrl) : "null"})`,
      `on conflict (source, source_id) do nothing;`,
    );
    lines.push(
      `insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)`,
      `select ${sqlString(recipe.id)}::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure`,
      `from (values`,
      recipe.ingredients
        .map(
          (line, index) =>
            `  (${index + 1}, ${sqlString(line.ingredientId)}, ${line.quantity}::numeric, '${line.unit}', ${sqlString(line.rawMeasure)})`,
        )
        .join(",\n"),
      `) as v(position, ingredient_id, quantity, unit, raw_measure)`,
      `where exists (select 1 from public.recipes where id = ${sqlString(recipe.id)}::uuid and source = 'themealdb')`,
      `  and not exists (select 1 from public.recipe_ingredients where recipe_id = ${sqlString(recipe.id)}::uuid);`,
    );
    lines.push(
      `insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)`,
      `select ${sqlString(recipe.id)}::uuid, v.position, v.instruction, v.timer_seconds`,
      `from (values`,
      recipe.steps
        .map(
          (step, index) =>
            `  (${index + 1}, ${sqlString(step.instruction)}, ${step.timerSeconds == null ? "null::integer" : `${step.timerSeconds}::integer`})`,
        )
        .join(",\n"),
      `) as v(position, instruction, timer_seconds)`,
      `where exists (select 1 from public.recipes where id = ${sqlString(recipe.id)}::uuid and source = 'themealdb')`,
      `  and not exists (select 1 from public.recipe_steps where recipe_id = ${sqlString(recipe.id)}::uuid);`,
      "",
    );
  }
  return lines.join("\n");
}

async function fetchJson(url: string) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const response = await fetch(url);
    if (response.status === 429) {
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
      continue;
    }
    if (!response.ok) throw new Error(`TheMealDB request failed: ${response.status} ${url}`);
    return response.json() as Promise<{ meals: MealDbMeal[] | null }>;
  }
  throw new Error(`TheMealDB request failed: 429 ${url}`);
}

export async function fetchAllMeals() {
  const meals: MealDbMeal[] = [];
  const seen = new Set<string>();
  for (const letter of "abcdefghijklmnopqrstuvwxyz") {
    const data = await fetchJson(`${MEALDB_API}/search.php?f=${letter}`);
    for (const meal of data.meals ?? []) {
      if (seen.has(meal.idMeal)) continue;
      seen.add(meal.idMeal);
      meals.push(meal);
    }
  }
  return meals;
}

export async function lookupMeal(idMeal: string) {
  const data = await fetchJson(`${MEALDB_API}/lookup.php?i=${encodeURIComponent(idMeal)}`);
  return data.meals?.[0] ?? null;
}

export async function importEverydayRecipes(limit = 100) {
  const listed = await fetchAllMeals();
  const curated: CuratedRecipe[] = [];
  const skipped: { id: string; title: string; reason: string }[] = [];
  const ranked = [...listed].sort((a, b) => {
    const aClear = a.strSource?.trim() ? 1 : 0;
    const bClear = b.strSource?.trim() ? 1 : 0;
    return aClear - bClear;
  });
  for (const summary of ranked) {
    if (curated.length >= limit) break;
    if (!rightsAreClear(summary) || !isEverydayMeal(summary)) {
      skipped.push({
        id: summary.idMeal,
        title: summary.strMeal,
        reason: rightsAreClear(summary) ? "not everyday" : "unclear publisher rights",
      });
      continue;
    }
    // search.php?f= already returns the full meal record from the official API.
    const meal = summary.strInstructions ? summary : ((await lookupMeal(summary.idMeal)) ?? summary);
    const result = curateMeal(meal);
    if ("skip" in result) skipped.push({ id: meal.idMeal, title: meal.strMeal, reason: result.skip });
    else curated.push(result);
  }
  return { curated, skipped, listed: listed.length };
}
