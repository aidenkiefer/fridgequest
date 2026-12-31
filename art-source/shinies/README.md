# Shiny legendaries

Five color versions of every legendary. Aiden approved all 240, with their names, on 2026-12-31.

They are the reward for recycling three copies of the same legendary, and have their own rarity, Shiny. Only colors change. The drawings, sparks and movement are the app's own, and the plum outline keeps its color.

| File | What it holds |
| --- | --- |
| `designs.mjs` | The 24 outfits, their color groups, and five named palettes each |
| `recolor.mjs` | Moves a group to a new base color and keeps its shading |
| `build.mjs` | Works out the swaps, checks them, and draws the sheets |
| `src/lib/profile/shiny-art.ts` | What the app reads: every shiny's color id, name and swaps |
| `out/sheet-*.png` | Four outfits a page: the original, then its five shinies |

```bash
node art-source/shinies/build.mjs           # Node 24, from the repo root
node art-source/shinies/build.mjs --check
```

The build also writes `out/strips/`, 16 moving frames per outfit, which stay out of git. It fails if a legendary has no shinies, or if colors that touch become too close to tell apart.

Players own shinies as `<legendary>-shiny-<color>`, so once one is released, keep its color id and its place in the list. Its colors can still change.

A hat and its matching apron share palette names, so shiny outfits match.
