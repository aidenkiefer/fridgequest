# Chef template, 80×88

A larger chef that keeps the original round shape and gives cosmetics room for detail. Aiden chose the B1 body on 2026-12-30: twice the pixels of the 40×44 chef, four extra rows at the tummy, and gently curved sides. The canvas keeps the same proportions as 40×44, so the chef should take up the same space on each screen.

**Status:** Aiden approved the template, heads and gear on 2026-12-30. The app still draws the 40×44 chef.

## Rebuild

```
node art-source/chef-template/build.mjs
```

This writes the layers, three finished outfits, and two review sheets to `out/`, and the canvas size, layer order and anchor points to `template.json`. Nothing here uses Retro Diffusion credits.

## How it is put together

- Every layer is a transparent 80×88 PNG. The order, back to front, is rear hat, body, apron, arms, neck, head, face, front hat, held item. The `hatRear`, `neck`, `face` and `held` layers are reserved and have no art yet.
- The head, hair and face come from the app's chef, doubled with smoothed corners. They match the current chef and can be redrawn later without moving anything else.
- The body, arms and aprons are drawn for this template in `template.mjs`. Arms sit over the apron, and the chin covers its top edge.
- Hats enlarge the approved shapes smoothly and get a fresh outline. Patterns are painted after fitting, so they stay crisp.
- Colors, patterns and ornaments come from `art-source/rd/tools/cosmetic-designs.mjs`.

## Drawing for it

- Keep the outline `#442336` and light from the upper left.
- Aprons show from row 62 down, below the chin. Put the main motif near the pocket center, around row 73.
- Hats should end by row 32 so the eyes and hairline stay visible. Side pieces such as kerchief tails can hang lower.
- Check every piece on all 18 hairstyles with `out/sheet-hairstyles.png`.

## Redrawn heads

`heads.mjs` redraws all 18 hairstyles and 18 expressions under the names the app already uses. Hair has a back layer (behind the body) and a front layer. Under a hat, hair above row 21 is hidden so tall styles fit.

Aiden chose the bold outline on 2026-12-30. Parts are drawn with one-pixel lines, then `drawChef` adds one more pixel of ink inside the outer edge of the finished chef. That step needs the whole picture, so the app has to add it after stacking the layers.

## Gear collection

`gear.mjs` holds 28 tougher, funnier and non-gendered cosmetics in 14 sets, drawn directly on this template with no generation. It adds seven hat shapes, four garment shapes, and 14 colors outside the first batches' cream, orange, pink, mint and blue. Themes such as lava, sunset and tartan mix several colors, and are meant for chosen pieces only, not every shape.

```
node art-source/chef-template/build-gear.mjs
```

This writes each piece, `catalog.json` and three review sheets to `out/gear/`, including one hat of each new shape on all 18 hairstyles. Rarity follows the [four levels](../../docs/cosmetic-shop.md#rarity).
