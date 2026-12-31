# Crumbs icon and loot box art

Drawn by code for this project. No paid generation and no outside reference art. Aiden approved the icons, boxes and splash art on 2026-12-30.

```sh
node art-source/loot/build.mjs   # Node 24, writes out/
```

| Asset | Files in `out/` | Size |
| --- | --- | --- |
| Crumbs ¢ icon | `crumbs-16.png`, `crumbs-32.png` | 16×16 beside prices, 32×32 for larger spots |
| Shop splash, color boxes | `<box>-splash.png` | 256×192 |
| Shop splash, themed boxes | `<box>-splash.png`, `<box>-set-a.png`, `<box>-set-b.png`, shared `puff.png` | 280×256, puff is 8 frames wide |
| Closed and open box | `<box>-closed.png`, `<box>-open.png` | 96×116 |
| Animation parts | `<box>-base`, `-lid`, `-mouth`, `-open-base`, `-lid-off` | 96×116 |

Color boxes: `strawberry`, `lemon`, `garden`, `blueberry`, `cocoa`. Themed boxes: the ids in `art-source/chef-template/boxes.mjs`. Players keep color boxes they already have, so their art stays. Drop the version from a box ID (`garden-1`) to get the name.

All box images share one canvas, so they line up when stacked at the same position. To open a box: show `base` and `lid`, swap to `mouth` and `open-base`, move `lid` up and away, and draw the prize between `mouth` and `open-base` so it rises out of the box. `lid-off` is the resting pose used in `open`. Scale by whole numbers with `image-rendering: pixelated`.

## Color box splash

The splash puts the box in the center with three hats fanned over it and three aprons under it. The outer pieces tilt so their inner side is higher, and sit halfway between the box's middle and the middle piece. Hats are drawn at 85% and aprons at 125% so they look alike in size; `SCALE` in `loot.mjs` sets this. The build stops if a piece does not fit.

Every hat and apron is a real piece from that color's box, drawn by `art-source/chef-template`. If a box's contents change, update `hats` and `aprons` in `loot.mjs`. In the chef art the chin and arms hide the top of an apron, so the splash adds the rest of the bib, a neck loop and waist ties, or straps on overalls.

## Themed boxes

`themed.mjs` draws the twelve boxes and `splash.mjs` draws their moving splash.

All twelve are the same chest, so any of them reads as a loot box: corner posts, a round seal, a low domed lid with two straps, a clasp with a gem, and one small charm on top. A theme picks only the materials, the picture on the seal and the charm.

Every themed box opens at the same rows as the color boxes, so the app's opening animation needs no changes. `sky` in each design holds its background, ray and sparkle colors.

The splash is four layers. `splash` is the background with the box and stays still. `set-a` and `set-b` are six pieces each on a clear background. `puff` is a strip of eight smoke frames that covers all six spots. The app plays the puff every 5 seconds and changes sets while the smoke is thickest (`src/components/shop/loot-box-splash.module.css`). The windows in that file match `SPOTS` in `splash.mjs`, so change them together. It is done in the app rather than as GIFs, so all the colors stay, the files stay small, each piece can float on its own, and people who turn off motion see the first set held still.

`previews(id)` picks the pieces from the box's real contents: a whole Legendary outfit in the middle, a whole Rare outfit on the left and Uncommons on the right. The Uncommons are shuffled with a fixed seed, so a rebuild gives the same picture. The Odd Jobs Box has only one Rare hat, so its second set shows a Rare vest with an Uncommon hat. The Tuxedo Apron and Race Day Overalls are Rare but have no partner, so they are left out.

Suits get a neckline and shoulders, and empty hoods show a dark lining, because the chef normally hides both. If a box's Legendaries, Rares or Uncommons change, run the build again and copy the files to `public/art/loot/`.
