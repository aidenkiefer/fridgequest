/**
 * The reward moments as data. art-source/ui-kit/motion.md explains when to use each one.
 *
 * Positions are art pixels from the anchor's middle to the middle of the sprite. `scale` is
 * screen pixels per art pixel. A layer hides after `until`, unless it has a `still`, which is
 * where it rests and the whole picture when motion is reduced.
 */
type Place = [x: number, y: number, frame: number];
/** Held from `at` milliseconds until the next step. */
type Step = [at: number, x: number, y: number, frame: number, scale?: number];
export type Layer = { sprite: Sprite; steps: Step[]; until?: number; still?: Place; scale?: number; label?: true };
export type Moment = { title: string; lasts: number; scale: number; layers: Layer[] };

const kit = "/art/ui-kit/effects";
export const sprites = {
  sparkle: { src: `${kit}/sparkle.png`, width: 8, height: 8, frames: 4 },
  steam: { src: `${kit}/steam-puff.png`, width: 16, height: 16, frames: 4 },
  ring: { src: `${kit}/impact-ring.png`, width: 32, height: 32, frames: 4 },
  ribbon: { src: `${kit}/ribbon-unfurl.png`, width: 32, height: 32, frames: 4 },
  plate: { src: `${kit}/stamp-plate.png`, width: 64, height: 32, frames: 1 },
  crumb: { src: "/art/loot/crumbs-16.png", width: 16, height: 16, frames: 1 },
  berry: { src: `${kit}/confetti-berry.png`, width: 8, height: 8, frames: 3 },
  butter: { src: `${kit}/confetti-butter.png`, width: 8, height: 8, frames: 3 },
  mint: { src: `${kit}/confetti-mint.png`, width: 8, height: 8, frames: 3 },
  sky: { src: `${kit}/confetti-sky.png`, width: 8, height: 8, frames: 3 },
} as const;
export type Sprite = keyof typeof sprites;

const play = ([x, y]: [number, number], start: number, each: number): Step[] =>
  Array.from({ length: 4 }, (_, n) => [start + n * each, x, y, n]);

/** Six hops along an arc. */
const arc = (from: [number, number], to: [number, number], height: number, start: number, end: number, frame = 0): Step[] =>
  Array.from({ length: 6 }, (_, n) => {
    const t = n / 5;
    return [
      Math.round(start + (end - start) * t),
      Math.round(from[0] + (to[0] - from[0]) * t),
      Math.round(from[1] + (to[1] - from[1]) * t - height * 4 * t * (1 - t)),
      frame,
    ];
  });

const glint = (at: [number, number], start: number, each: number): Layer =>
  ({ sprite: "sparkle", steps: play(at, start, each), still: [...at, 2] });
const toss = (sprite: Sprite, shape: number, to: [number, number], start: number): Layer =>
  ({ sprite, steps: arc([0, -8], to, 9, start, start + 320, shape), until: 500 });

export const moments = {
  "meal-saved": {
    title: "Meal saved", lasts: 500, scale: 3,
    layers: [
      { sprite: "steam", steps: play([0, -18], 0, 120), until: 480 },
      toss("berry", 0, [-24, 2], 40), toss("butter", 2, [-15, -15], 80), toss("mint", 1, [15, -16], 60), toss("sky", 0, [25, 1], 100),
      glint([-13, -7], 120, 70), glint([14, -3], 220, 70),
    ],
  },
  "quest-completed": {
    title: "Quest completed", lasts: 600, scale: 2,
    layers: [
      { sprite: "ring", scale: 4, steps: play([0, 0], 120, 65), until: 380 },
      ...([[-42, -19], [-22, -28], [0, -32], [22, -28], [42, -19]] as [number, number][]).map((to, n): Layer =>
        ({ sprite: "crumb", steps: arc([to[0] / 3, -8], to, 5, 160 + n * 20, 520 + n * 20), until: 600 })),
      { sprite: "plate", label: true, steps: [[0, 0, 0, 0, 3], [70, 0, 2, 0], [130, 0, 0, 0]], still: [0, 0, 0] },
    ],
  },
  "gift-claimed": {
    title: "Gift claimed", lasts: 450, scale: 2,
    layers: [
      { sprite: "ribbon", steps: [[0, 0, 0, 0], [70, 0, -4, 1], [140, 0, -11, 2], [210, 0, -16, 3]], still: [0, -16, 3] },
      glint([12, 6], 270, 45),
    ],
  },
} satisfies Record<string, Moment>;
export type MomentName = keyof typeof moments;
