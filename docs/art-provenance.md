# Art provenance and asset notes

Covers the first replacement slice for issue #49 and the source notes asked for in #10. Inventory taken at base commit `673e3f4`. This is a factual record, not legal advice. **The new sprites are not accepted art until Aiden accepts them** (see [For Aiden](#for-aiden)).

## How an asset is classified

| Class | Meaning |
| --- | --- |
| Documented original | The repo records who or what made it, how, and from which inputs |
| Licensed with evidence | A named source and a license that can be checked |
| Unknown | Anything else. A missing record means unknown, even if a source comment says "original" |

"Documented original" describes the record. It does not settle copyright or ownership.

## Inventory

### Replaced in this slice (documented, awaiting acceptance)

| Asset keys | Source file | Where it shows | Native grid | Shown at |
| --- | --- | --- | --- | --- |
| 24 ingredient keys and `unknown`, listed below | `src/components/art/ingredient-sprites.ts`, drawn by `pantry/pixel-art.tsx` `IngredientIcon` | Pantry slots, item editor, grocery list | 16×16 | 48px (3×) |
| `recipe-pot` | `art/dish-sprites.ts`, drawn by `recipes/recipe-art.tsx` `RecipePot` (also through `cooking/pixel-dish.tsx`) | Recipes, cooking, meal photo and celebration, friend profile | 24×24 | 48, 64, 88, 112, 128px boxes |
| `meal-bowl` | `art/dish-sprites.ts`, drawn by `profile/dish-art.tsx` `DishPlaceholder` | Cooking log, friends feed, friend profile | 24×24 | 72, 88, 96, 112px boxes |

Ingredient keys, with the number of seeded recipes (of 124 in `supabase/seed.sql` and `themealdb-seed.sql`) that use each:

salt 76, oil 57, garlic 45, onion 39, black-pepper 28, eggs 26, butter 26, sugar 22, flour 21, milk 19, broth 16, cumin 15, crushed-tomatoes 15, soy-sauce 15, potato 15, bell-pepper 14, rice 13, pasta 13, carrot 13, bread 12, yogurt 12, tomato 10, lemon 10, chicken 10.

That is every catalog ingredient used by 10 or more recipes, and it includes all six setup staples.

Six other catalog ids reuse a drawing: `whole-milk` (milk), `melted-butter` (butter), `new-potatoes` (potato), `baby-plum-tomatoes` (tomato), `granulated-sugar` (sugar), `extra-virgin-olive-oil` (oil). `spinach`, `cheddar` and `tofu` use batch 1 images. The other 178 of 211 seeded catalog ids used to draw `unknown`. 130 of them now share a picture (next section). The remaining 48, plus unrecognized names, still draw it.

`chicken` is drawn as a drumstick because it reads at 48px. The catalog names it "Boneless chicken breast".

### Shared ingredient pictures

`art/ingredient-families.ts` picks a picture in this order: the ingredient's own sprite, the same food's sprite, a shared base in the ingredient's own colors, a guess from the last words of the name (for custom items), then `unknown`. A cook can also choose the base, color and pattern for a custom item, which wins over the rest.

No image generator was used for this step. The 19 bases in `art/sprite-templates.ts` are existing FridgeQuest sprites with some colors turned into slots, and `art/sprite-tint.ts` fills the slots from the same palette:

| Base | Made from |
| --- | --- |
| `jar`, `bottle`, `can`, `bag`, `carton` | Typed grids for cumin, soy sauce, crushed tomatoes, flour and milk |
| `citrus`, `tuber` | Typed grids for lemon and potato |
| `block`, `bowl`, `bulb`, `loaf`, `meat`, `pepper`, `root`, `round` (only for chosen pictures) | Typed grids for butter, rice, onion, bread, chicken, bell pepper, carrot and tomato |
| `tub`, `tray` | Redrawn by Claude Code after the Retro Diffusion batch 1 leftovers container and ready meal |
| `cheese`, `greens` | Retro Diffusion batch 1 cheddar and spinach, converted to grids and edited by hand |

