export const mealLabels = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snacks & sides",
} as const;
export type Meal = keyof typeof mealLabels;
export const meals = Object.keys(mealLabels) as Meal[];

// Recipes do not say when they are eaten, so the title decides, as it does for the
// dish art. First match wins. Give this lower case text without accents.
const rules: readonly (readonly [RegExp, readonly Meal[]])[] = [
  [/\bbreakfast\b/, ["breakfast"]],
  // Before toast and bread, which soups are often served with.
  [/\b(soups?|chowder|broth|ramen|pho|laksa|corba|bisque|fiskesuppe)\b/, ["lunch", "dinner"]],
  [/\b(shakes?|smoothies?|muffins?|scones?)\b/, ["breakfast", "snack"]],
  [
    /\b(pancakes?|griddle cakes|waffles?|crepes?|french toast|oats|oatmeal|porridge|grits|granola|muesli|cereal|parfait|yogurt (crunch|bowl))\b/,
    ["breakfast"],
  ],
  [
    /\b(omelette?|frittata|scramble|shakshuka|chakchouka|hash|bagels?|toasts?|eggs|egg in|cheddar fold|arepas?)\b/,
    ["breakfast", "lunch"],
  ],
  [/\b(potato salad|slaw|grape leaves|fritters?)\b/, ["lunch", "snack"]],
  [/\b(sandwich(es)?|toasties?|grilled cheese|melt|blt|wraps?|salads?)\b/, ["lunch"]],
  [
    /\b(pudding|cookies?|brownies?|cakes?|fudge|dips?|hummus|jajek|(?:(?:rye|sweet|cassava|cheese|garlic) )?bread|loaf|rolls?|flatbreads?|mandazi|lefse|dumplings?|bakes|meshaltet|ugali|lollipops?|roasted broccoli)\b/,
    ["snack"],
  ],
  [
    /\b(roast|leg of|casserole|stews?|goulash|seswaa|mechado|meatloa(f|ves)|lasagn[ae]|risotto|steaks?|bistek|chops|pie|corned beef|kumpir)\b/,
    ["dinner"],
  ],
];

/** When a dish is usually eaten. Anything unclear is lunch or dinner, or only dinner when it is slow. */
export function mealsFor(plainTitle: string, minutes: number | null): readonly Meal[] {
  return (
    rules.find(([pattern]) => pattern.test(plainTitle))?.[1] ??
    (minutes !== null && minutes > 45 ? ["dinner"] : ["lunch", "dinner"])
  );
}
