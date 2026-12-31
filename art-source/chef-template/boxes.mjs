// The twelve themed loot boxes, and the rarity every piece has. The
// database holds a copy, so a change here needs a migration too. The tests compare them.
import { CLASSIC_DESIGNS } from "./classics.mjs";
import { PIECES } from "./pieces.mjs";
import { COSTUME_SETS } from "./sets/index.mjs";
import { LEGENDS } from "./sets/legends.mjs";

export const ODDS = { common: 25, uncommon: 55, rare: 12.5, legendary: 7.5 };
export const RARITIES = Object.keys(ODDS);

/**
 * `set` is the new costume set at the heart of the box. `joins` are pieces already in the
 * game that fit the theme. `colors` pick the plain clothes. `guests` are outfits that leave
 * their own set because they fit here better.
 */
const PLAN = [
  { id: "castle", name: "Castle Box", set: "Royal Guard", joins: ["Lace Knotted Kerchief", "Tuxedo Apron"], colors: ["Burgundy", "Iron"] },
  { id: "space", name: "Outer Space Box", set: "Space Explorer", joins: ["Arcade Beanie", "Arcade Apron", "Sunset Rodeo Hat", "Sunset Drive Apron", "Midnight Snack Mushroom Cap", "Midnight Snack Overalls"], colors: ["Blueberry Big dots", "Navy", "Slate"] },
  { id: "laboratory", name: "Laboratory Box", set: "Mad Scientist", joins: ["Hazard Bandana", "Hazard Grill Apron", "Copper Colander", "Spaghetti Colander"], colors: ["Mint Dots", "Teal", "Bone"] },
  { id: "ancient", name: "Ancient Kingdoms Box", set: "Ancient Kingdoms", joins: ["Iron Horned Helmet", "Blacksmith Apron", "Six-Pack Apron", "Lava Horned Helmet", "Lava Forge Apron"], colors: ["Cocoa", "Rust", "Mustard"] },
  { id: "odd-jobs", name: "Odd Jobs Box", set: "Odd Jobs", joins: ["Lumberjack Beanie", "Lumberjack Vest", "Smokehouse Cap", "Leather Rodeo Hat", "Rib Rack Apron", "Race Day Overalls", "Road Hog Vest", "Pitmaster Apron"], colors: ["Tangerine Big dots", "Denim", "Charcoal", "Tangerine"] },
  { id: "jungle", name: "Jungle Box", set: "Jungle Explorer", joins: ["Broccoli Camo Overalls", "Koi Pond Stockpot Helmet", "Koi Pond Market Pocket Apron"], colors: ["Basil", "Olive", "Mint Plain"] },
  { id: "mystic", name: "Mystic Box", set: "Mystical", joins: ["Herb Garden Beret", "Carrot Patch Overalls"], colors: ["Plum", "Mint Stripes"] },
  { id: "haunted", name: "Haunted Kitchen Box", set: "Haunted Kitchen", joins: ["Button Mushroom Cap", "Cat Paw Market Pocket Apron", "Bone Broth Bandana"], colors: ["Cream Stripes", "Cream Cat", "Slate", "Charcoal", "Plum"] },
  { id: "beach", name: "Beach Day Box", set: "Beach Day", joins: ["Hibiscus Tropical Shirt", "Pineapple Tropical Shirt", "Palm Tropical Shirt", "Flamingo Tropical Shirt", "Duck Ring", "Coconut Top", "Watermelon Mushroom Cap", "Watermelon Ruffle Cafe Apron", "Snorkel Set"], colors: ["Sky Plain", "Cream Sky trim", "Melon", "Ribbon"] },
  { id: "deep-sea", name: "Deep Sea Box", set: "Deep Sea", guests: ["Fisher’s Sou’wester", "Fisher’s Slicker"], joins: ["Catch of the Day Cap", "Shark Bite Hood", "Kraken Overalls"], colors: ["Sky Stripes", "Sky Dots", "Sky Gingham", "Sky"] },
  { id: "breakfast", name: "Breakfast Box", set: "Breakfast Club", guests: ["Fry Cook’s Paper Hat", "Fry Cook’s Uniform"], joins: ["Sunny-Side Beret", "Steel Stockpot Helmet", "Retro Diner Cap", "Retro Diner Apron", "Butter Pat Stockpot Helmet", "Honey Drip Sunny-Side Beret", "Honey Drip Ruffle Cafe Apron"], colors: ["Lemon", "Cream Gingham", "Baker", "Gingham"] },
  { id: "sweets", name: "Sweet Tooth Box", set: "Sweet Tooth", joins: ["Strawberry Patch Hat", "Strawberry Patch Market Pocket Apron", "Citrus Slice Beret", "Citrus Slice Stitch Pocket Apron", "Heart Patch Stitch Pocket Apron", "Bunting Stitch Pocket Apron", "Cupcake Cap"], colors: ["Berry", "Strawberry"] },
];

