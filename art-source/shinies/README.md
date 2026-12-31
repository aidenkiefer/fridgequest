# Shiny legendaries

Five color versions of every legendary. Drafts: Aiden has not approved them, and the app does not use them yet.

They are meant as the reward for recycling three copies of the same legendary. Only colors change. The drawings, sparks and movement are the app's own, and the plum outline keeps its color.

| File | What it holds |
| --- | --- |
| `designs.mjs` | The 24 outfits, their color groups, and five named palettes each |
| `recolor.mjs` | Moves a group to a new base color and keeps its shading |
| `build.mjs` | Works out the swaps, checks them, and draws the sheets |
| `out/swaps.json` | Every old and new color, by piece and palette |
| `out/sheet-*.png` | Four outfits a page: the original, then its five shinies |

```bash
node art-source/shinies/build.mjs           # Node 24, from the repo root
node art-source/shinies/build.mjs --check
```

The build also writes `out/strips/`, 16 moving frames per outfit, which stay out of git. It fails if a legendary has no shinies, or if colors that touch become too close to tell apart. A hat and its matching apron share palette names, so shiny outfits match.
