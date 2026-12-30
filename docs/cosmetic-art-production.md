# Cosmetic art production

> **Update, 2026-12-30:** the app now draws the larger 80×88 chef. Draw new pieces with the [chef template](../art-source/chef-template/README.md). The notes below describe the first 40×44 chef.

Use the current static chef as the reference for every wearable. Today the renderer uses a 40×44 viewBox, fixed apron paths over the body, and three hat silhouettes. Shop backgrounds are colors. The cheapest scalable upgrade is to keep the composed chef and add small, registered transparent art layers. The chef's face, skin, expression, and hair still come from the existing renderer. A layered wearable can then serve the shop preview, player closet, profile, and feed.

The fit test and new cosmetic art are planned. Ingredient and dish production continue on their existing RD templates. [Cosmetic fit test](https://github.com/aidenkiefer/fridgequest/issues/125)

## Source and render contract

| Asset | Work reusable across variants | Unique work |
| --- | --- | --- |
| Apron | Trace the current torso, hem and strap areas into masks on a transparent 40×44 canvas. Keep an outline and light/shadow mask. Tile or stamp small patterns inside the cloth mask, then apply approved palette ramps. | Hand-fit each new silhouette, such as a cross-back apron, overalls, or a ruffled apron. Generate one motif or reference in RD if useful, then fit it to the template. |
| Hat | Keep the full transparent 40×44 canvas and anchor to the existing brow, head center, and brim. Reuse bands, fabric colors, piping and badges. Split a rear layer only when a shape needs to sit behind hair. | Tall toque alternatives, a wide cap, or a hero headpiece with a different silhouette. Review against every hairstyle and presentation, with special attention to highly visible hair. |
| Portrait background | Tile walls, wallpaper and checkerboard floors from small repeatable patterns. Recolor wall and floor independently. Hold an uncluttered center behind the chef. | Generate or draw a standout vignette once. Fit it behind the chef without baking the avatar into the background. |
| Kitchen decor | Use the approved Home kitchen as the scene reference. Place separately rendered props at integer-grid anchors and use floor, wall and countertop placement groups. Each prop records its anchor, bounding box, render order, and occupied area. | One generation for each distinct silhouette, such as a gooseneck kettle, windowsill plant, bread box, or shelf clock. Recolor and restyle the approved base across sets. |
| Shop and crate art | Produce the thumbnail by composing the exact registered gameplay layers. Reuse the existing borders and pixels for framing, and add a text rarity label. Use the same generated crate sprite for the reveal and shop. | A recognizable closed/open crate pair, one Crumb icon, one gift icon, and a small set of exclusive hero items that have a distinct silhouette or treatment. |

The 40×44 guide is for chef wearables only. Use the [existing RD art bible](retro-diffusion-art-bible.md) for palette, linework, and the established 16×16 icon and 32×32 dish grids. Export transparent PNGs at native size and use nearest-neighbor scaling. Keep a one-pixel dark-plum contour where it belongs on the original chef and use upper-left lighting. Inspect the final sprite against light and dark backgrounds, at its smallest displayed size. When using RD at a different source resolution, use the result as a drawing reference or mask source and re-fit it to the native grid.

## RD queue

1. **Fit test first.** Make one new apron shape and one new hat shape, each in a plain and patterned variation. Pair them with one repeatable wall tile and one premium vignette. Create a contact sheet showing the same pieces across all hair and presentation combinations. Approve the on-avatar result before ordering a batch.
2. **First direct-purchase collection.** Expand toward 24 named SKUs across the six price bands, including the current pieces if they pass visual review. Commission about six to eight reusable silhouette bases across the three slots. Script coherent color, emblem, and pattern families from those. Reserve RD credits for the silhouette bases, hero backgrounds, and genuinely distinct motifs.
3. **Kitchen decor pilot.** Generate one kettle, one plant, one wall clock, and one shelf in the current Home scene's projection. Fit and review them at scene scale. Only after testing placement should the catalog expand into full kitchen sets.
4. **Crate-exclusive collection.** After the direct shop is established, make a distinct set and closed/open crate art. Give common drops a useful role in the set. Reserve unique visual silhouettes for standout drops. Keep exclusive item IDs out of the direct shop catalog.

## Patterns, ornaments, and rarity

The [rarity levels](cosmetic-shop.md#rarity) follow how a piece is built:

- **Common and uncommon:** a palette, plus a simple two-color pattern for uncommon. `art-source/rd/tools/cosmetic-variations.mjs` builds these.
- **Rare:** a themed multicolor pattern (Citrus Slice, Strawberry Patch, Watermelon) or an ornament. Ornaments are hat toppers, pocket details, and edges such as lace, icing, and bunting.
- **Legendary:** artwork placed once on the garment (Honey Drip, Midnight Snack, Koi Pond) with a matching ornament.

`art-source/rd/tools/cosmetic-designs.mjs` holds the themed patterns, ornaments, and curated list. Each small motif has a second, smaller drawing for the chef, because shrinking the large one loses it. Combining existing shapes, patterns, and ornaments costs no RD credits. Choose combinations by hand and leave weak ones out.

## Catalog and handoff

- Use stable slugs across the catalog and asset filenames. Record slot, distribution, rarity, approved display name, base template, palette and pattern IDs, anchors, approved source, provenance, and thumbnail recipe. A recolor changes output metadata while keeping its source and template references. Changing how an owned piece looks should never change its ID silently.
- Keep RD prompts, approved candidates, masks, original references, reviewer decisions, and build scripts under `art-source/rd/`. Put the reviewed runtime exports under `public/art/cosmetics/` and link their source in the [art provenance log](art-provenance.md). Use original or authorized reference art, including the project's own chef.
- Keep user ownership separate from the art catalog. The same assets render through shop, closet, profile, and crate views, so gifting transfers an ID and a quantity. It never generates an image.
- Gate each newly sellable item on a registered asset, stable ID, valid slot, pixel dimensions, transparent padding, thumbnail, source provenance, and a fit check. Render a contact sheet on export. Before expanding the renderer, existing color variants keep their current IDs and source paths.