Each base has the same record and limits as the sprite it came from. `art-source/rd/batch-2.json` lists the images still wanted for the 48.

### Shared dish pictures

`art/dish-art.ts` reads the meal title. It shows a batch 1 dish image, a recolored bowl, an ingredient base on a plate, or the plain `meal-bowl`. A custom leftover or ready meal shows the container in its dish's color. 104 of the 123 starter titles get a fitting picture, with no new images. The recipe list and the meal choices use the same pictures.

The bowls and plate in `art/dish-templates.ts` are batch 1 soup, pasta, rice bowl, salad and breakfast, converted to grids. The plate is the breakfast plate with its food removed. They have the same record and limits as those images.

The app shows copies with redrawn outlines. `art-source/rd/tools/clean-dishes.mjs` closes gaps in each outline and replaces the bowls and the plate with even shapes. It writes `public/art/dishes/clean/` and `art/dish-templates-clean.ts`. The originals stay in `public/art/dishes/` and `art/dish-templates.ts`.

### Still unknown provenance

| Asset | File | Screens | Keys or variants |
| --- | --- | --- | --- |
| Chef avatar | `profile/chef-avatar.tsx`, drawn from [the chef template](../art-source/chef-template/README.md) | Profile, log, friends, shop, pantry nudge, celebration, sign-in notices | hairstyles, expressions, hats, aprons |
| Header tomato, nav icons, header staples, help glyph | `app-shell.tsx` | Every screen | logo, home, pantry, recipes, cooking, friends, profile, four staples |
| Settings gear | `settings-gear.tsx` | Header when signed in | one |
| Kitchen scene | `kitchen-scene.tsx` | Home, help | one |
| Kitchen loader | `kitchen-loader.tsx` | Loading states | one |
| Food stickers, pixel heart | `friends/food-stickers.tsx`, `friends/pixel-heart.tsx` | Friends feed | 6 stickers, heart filled or empty |
| Presentation slider thumb | `profile/pixel-tomato.svg` | Chef editor | one |
| Chef editor marks, stat icons | `profile/chef-editor.tsx`, `profile/kitchen-stats.tsx` | Profile | sparkles, presentation marks, flame, coin |
| Small inline glyphs | `app/page.tsx`, `app/help/page.tsx`, `app/login/page.tsx`, `app/recipes/new/page.tsx`, `recipes/recipe-browser.tsx`, `pantry/pantry.tsx`, `cooking/cooking-guide.tsx` | Various | arrows, chevron, expired and no-date marks, checkbox, page art |
| Pixel frame | `public/pixel-frame.svg` | Framed buttons and boxes | one |
| App icons | `public/icon-*.png`, `public/apple-touch-icon.png`, `src/app/{icon.png,apple-icon.png,favicon.ico}` | Browser tab, home screen, push notifications | tomato |
| Scaffold files | `public/{file,globe,window,next,vercel}.svg` | No reference found in `src/` or `public/sw.js` | unused |

What the history shows, and what it does not:

- `git log` credits the inline art, `pixel-frame.svg`, the slider thumb and the app icons to commits authored by `Cursor Agent`, co-authored by Aiden. The shell files began in the scaffold commit `16c69f3`, and the shell artwork arrived in `5c4faa4`.
- `app-shell.tsx` says "Original placeholder sprites". The base version of `pixel-art.tsx` said "Original pantry sprites" (added in `ee4570a`). Commit messages record no tool settings, prompts, references or license, so these comments are claims only.
- Commit `7237cdc` says the app icons reuse the header tomato. They inherit its status.
- The five scaffold SVGs arrived in `16c69f3` with the Next.js scaffold. They look like create-next-app files (two are the Next.js and Vercel marks), but no license record is in the repo.

## Third-party sources

