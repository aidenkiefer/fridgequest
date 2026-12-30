# Cosmetic asset pipeline pilot (issue #125)

**Everything here is a LOCAL TEST FIXTURE, not approved art.** The two silhouettes
(a bib apron and a puff cap) are plain shapes drawn as pixel rows by
`tools/make-fixtures.mjs`. They exist to prove the pipeline: masks in, palette and
pattern applied, validation, exports, and a fit check on the real chef. Nothing
here is wired into the app, shop, or `public/`. No image was generated and no
third-party art was used. Contract: [docs/cosmetic-art-production.md](../../docs/cosmetic-art-production.md).

## Run it

```bash
node art-source/cosmetics/tools/build.mjs          # write art-source/cosmetics/out/
node art-source/cosmetics/tools/build.mjs --check  # exit 1 if out/ is stale or an input is invalid
node art-source/cosmetics/tools/make-fixtures.mjs [--check]   # redraw / verify the fixture PNGs
```

Needs Node 22+ and `npm ci` (the contact sheet loads the repo's own `typescript`,
`react` and `react-dom`). No new dependencies. Tests run with `npm test`.
Two runs on one machine give byte-identical files. `--check` compares decoded
pixels for PNGs (zlib builds can compress the same pixels to different bytes) and
exact bytes for `index.json`.

## Layout

| Path | What |
| --- | --- |
| `manifest.json` | One entry per sellable variant: slug, slot, base template, palette id, pattern id, anchors, dimensions, source, provenance, layer paths. `outfits` pair an apron and a hat for contact sheets. |
| `fixtures/LOCAL-TEST-FIXTURE-*/` | Registered 40x44 transparent layers: `front|rear-{outline,cloth,light,shade,details}.png`. |
| `tools/build.mjs` | The command. Validates, colors, exports, builds sheets. |
| `tools/lib/palettes.mjs` | Palette ramps (`base light shade accent accentShade`) and 0/1 pattern tiles. Add new ones here. |
| `tools/lib/validate.mjs` | All checks. `tools/lib/chef.mjs` rasterizes the real chef. `tools/lib/sheet.mjs` draws the sheet. |
| `out/` | Committed sample output: `<slug>.front.png`, `<slug>.rear.png` (hats), `<slug>.preview-8x.png`, `contact-sheet-<outfit>.png`, `index.json`. |
| `RD-BRIEF.md` | What still needs generating, and what the script makes for free. |

## Layer format

All layers are 8-bit RGBA PNGs, exactly 40x44, alpha 0 or 255 only.

- `outline` (required): opaque pixels in the outline color, a closed one-pixel shape.
- `cloth` (required): any opaque pixel, color ignored. Must lie inside the outline.
- `light`, `shade` (optional): masks, inside the cloth, never overlapping. Upper-left light.
- `details` (optional): opaque pixels with their own authored colors (buttons, seams).
- `rear-*` (hats only, optional): same roles, drawn behind the hair. Front is drawn last.

Per pixel the build picks outline, else details, else cloth. Cloth is `light` ramp, else `shade`
ramp, else `base`. Where the pattern tile cell is 1, `base` becomes `accent` and `shade` becomes
`accentShade`; highlights stay. The tile origin is `patternOrigin` (default `[0,0]`, the canvas corner),
so a pattern is anchored to the canvas, not to the piece.

## What fails the build (exit 1, one line per problem, prefixed with the slug)

