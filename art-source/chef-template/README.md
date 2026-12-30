# Chef template, 80×88

A larger chef that keeps the original round shape and gives cosmetics room for detail. Aiden chose the B1 body on 2026-12-30: twice the pixels of the 40×44 chef, four extra rows at the tummy, and gently curved sides. The canvas keeps the same proportions as 40×44, so the chef should take up the same space on each screen.

**Status:** Aiden approved the template, heads and gear on 2026-12-30. The app draws this chef.

## Rebuild

```
node art-source/chef-template/build.mjs
```

This writes the layers, three finished outfits, and two review sheets to `out/`, and the canvas size, layer order and anchor points to `template.json`. Nothing here uses Retro Diffusion credits.

## In the app

```
node art-source/chef-template/export-app.mjs
```

Run this after changing any design, and commit what it writes. A test fails when the app's copy is out of date.

- `src/lib/profile/chef-art.ts` holds every layer as compact text: body, hair, faces, hats and aprons. Skin, hair and eye colors are left as names for the app to fill in.
- `src/lib/quests/wearables.ts` lists every piece with its name, slot and rarity.
- `out/gear/sheet-every-piece.png` shows all of them worn. Run `build-gear.mjs` first, because it clears that folder.

`src/lib/profile/chef-pixels.ts` stacks the layers, closes gaps and adds the bold outline. A new piece can be worn as soon as it is exported. It can be bought or won only once a migration adds it to the database.

`classics.mjs` redraws the app's ten original clothes and the ruffle cafe apron, and turns batch 1's variations into designs.

## How it is put together

- Every layer is a transparent 80×88 PNG. The order, back to front, is rear hat, body, apron, arms, neck, head, face, front hat, held item. The `hatRear`, `neck`, `face` and `held` layers are reserved and have no art yet.
- The head, hair and face come from the app's chef, doubled with smoothed corners. They match the current chef and can be redrawn later without moving anything else.
- The body, arms and aprons are drawn for this template in `template.mjs`. Arms sit over the apron, and the chin covers its top edge.
- Aiden asked for hats 10 to 15% bigger on 2026-12-30, so hats are drawn 12.5% larger than their written shapes (`HAT_SCALE`). They grow up and out from the brim. A hat's canvas starts six rows above the chef's (`HAT_LIFT`), and the app lets those rows show above the chef's box.
- Hats enlarge the approved shapes smoothly and get a fresh outline. Patterns are painted after fitting, so they stay crisp.
- Colors, patterns and ornaments come from `art-source/rd/tools/cosmetic-designs.mjs`.

## Drawing for it

- Keep the outline `#442336` and light from the upper left.
- Aprons show from row 62 down, below the chin. Put the main motif near the pocket center, around row 73.
- Write a hat's shape at its original size; it is enlarged for you. Hats should end by row 32 so the eyes and hairline stay visible. Side pieces such as kerchief tails can hang lower.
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

## Everyday shapes

`shapes.mjs` adds three hats and three garments in common and uncommon versions: Bucket Hat, Picnic Boater, Cat Ear Cap, Chef Coat, Wrap Apron and Sweater Vest. Each comes in four solid colors and six patterns. Add a look with one line in `SETS`.

```
node art-source/chef-template/build-shapes.mjs
```

This writes each piece, `catalog.json` and two review sheets to `out/shapes/`. `shopShape` in `export-app.mjs` names the shape the weekly shop counts, because it offers at most two pieces of one shape.

## Summer set

`summer.mjs` holds the Tropical Shirts, Duck Ring, Six-Pack Apron, Coconut Top and Snorkel Set. Every chef wears the same art, and clothes always go over a tee or rash guard. `build-summer.mjs` writes the pieces and a review sheet to `out/summer/`.

## Costume sets and loot boxes

The full costumes in `sets/` are drawn with the shared tools in `costume-kit.mjs`. They are not in the app yet.

- `node art-source/chef-template/build-costumes.mjs [set-name]` draws one sheet per set in `out/costumes/`.
- `node art-source/chef-template/build-boxes.mjs` draws one sheet per planned loot box in `out/boxes/` and writes `docs/loot-box-contents.md`.
- `node art-source/chef-template/build-motion.mjs` draws the moving Legendaries, 16 frames across, in `out/motion/legendaries.png`. It takes about half a minute.

`boxes.mjs` holds the plan: which set and older pieces go in each box, and the rarity each piece should have.

`sets/legends.mjs` redraws the first Legendaries. A drawing moves when it reads `turn()` or `sway()` from the kit's `clock`. Frame 0 is always the still picture. Small loose things, such as sparks, go on `p.fx`, which is drawn above the chef's bold outline.
