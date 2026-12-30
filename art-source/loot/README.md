# Crumbs icon and loot box art

Drawn by code for this project. No paid generation and no outside reference art. Aiden approved the icons, boxes and splash art on 2026-12-30.

```sh
node art-source/loot/build.mjs   # Node 24, writes out/
```

| Asset | Files in `out/` | Size |
| --- | --- | --- |
| Crumbs ¢ icon | `crumbs-16.png`, `crumbs-32.png` | 16×16 beside prices, 32×32 for larger spots |
| Shop splash | `<box>-splash.png` | 256×192 |
| Closed and open box | `<box>-closed.png`, `<box>-open.png` | 96×116 |
| Animation parts | `<box>-base`, `-lid`, `-mouth`, `-open-base`, `-lid-off` | 96×116 |

Boxes: `strawberry`, `lemon`, `garden`, `blueberry`, `cocoa`. Drop the version from a box ID (`garden-1`) to get the name.

All box images share one canvas, so they line up when stacked at the same position. To open a box: show `base` and `lid`, swap to `mouth` and `open-base`, move `lid` up and away, and draw the prize between `mouth` and `open-base` so it rises out of the box. `lid-off` is the resting pose used in `open`. Scale by whole numbers with `image-rendering: pixelated`.

The splash puts the box in the center with three hats fanned over it and three aprons under it. The outer pieces tilt so their inner side is higher, and sit halfway between the box's middle and the middle piece. Hats are drawn at 85% and aprons at 125% so they look alike in size; `SCALE` in `loot.mjs` sets this. The build stops if a piece does not fit.

Every hat and apron is a real piece from that color's box, drawn by `art-source/chef-template`. If a box's contents change, update `hats` and `aprons` in `loot.mjs`. In the chef art the chin and arms hide the top of an apron, so the splash adds the rest of the bib, a neck loop and waist ties, or straps on overalls.
