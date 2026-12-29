/** Dishes with their own 32px art in public/art/dishes. */
export type DishArt = "breakfast" | "pasta" | "rice-bowl" | "salad" | "sandwich" | "soup";

// There is no dish type in the data, so the title decides. First match wins, which
// keeps "Pasta Salad" a pasta and "Mac and Cheese Sandwich" a sandwich.
const words: readonly (readonly [DishArt, RegExp])[] = [
  ["soup", /\b(soups?|stews?|chilli|chili|broth|ramen|pho|chowder|bisque|laksa)\b/],
  ["sandwich", /\b(sandwich(es)?|toasties?|grilled cheese|burgers?|melt|blt)\b/],
  [
    "pasta",
    /\b(pasta|spaghetti|penne|macaroni|mac|lasagn[ae]|linguine|fettuccine|rigatoni|tagliatelle|alfredo|carbonara|bolognese|noodles?)\b/,
  ],
  ["rice-bowl", /\b(rice(?! pudding)|risotto|biryani|paella|pilaf|jambalaya|kedgeree)\b/],
  ["breakfast", /\b(breakfast|omelette?|frittata|eggs?|toast|pancakes?|shakshuka)\b/],
  ["salad", /\b(salads?|slaw|tabbouleh)\b/],
];

/** The dish art for a title, or null when none fits and the plain bowl should show. */
export function dishArt(title: string): DishArt | null {
  const text = title.toLowerCase();
  return words.find(([, pattern]) => pattern.test(text))?.[0] ?? null;
}