| Source | License evidence | Commercial use | Modification | Attribution and notices |
| --- | --- | --- | --- | --- |
| Pixelify Sans, Nunito, Jersey 10, Pacifico (via `next/font/google`) | `license: "OFL"` in each `METADATA.pb` under `ofl/` in [google/fonts](https://github.com/google/fonts) at `d50d12f` | Allowed; the font may not be sold on its own | Allowed, under the same license, subject to reserved font names | Copyright notice and license travel with redistributed copies |
| Permanent Marker (same loader) | `license: "APACHE2"` under `apache/permanentmarker`, same commit | Allowed | Allowed; changes must be stated | Include the license and existing notices |
| TheMealDB recipe photos | Not reviewed here; see the recipe source docs | Unresolved here | Unresolved here | Credit is required by project decision |
| Placeholder art packs | None is in the repo or recorded as used | — | — | — |

`next/font` serves the font files from the app, so the app redistributes them. No notices page exists. Whether the metadata inside the font files is enough is a question to settle before launch.

## How the new sprites were made

- **Author:** an AI coding assistant (Claude Code), working for Aiden on 2026-12-28. Each sprite was typed by hand as a text grid, one character per pixel.
- **Tools:** no image generator, image editor, asset pack or downloaded image was used. Headless Chromium rendered the grids so the assistant could look at them and redraw weak ones.
- **Inputs:** the project's design guide, the catalog and seed data, the existing colors in the app's CSS and SVG, and general knowledge of what each food and late-2000s handheld pixel art look like. No ripped or unclear-rights art was supplied or opened as a reference, and nothing was traced.
- **Prior art seen:** the assistant read the old inline SVG source to preserve keys and sizes. The new grids were typed fresh, but several subjects follow the same ordinary conventions as before: salt shaker, oil bottle, milk carton, egg pair, rice bowl, bread slice, pot, filled bowl.
- **Limits of this record:** an AI model cannot list what was in its training data, and no similarity search was run. Human review has not happened.
- **Editable source:** the `.ts` grid files are the source. There are no separate binaries.
- **Third-party attribution:** none is known to be owed for these sprites.

## Style reference (provisional)

No Figma board was available. These choices come from `docs/design-guide.md` and current UI sizes, and should change when the board lands.

| Topic | Choice |
| --- | --- |
| Outline | 1 art pixel, `#482835` (the current `--border` plum) |
| Light | From the upper left: highlights upper left, shade lower right |
| Shading | Flat fills with at most one highlight and one shade per material; no gradients or anti-aliasing |
| Ingredient grid | 16×16, shown at 3× (48px), transparent background |
| Large placeholder grid | 24×24, shown at the largest whole multiple that fits the box |

Palette (`src/components/art/pixel-grid.ts`):

| Family | Highlight | Base | Shade |
| --- | --- | --- | --- |
| Ink | | `#482835` | |
| White and cream | `#fffdf2` | `#fff1bf` | `#e4c590` |
| Yellow | | `#ffd44f` | `#e99a2c` |
| Orange | | `#ff9638` | `#d4622a` |
| Strawberry | `#ffc0a8` | `#ff695b` | `#bd3648` |
| Green | `#c5e88a` | `#7dbe62` | `#43804a` |
| Sky | | `#8fd0f0` | `#4a8fbd` |
| Steel | | `#d5e3e8` | `#8fa9b6` |
| Toast and brown | `#e6a457` | `#b56f3d` | `#7d4a37` |
| Plum | | `#a866a8` | `#70407a` |

### Display scale

The new sprites always land on a whole number of CSS pixels per art pixel. Inside a placeholder box the leftover space is even padding, so layout does not move:

| Box | 48 | 64 | 72 | 88 | 96 | 112 | 128 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Scale | 2× | 2× | 3× | 3× | 4× | 4× | 5× |
| Drawing | 48 | 48 | 72 | 72 | 96 | 96 | 120 |

The visible drawing is smaller than before at some sizes, most noticeably the pot in a 64px box.

Fractional scales remain in art this slice did not redraw, measured in Chromium at 320, 390, 768 and 1280px wide:

| Art | Scale |
| --- | --- |
| Season mark (28px, 16 grid) | 1.75× |
| Status glyph (16px, 12 grid) | 1.33× |
| Chef in the pantry nudge; on the profile | 1.76×; 2.55× |
| Header logo | 1.47× at 320, 1.92× at 768 |
| Nav icons; help glyph at 320 | 1.25×; 0.9× |
| Header staples at 768 | 1.33× |
| Home and help kitchen art, scene and button glyphs | fluid widths, mostly fractional |

From the code, not measured: stickers at 28px and the heart at 28px are 1.75×, and the signed-out pantry shelf (`w-40`, 160px over a 54 grid) is 2.96×.

## Adding or editing a sprite

1. Edit a grid in `src/components/art/`. Rows must all be the grid width; `.` is transparent.
2. Use the catalog `icon_key` as the key. For the same food under another id, add an alias.
3. Run `npm test`. It checks grid bounds, palette keys, fallback behavior, seeded keys and placeholder scaling.
4. Look at it at actual size before calling it done.

## Remaining work for #49

1. **Batch 2 runtime integration.** Done 2026-12-30; see the batch 2 section below. Before it, 48 of 211 catalog ingredients showed the plain crate (measured with a script against the catalog and code at 0d2365a). Now none do.
2. **Saved custom pictures.** The manual picker is available with fixture data. Signed-in persistence needs the pantry schema follow-up. [Saved pictures #123](https://github.com/aidenkiefer/fridgequest/issues/123)
3. **Small icons, brand, and chrome.** Review older season marks, stickers, hearts, gear, utensils, badges, the loader, and other remaining legacy art. Select and review the final app mark.
4. **Avatar and cosmetics.** Fit the new wearable masks to the existing chef before expanding wardrobe, avatar, and decor coverage. [Cosmetic art production plan](cosmetic-art-production.md)
5. **Cleanup and evidence.** Record each runtime import and derivation here, and verify unused or unknown legacy files before removal.

## Revision, 2026-12-28

Aiden reviewed the first slice, approved the general look and asked for changes: two same-sized egg shapes, all-yellow butter, a single potato, the lemon leaf at the right end, a symmetrical drumstick top, and on the pot the heart, sparkles and uneven brown steam from the earlier drawing. The assistant edited the grids. The pot's heart, sparkles and steam shape are deliberately modeled on the previous `RecipePot`, whose provenance is unknown, so weigh that when judging the pot as original. A new palette key `m` (`#9a6a50`) colors the steam.

This approval covers appearance. Whether to accept AI-authored grids as original art is still open. Further asset work moves to a separate workflow ([art bible](retro-diffusion-art-bible.md)).

## Retro Diffusion batch 1, 2026-12-28

Generated images, unlike the typed grids above. Aiden chose the picks from four candidates per asset (two for the logo concepts).

- **Author and tool:** Claude Code, working for Aiden, calling Retro Diffusion's hosted API through its MCP server on Aiden's Starter plan.
- **Inputs:** a 24-color palette image made from `pixel-grid.ts`, and one reference image: the approved tomato, carrot, eggs and bread grids on a 2×2 sheet, scaled ×4 with nearest-neighbor. No third-party image was used as input.
- **Prompts:** describe the subject plus the style anchors in the art bible. None names a game, character, artist or brand.
- **Record:** `art-source/rd/manifest.json` gives the model, size, full prompt and request id of every run. The API returned no seeds, so the request id is the only identifier. Every candidate is kept under `art-source/rd/<group>/<key>/`, with a review sheet in `art-source/rd/_review/`.
- **Output:** native size, RGBA, alpha fully on or off, with no resizing or edits after download.
- **Limits:** nobody has checked how close these images are to existing art, and nobody here knows what the model was trained on. Retro Diffusion's homepage says users own outputs for commercial use. The terms page has not been read.

| Asset | File | Model | Size | Candidate |
| --- | --- | --- | --- | --- |
| Logo concepts (pick later). The fridge is also the pantry heading icon | `public/art/brand/mark-fridge.png`, `mark-pot.png`, `mark-tomato.png` | `rd_pro__default` | 64×64 | fridge-0, pot-1, tomato-0 |
| Nav: home, pantry, recipes, cooking, friends, profile, help, settings | `public/art/nav/*.png` | `rd_lite__default` | 16×16 | lite-0, 1, 2, 1, 0, 3, 0, 2 |
| Status: fresh, use soon, expiring, ready, not ready | `public/art/status/*.png` | `rd_lite__default` | 16×16 | lite-3, 0, 0, 2, 0 |
| Pantry: leftovers, ready meal, spinach, cheddar, tofu | `public/art/ingredients/*.png` | `rd_lite__default` | 16×16 | lite-3, 2, 0, 2, 0 |
| Dishes: pasta, soup, rice bowl, salad, sandwich, breakfast | `public/art/dishes/*.png` | `rd_lite__default` | 32×32 | lite-2, 1, 2, 1, 2, 2 |
| Home kitchen | `public/art/scenes/home-kitchen.png` | `rd_core__default` | 164×94, opaque | core-3 |
| Empty shelf | `public/art/scenes/empty-shelf.png` | `rd_core__default` | 54×34 | core-2 |

Batch 1 runtime integration landed across navigation, Home, freshness states, ingredients, and dishes. The quick-meal UI uses the leftover and ready-meal icons. The three logo concepts await selection.

### Where batch 1 shows

- **Dishes:** meals without a photo, in the cooking log, friends feed, friend profiles, cooking and the celebration. The app has no dish type, so `src/components/art/dish-art.ts` picks one from the title. A title with no match keeps `meal-bowl` or `recipe-pot`.
- **Status:** pantry freshness tags and recipe rows. Expired and no-date tags keep their small inline marks.
- **Ingredients:** pantry slots, item editor and grocery list.
- **Scenes:** home, and the empty and signed-out pantry.
- **Not shown yet:** the three logo concepts, until one is chosen.

## Retro Diffusion batch 2, 2026-12-29

PR #120 added 60 generated 16×16 candidates, one hand-recolored eggplant, the selected source image for each of 28 items, and two review sheets. The inputs and generation runs are recorded in [the manifest](../art-source/rd/manifest.json); `picks` there is the approved file per item, and [batch-2.json](../art-source/rd/batch-2.json) now links each pick to the runtime art and to every catalog id it draws. [Batch 2 PR](https://github.com/aidenkiefer/fridgequest/pull/120)

### Runtime integration, 2026-12-30

All 28 picks are in the app and all 48 remaining catalog ids have art. Each pick was converted with `art-source/rd/tools/png-to-grid.mjs` (nearest palette color). The source PNGs were not edited.

- **Outline.** Every edge pixel that was not the dark plum outline became outline, so the outline is continuous. A test checks that each silhouette equals the source PNG's opaque pixels. The one exception is the chilli stem, a one-pixel green line with nothing to its left, kept green.
- **Apple.** The pick came out burnt orange. Its oranges and browns were recolored to the palette's red and red shade so it reads as an apple.
- **Seven shared bases** (`foodTemplates` in `sprite-templates.ts`), with color slots: steak (beef, flank and skirty steak, brisket, pork, lamb), mince tray (ground beef, ground pork, lean minced beef, minced pork, doner meat), fish fillet (fish fillet, white fish, salmon, tuna), shrimp (shrimp, prawns, raw king prawns), long onion (scallions, spring onions, leek, chives), chilli (red, green; the stem takes the cap color) and long squash (zucchini, cucumber, squash, eggplant; stem is the cap).
- **Reds and oranges.** Steak, shrimp, fish and chilli picks mixed red and orange. Each color was assigned to a light, main or shade slot, or to a fixed part (fat, tray, string), so a pork or white fish is no longer red. A test lists every letter a base keeps fixed.
- **Eggplant.** Aiden chose the long-squash shape in purple. It is the shared base in the plum ramp with a green stem, not the pixels of `recolor-0.png` (its highlight is peach, not lilac); the outline matches.
- **Same food, one picture.** Flank steak and skirty steak use beef; lean minced beef uses ground beef; minced pork uses ground pork; spring onions use scallions. The ramps (crimson beef, pink pork, red lamb; pink, orange, dark red and white fish; pink, orange and steel-grey prawns; green, light green and dark green onions) are listed in `ingredient-families.ts` and tested to produce different pictures.
- **Twenty sprites** have their own keys in `ingredient-sprites.ts`: tortillas, mushrooms, broccoli, cabbage, apple, bacon, avocado, banana, ginger, celery, sausages, lamb leg, blueberries, beets, coconut, fries, shortening, bean sprouts, pine nuts and stir-fry vegetables.
- **Custom pictures.** The seven new bases are not in `spriteTemplates`, which feeds the custom-item picker, so the picker and saved `shape:color:pattern:cap` looks are unchanged.
- **Reviewed at actual size** on the pantry and grocery components at 320, 390, 820 and 1180 px. Foods that look weakest: the doner and brisket variants of the tray and steak, and chives against scallions.

Aiden has not yet reviewed the finished runtime art. The ownership and training-data limits listed for batch 1 apply here too.

## Crumbs icon and loot box art, 2026-12-30

Drawn by code in [art-source/loot](../art-source/loot/README.md), with no paid generation and no outside reference art. Aiden approved the icons, boxes and splash art on 2026-12-30. The app uses copies in `public/art/loot/`, and a test checks that they match the source files.

- **Crumbs icon:** beside Crumbs amounts in the shop, quests and meal results.
- **Splash:** the loot box card in the shop.
- **Box parts:** the opening animation.

## Shop tab and profile icons, 2026-12-30

Five 16×16 icons typed as grids by Claude Code in [art-source/icons/build.mjs](../art-source/icons/build.mjs), using the colors of the existing tab icons. No paid generation and no outside reference art. Aiden has not reviewed them yet.

- **Shop tab:** `public/art/nav/shop.png`. It replaces the Cooking tab. `public/art/nav/cooking.png` now marks a quest on the home page.
- **Profile buttons:** `public/art/icons/pencil.png`, `friends.png`, `heart.png` and `inbox.png`.

## Home page icons, 2026-12-30

`public/art/icons/grocery.png` and `new-recipe.png`, drawn the same way in the same file. Quests reuse the cooking pot, alarm clock, green heart and chef hat icons. Aiden has not reviewed them yet.

`public/art/walls/*.png` are the six patterned kitchen backgrounds: Diner checkerboard, Teal subway tile, Terracotta hexagons, Painted tile, Lemon grove, and Cozy cabin. `art-source/walls/build.mjs` draws them from code as small repeating tiles, with no image generator and no reference pictures. Aiden has not reviewed them yet.

## UI art kit, 2026-12-31

37 images in `public/art/ui-kit/`, drawn by code in [art-source/ui-kit](../art-source/ui-kit/README.md), with no paid generation and no outside reference art. Aiden approved them on 2026-12-31. They cover the reward effects, button skin and glyphs, chef editor tabs, empty screens and rarity backdrops. `node art-source/ui-kit/build.mjs --check` compares the app's copies with the source.

## Notepad drawers and chef wall decor, 2026-12-31

- **Spiral binding:** `public/art/ui-kit/notepad/binding.png`, drawn by code in `art-source/ui-kit/binding.mjs`, with no paid generation. It runs along the top of the drawers that open from the bottom of the screen.
- **Wall decor:** `window.png`, `shelf.png`, `pans.png` and `garlic.png` in `public/art/decor/`, unedited Retro Diffusion output at 48×48. The chef editor hangs two at random each time it opens, at random spots within the limits in `src/lib/profile/wall-decor.ts`. Prompts and request ids are in `art-source/rd/manifest.json`; both candidates of each are in `art-source/rd/decor/`.

Claude Code picked the candidates. Aiden has not reviewed them yet.

## For Aiden

- Accept or reject AI-authored grids as FridgeQuest's original art. This includes whether you are comfortable with what can and cannot be claimed about ownership of AI-made work before a launch.
- Approve the look: palette, outline, the drumstick for chicken, and the smaller pot at 64px.
- Decide what to do about the older art with unknown provenance. Redrawing it (batches above) is one route; recording how it was made is another, if that information still exists.
- Confirm font license notices before a public launch.
- Read Retro Diffusion's terms on output ownership before launch, and choose which logo concept becomes the app mark.
