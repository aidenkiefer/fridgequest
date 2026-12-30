# Crumbs icon and loot box art

Drawn by code for this project. No paid generation and no outside reference art. Aiden approved the Crumbs icons on 2026-12-30.

```sh
node art-source/loot/build.mjs   # Node 24, writes out/
```

| Asset | Files in `out/` | Size |
| --- | --- | --- |
| Crumbs ¢ icon | `crumbs-16.png`, `crumbs-32.png` | 16×16 beside prices, 32×32 for larger spots |
| Shop splash | `<box>-splash.png` | 256×144 |
| Closed and open box | `<box>-closed.png`, `<box>-open.png` | 96×116 |
| Animation parts | `<box>-base`, `-lid`, `-mouth`, `-open-base`, `-lid-off` | 96×116 |

Boxes: `strawberry`, `lemon`, `garden`, `blueberry`, `cocoa`. Drop the version from a box ID (`garden-1`) to get the name.

All box images share one canvas, so they line up when stacked at the same position. To open a box: show `base` and `lid`, swap to `mouth` and `open-base`, move `lid` up and away, and draw the prize between `mouth` and `open-base` so it rises out of the box. `lid-off` is the resting pose used in `open`. Scale by whole numbers with `image-rendering: pixelated`.

The splash puts the box in the center, one piece above it and one on each side, all the same distance from the box. Splash hats are real pieces from that color's box. If a box's contents change, update `hats` in `loot.mjs`. `inputs/` holds two older hats redrawn for the bigger chef by `art-source/chef-template/classics.mjs`.
