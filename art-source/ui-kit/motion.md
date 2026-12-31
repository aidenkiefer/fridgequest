# Reward motion recipes

The exact timings, positions and frames are data in `src/components/art/reward-moments.ts`. `RewardMoment` plays them in the app and `review/index.html` plays them for review. This file explains when to use each one.

Shared rules:

- Play once per confirmed event. Never on page load, on a refresh, or for something that happened earlier.
- Positions are art pixels from the anchor's middle. Multiply by the recipe's `scale` for screen pixels, and round to whole pixels.
- Frames switch in steps, with no fading or in-between scaling.
- With reduced motion, show only the `still` layers, at once. The live text and `role="status"` message stay the same.
- The effects are decoration: `aria-hidden`, no pointer events, and never wider than the card they sit in.

| Moment | Trigger | Anchor | Length | Scale |
| --- | --- | --- | --- | --- |
| `meal-saved` | The meal is saved and the celebration opens | Dish | 500 ms | 3 |
| `quest-completed` | The quest is marked complete | Reward or progress card | 600 ms | 2 |
| `gift-claimed` | The claim succeeds | 80 px item tile | 450 ms | 2 |

## Meal saved

Steam rises off the dish while four confetti pieces hop out, then a glint lands on each side of the bowl.
**Still:** the dish with both glints.
**Existing layers:** replaces the two blinking dish sparks. The falling confetti in `celebration.module.css` now makes one pass.

## Quest completed

The plate starts at 3×, lands at 2× after 70 ms and settles by 130 ms. The landing sends out the impact ring and a fan of five Crumbs.
**Still:** the plate with its label.
**Label:** live text over the plate. The clear middle is 48×16 art pixels, which is 96×32 on screen. Longer labels can stretch the plate as a nine-slice with 8 px slices.

## Gift claimed

The ribbon starts tied across the item, loosens, and opens into a bow on the tile's top edge. A glint then lands on the item.
**Still:** the bow and the glint.
**Layout:** the bow rises about 24 px above the tile, so leave that much room. The row leaves the list as soon as the claim refreshes, so this plays in the confirmation above the lists.

## Loot revealed

The loot box is one continuous scene, so it lives in `src/components/shop/loot-box.module.css` and `loot-box-modal.tsx`. It uses `impact-ring` for the burst and `sparkle` for the glints around the prize:

| Rarity | Glints | Confetti |
| --- | --- | --- |
| Common | 1 | 14 |
| Uncommon | 2 | 22 |
| Rare | 4 | 32 |
| Legendary | 7 | 36, down from 48 so the prize stays readable |

**Still:** the prize with its glints and scattered confetti.

## Two rewards at once

When a meal also completes a quest, play `meal-saved` on the celebration first. Play `quest-completed` on the result card that follows, at least 600 ms after the first one ends, or when that card appears. Never run them together: both use confetti-sized pieces and would read as one burst.
