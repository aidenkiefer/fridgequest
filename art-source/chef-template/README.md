# Chef template, 80×88

A larger chef that keeps the original round shape and gives cosmetics room for detail. Aiden chose the B1 body on 2026-12-30: twice the pixels of the 40×44 chef, four extra rows at the tummy, and gently curved sides. The canvas keeps the same proportions as 40×44, so the chef should take up the same space on each screen.

**Status:** art for review. The app still draws the 40×44 chef.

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

## Redrawn heads (mockup, awaiting review)

`heads.mjs` redraws nine hairstyles and nine expressions with one-pixel lines, three of each per presentation, using names the app already has. Hair has a back layer (behind the body) and a front layer. Under a hat, hair above row 21 is hidden so tall styles fit. `drawChef(look, outfit)` returns the finished picture. The other nine hairstyles and nine expressions still use the doubled heads.