// ---- the audit ------------------------------------------------------------
// Plain colors and repeating patterns are Common. A theme starts at Uncommon. Rare needs a
// shape or detail of its own, and Legendary is a showpiece.
const PATTERN = /dots|gingham|stripes|breton|picnic|diagonal|argyle|houndstooth|plain|sky trim/i;
const THEMED_COMMONS = ["Blacksmith Apron", "Button Mushroom Cap", "Copper Colander", "Iron Horned Helmet", "Leather Rodeo Hat", "Steel Stockpot Helmet", "Sunny-Side Beret"];
const PRINTED_RARES = ["Bone Broth Bandana", "Broccoli Camo Overalls", "Bunting Stitch Pocket Apron", "Carrot Patch Overalls", "Cat Paw Market Pocket Apron", "Catch of the Day Cap", "Citrus Slice Beret", "Citrus Slice Stitch Pocket Apron", "Coconut Top", "Duck Ring", "Heart Patch Stitch Pocket Apron", "Herb Garden Beret", "Lace Knotted Kerchief", "Smokehouse Cap", "Strawberry Patch Hat", "Strawberry Patch Market Pocket Apron", "Sunset Drive Apron", "Sunset Rodeo Hat", "Watermelon Mushroom Cap", "Watermelon Ruffle Cafe Apron"];
const auditedRarity = ({ name, rarity = "common" }) => {
  if (THEMED_COMMONS.includes(name) || PRINTED_RARES.includes(name)) return "uncommon";
  return rarity === "uncommon" && PATTERN.test(name) ? "common" : rarity;
};

// The first clothes in the game keep their names in the app, so they are listed here too.
const FIRST = { strawberry: "Strawberry apron", mint: "Mint apron", gingham: "Gingham apron", cocoa: "Cocoa apron", berry: "Berry chef hat", "mint-toque": "Mint chef hat", baker: "Baker cap", bandana: "Kitchen bandana" };
// The first legendaries have new art. One of them also gained a hat.
const redrawn = new Map(LEGENDS.map((piece) => [piece.name, piece]));
const today = [...CLASSIC_DESIGNS.filter(({ slug }) => FIRST[slug]).map((piece) => ({ ...piece, name: FIRST[piece.slug] })), ...PIECES];
/** Every hat and apron in the game today but the two starters, with `was` (rarity now) and `rarity` (planned). */
export const EXISTING = today.map((piece) => ({ ...piece, ...redrawn.get(piece.name), slug: piece.slug, was: piece.rarity ?? "common", rarity: auditedRarity(piece) }));
export const NEW = [
  ...Object.entries(COSTUME_SETS).flatMap(([set, pieces]) => pieces.map((piece) => ({ ...piece, set }))),
  ...LEGENDS.filter(({ name }) => !today.some((piece) => piece.name === name)).map((piece) => ({ ...piece, set: "Odd Jobs" })),
];
/** Everything the app needs to draw, apart from the first clothes, which it already names. */
export const WEARABLES = [...EXISTING.filter(({ slug }) => !FIRST[slug]), ...NEW];
/** New pieces that finish a look the game already had half of: hat, then clothes. */
export const PAIRS = {
  "Spaghetti Colander": "Pasta Reactor Vest", "Gladiator Champion’s Helm": "Six-Pack Apron", "Snorkel Set": "Reef Explorer Wetsuit",
  "Butter Pat Stockpot Helmet": "Buttered Toaster Suit", "Cupcake Cap": "Cupcake Wrapper Gown", "Pitmaster Smoker Hat": "Pitmaster Apron",
  "Black Cat Hood": "Cat Paw Market Pocket Apron", "Bone Broth Bandana": "Bone Broth Cauldron Apron", "Catch of the Day Cap": "Fishmonger’s Ice Apron",
};

// ---- filling the boxes ----------------------------------------------------
const find = (name) => {
  const piece = [...EXISTING, ...NEW].find((entry) => entry.name === name);
  if (!piece) throw new Error(`No piece called ${name}`);
  return piece;
};
const guests = PLAN.flatMap((box) => box.guests ?? []);
export const BOXES = PLAN.map((box) => ({
  ...box,
  pieces: [...NEW.filter(({ set, name }) => set === box.set && !guests.includes(name)), ...(box.guests ?? []).map(find), ...box.joins.map(find)],
}));

// Plain clothes fill in by color. Matching pieces, such as the four in Sky Dots, stay together.
const SHAPE = / ?(Ribbon Picnic Boater|Picnic Boater|Market Pocket Apron|Stitch Pocket Apron|Wrap Apron|Ruffle Cafe Apron|Kitchen Overalls|Chef Coat|Sweater Vest|Bucket Hat|Cat Ear Cap|Apple Hat|Little Lemon Beret|Knotted Kerchief|apron|chef hat|cap|bandana)$/;
const families = Map.groupBy(EXISTING.filter(({ rarity }) => rarity === "common"), ({ name }) => name.replace(SHAPE, "") || name);
const plain = (box) => box.pieces.filter(({ rarity }) => rarity === "common").length;
const room = Math.ceil([...families.values()].flat().length / BOXES.length);
for (const [family, pieces] of [...families].sort(([, a], [, b]) => b.length - a.length)) {
  const fits = BOXES.filter((box) => plain(box) + pieces.length <= room + 1);
  const liked = (box) => box.colors.findIndex((color) => pieces[0].name.startsWith(color));
  const match = fits.filter((box) => liked(box) >= 0 && plain(box) + pieces.length <= room).sort((a, b) => liked(a) - liked(b))[0];
  const box = match ?? fits.sort((a, b) => plain(a) - plain(b))[0];
  if (!box) throw new Error(`No room for ${family}`);
  box.pieces.push(...pieces);
}
export const tier = (box, rarity) => box.pieces.filter((piece) => piece.rarity === rarity);
/** One box in how many holds this exact piece? */
export const oneIn = (box, rarity) => Math.round((tier(box, rarity).length * 100) / ODDS[rarity]);