Wrong dimensions (item or layer), partial alpha, cloth/light/shade/details pixels outside the
outline silhouette (the outline must enclose an interior), light or shade outside
the cloth, light and shade overlapping, interior pixels covered by neither cloth nor details,
anchors out of bounds, missing, extra, outside the slot's expected range (apron: `centerX 20,
topY 30, hemY 38..40`; hat: `centerX 20, browY 13..17`) or not equal to what the front
outline actually measures, unknown slot/palette/pattern/template, duplicate slugs, missing layer
files or required roles, missing `source` or `provenance` fields, a rear apron layer, a non-integer
pattern origin, an invalid or duplicate outfit ID, or an outfit that mixes up slots.
`tests/validate.test.mjs` has a case for each.

## Fit decisions

- Hats may cover the tops of hairstyles. Visible edges must fit cleanly. Refine the bun overlap before approving a real cap.
- Pale aprons are welcome with a stronger seam, edge or shade that separates them from the white jacket at 48 px.
- Start design-defining details at two native pixels wide or with a 2×2 cluster, then review at 48 px. Fine decorative stitches can be smaller.
- Keep the dark outline. Adjust the local backing on dark app surfaces where the chef silhouette is hard to read.

Review these visually on the composed chef. The build continues to enforce measurable mask and registration rules.

## Contact sheet and the chef renderer

`out/contact-sheet-<outfit>.png` shows the outfit on the real chef for all 18 hairstyles
(6 each under woman, androgynous, man, using each presentation's first expression), on a
light and a dark backdrop at 4x, then strips at native 1x and 48 px wide (the smallest chef box
the app uses: `h-14 w-12` in the friends feed and panel; scaled here with nearest-neighbor, while
the browser scales 1.2x with crisp edges, so edge pixels may differ by one). The first chef in each
strip is bare, to show the old apron and hat are really gone.

How the chef is drawn: `tools/lib/chef.mjs` transpiles `src/components/profile/chef-avatar.tsx`
and `src/lib/profile/chef.ts` in memory, renders the component with `react-dom/server`, and fills
the SVG paths itself (pixel-center sampling; `M m L l H h V v Z`, `fill`, and the braids/locs
mirror transform). Nothing is copied, so the sheet follows the renderer.

**Registration:** every coordinate in the chef's paths is an integer and the viewBox is 40x44, so
a 40x44 raster is pixel exact. The build reports a count of non-integer coordinates in
`out/index.json` (`registration.fractionalCoordinatesInChefPaths`); it is 0 today.
Note the renderer ignores `presentation`: body, apron and hat are identical for all three, only
hairstyle and expression change. So "every presentation" is covered by its six hairstyles each.

**Wearing a piece:** `ChefAvatar` takes `apron` and `hat` layers. Leave one out for the piece the
chef has saved, pass `null` for nothing, or pass a list of `{ fill, d }` paths to draw a new piece.
The apron goes over the body and hands and under the head. A hat has a `front`, drawn last, and an
optional `rear` behind the hair. The sheets use those same layers through `layerPaths` in
`tools/lib/chef.mjs`, so they stack as the app does. The SVG reader rejects unsupported path commands.

## Batch 1 in the app

`src/lib/quests/wearables.ts` holds the first approved batch: Stitch Pocket Apron, Market Pocket
Apron, Apple Hat and Little Lemon Beret in 24 variations each. The approved designs in
`art-source/rd/cosmetics/variations` fill the whole canvas, so each piece was redrawn by hand as one
fitted grid. Ids, names, rarities, palettes and color pairings are the approved ones. Three things
changed to suit the size: pockets use the trim's shade instead of a full dark outline, picnic, Breton
and big-dot tiles are smaller, and the leaves are simpler. The aprons' bottom outline sits one row
lower than the pipeline's hem range, which keeps one more row of pattern visible.

Batch 2's 28 named designs are in `src/lib/quests/wearable-designs.ts`: six new shapes, themed cloth
art and small ornaments, all redrawn at fitted size. Large motifs became one clear mark each. The
citrus apron's pocket is an orange slice, and the koi apron's fish swims on its pocket.

`node art-source/cosmetics/tools/fit-sheets.mjs` redraws the sheets in `fitted/` through the app's
own `ChefAvatar`. `ChefAvatar` looks saved ids up by itself. A piece can be bought only once it also
has a row in the database's `cosmetics` table, which sets its price.
