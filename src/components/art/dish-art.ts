import { dishTemplates } from "./dish-templates-clean.ts";
import type { Sprite } from "./pixel-grid.ts";
import { foodTemplates, spriteTemplates } from "./sprite-templates.ts";
import { tint, type Pattern, type RampName } from "./sprite-tint.ts";

/**
 * Dishes with their own 32px art, and each one's main color. To go back to the art before
 * its outlines were redrawn, drop "clean" from the image path and the import above.
 */
const images = {
  breakfast: "yellow",
  pasta: "red",
  "rice-bowl": "yellow",
  salad: "green",
  sandwich: "tan",
  soup: "orange",
} as const satisfies Record<string, RampName>;
type DishImage = keyof typeof images;

const shapes = { ...spriteTemplates, ...foodTemplates };

/** A recolored bowl, or an ingredient shape served on the plate. */
type Base = Exclude<keyof typeof dishTemplates, "plate"> | `plate-${keyof typeof shapes}`;
type DishLook = readonly [base: Base, fill: RampName, pattern?: Pattern, bowl?: RampName];

export type DishArt = { key: string; fill: RampName } & (
  | { src: `/art/dishes/clean/${DishImage}.png` }
  | { sprite: Sprite }
);

// There is no dish type in the data, so the title decides. First match wins, which
// keeps "Pasta Salad" a pasta and "Mac and Cheese Sandwich" a sandwich. Null means
// a word below would mislead, so the plain bowl shows.
const words: readonly (readonly [RegExp, DishImage | DishLook | null])[] = [
  // Bowls of something spoonable
  [/\b(ramen|pho|laksa)\b/, "soup"],
  [/\b(chilli|chili)\b/, ["soup", "red", "flecks", "sky"]],
  [/\b(tomato|lentil)\b.*\bsoup\b/, ["soup", "red"]],
  [/\b(pea|spinach|green)\b.*\bsoup\b|\bmulukhiyah\b/, ["soup", "green"]],
  [/\b(chowder|bisque)\b|\bcream(y| of)\b.*\bsoup\b/, ["soup", "cream", "flecks", "sky"]],
  [/\b(stews?|goulash|seswaa|mechado)\b/, ["soup", "brown", "flecks"]],
  [/\b(soups?|broth|corba)\b/, "soup"],
  [/\b(curry|curries|korma|masala|tikka|handi|dal|daal|lentils)\b/, ["soup", "gold", "flecks", "sky"]],
  [/\b(porridge|oats|oatmeal|grits|ugali|congee|polenta)\b/, ["soup", "cream", "plain", "sky"]],
  [/\brice pudding\b/, ["soup", "white", "flecks", "red"]],
  [/\b(parfait|yogurt (crunch|bowl))\b/, ["soup", "pink", "flecks", "sky"]],

  [/\b(sandwich(es)?|toasties?|grilled cheese|burgers?|melt|blt)\b/, "sandwich"],

  // Pasta and noodles
  [/\b(alfredo|carbonara|mac|macaroni)\b/, ["pasta", "cream"]],
  [/\bpesto\b|\b(spinach|zucchini|broccoli)\b.*\bpasta\b/, ["pasta", "green"]],
  [/\b(noodles?|(lo|chow) mein|pad (thai|see ew))\b/, ["pasta", "brown", "plain", "red"]],
  [
    /\b(pasta|spaghetti|penne|lasagn[ae]|linguine|fettuccine|rigatoni|tagliatelle|bolognese)\b/,
    "pasta",
  ],

  // Rice
  [/\b(risotto|pilaf)\b/, ["rice-bowl", "cream"]],
  [/\b(gallo pinto|beans? .*\brice|jambalaya)\b/, ["rice-bowl", "tan", "flecks", "red"]],
  [/\b(rice|biryani|paella|kedgeree|mandi|(tofu|mushroom) bowl)\b/, "rice-bowl"],

  [
    /\b(breakfast|omelette?|frittata|eggs?|toasts?|pancakes?|griddle cakes|shakshuka|chakchouka)\b/,
    "breakfast",
  ],
  [/\b(potato|egg|pasta) salad\b/, ["salad", "yellow"]],
  [/\b(salads?|slaw|tabbouleh)\b/, "salad"],

  // On a plate
  [/\b(casserole|enchiladas?|fajitas?|tacos?|wraps?|burritos?|quesadillas?|pizza|pie)\b/, null],
  [/\bstuffed\b.*\bpeppers?\b/, ["plate-pepper", "red"]],
  [/\b(meatballs?|meatloa(f|ves)|frikadeller|fritters?|falafels?)\b/, ["plate-tuber", "brown", "flecks"]],
  [/\b(arepas?|flatbreads?|dumplings?|lefse|mandazi)\b/, ["plate-tuber", "cream", "flecks"]],
  [/\b(kumpir|(loaded|baked|jacket) .*\bpotato(es)?)\b/, ["plate-tuber", "tan"]],
  [/\brye bread\b/, ["plate-loaf", "brown"]],
  [/\b(bread|loaf)\b/, ["plate-loaf", "cream"]],
  [/\b(prawns?|shrimps?|garides)\b/, ["plate-prawn", "orange"]],
  [/\b(salmon|trout)\b/, ["plate-fillet", "orange"]],
  [/\b(fish|cod|haddock|tuna)\b/, ["plate-fillet", "tan"]],
  [/\bground beef\b/, ["plate-mince", "brown"]],
  [/\b(bistek|steaks?|pork|beef|brisket)\b/, ["plate-steak", "brown"]],
  [/\b(lamb|goat)\b/, ["plate-meat", "brown"]],
  [/\b(chicken|pollo|turkey|duck)\b/, ["plate-meat", "tan"]],
  [/\b(eggplants?|aubergines?)\b/, ["plate-gourd", "plum"]],
  [/\b(broccoli|greens|cabbage|kale)\b/, ["plate-greens", "green"]],
];

/** Center a 16px shape on the empty plate. */
function plated(food: Sprite): Sprite {
  return dishTemplates.plate.map((row, y) =>
    Array.from(row, (pixel, x) => {
      const top = food[y - 8]?.[x - 8] ?? ".";
      return top === "." ? pixel : top;
    }).join(""),
  );
}

const drawn = new Map<string, DishArt>();

function draw(look: DishLook): DishArt {
  const [base, fill, pattern = "plain", bowl = "cream"] = look;
  const key = [base, fill, pattern, bowl].join(":");
  let art = drawn.get(key);
  if (!art) {
    const sprite = base.startsWith("plate-")
      ? plated(tint(shapes[base.slice(6) as keyof typeof shapes], fill, pattern))
      : tint(dishTemplates[base as keyof typeof dishTemplates], fill, pattern, bowl);
    art = { key, fill, sprite };
    drawn.set(key, art);
  }
  return art;
}

/** The dish art for a title, or null when none fits and the plain bowl should show. */
export function dishArt(title: string): DishArt | null {
  const text = title.toLowerCase();
  const match = words.find(([pattern]) => pattern.test(text))?.[1];
  if (!match) return null;
  if (typeof match !== "string") return draw(match);
  return { key: match, fill: images[match], src: `/art/dishes/clean/${match}.png` };
}
