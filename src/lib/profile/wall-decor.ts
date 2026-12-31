/**
 * What can hang on the kitchen wall in the chef editor. The art is in public/art/decor.
 * `y` is how far down the wall the middle of a piece may land, in percent.
 * `reach` is how far its drawing goes above and below that middle, in art pixels of 48.
 */
export const wallDecor = {
  // Within 10% of the wall's vertical center.
  window: { y: [40, 60], reach: 18 },
  shelf: { y: [35, 60], reach: 17 },
  pans: { y: [28, 50], reach: 17 },
  garlic: { y: [30, 45], reach: 24 },
} as const satisfies Record<string, { y: readonly [number, number]; reach: number }>;

export type DecorName = keyof typeof wallDecor;
export type Hung = { name: DecorName; x: number; y: number; reach: number };

/**
 * The chef stands in the middle, so each piece keeps to its own side. A piece is at most 29% of
 * the wall wide, so these also keep two pieces at least 15% of the wall apart.
 */
const leftSide = [15, 19] as const;
const rightSide = [81, 85] as const;

/** Two different pieces, each at a random spot that suits it. `x` and `y` are its middle, in percent. */
export function hangDecor(random: () => number = Math.random): [Hung, Hung] {
  const between = ([low, high]: readonly [number, number]) => low + random() * (high - low);
  const names = Object.keys(wallDecor) as DecorName[];
  const [first] = names.splice(Math.floor(random() * names.length), 1);
  const second = names[Math.floor(random() * names.length)];
  const hang = (name: DecorName, x: number): Hung => ({
    name,
    x,
    y: between(wallDecor[name].y),
    reach: wallDecor[name].reach,
  });
  return [hang(first, between(leftSide)), hang(second, between(rightSide))];
}
