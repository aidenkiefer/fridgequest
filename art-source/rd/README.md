# Retro Diffusion batch 1

Aiden selected these native-size PNGs for FridgeQuest’s first Retro Diffusion batch. The manifest links each selection to its source candidate.

- **Author and tool:** Claude Code, working for Aiden, calling Retro Diffusion's hosted API through its MCP server on Aiden's Starter plan.
- **Inputs:** a 24-color palette image made from Claude’s palette work on the art branch, and one reference image: the approved tomato, carrot, eggs and bread grids on a 2×2 sheet, scaled ×4 with nearest-neighbor. No third-party image was used as input.
- **Prompts:** describe the subject plus the style anchors in the batch plan on the art branch. None names a game, character, artist or brand.
- **Record:** `art-source/rd/manifest.json` gives the model, size, full prompt and request id of every run. The API returned no seeds, so the request id is the only identifier. Every candidate is kept under `art-source/rd/<group>/<key>/`, with a review sheet in `art-source/rd/_review/`.
- **Output:** native size, RGBA, alpha fully on or off, with no resizing or edits after download.
- **Limits:** nobody has checked how close these images are to existing art, and nobody here knows what the model was trained on. Retro Diffusion's homepage says users own outputs for commercial use. The terms page has not been read.

| Asset | File | Model | Size | Candidate |
| --- | --- | --- | --- | --- |
| Logo concepts (pick later) | `public/art/brand/mark-fridge.png`, `mark-pot.png`, `mark-tomato.png` | `rd_pro__default` | 64×64 | fridge-0, pot-1, tomato-0 |
| Nav: home, pantry, recipes, cooking, friends, profile, help, settings | `public/art/nav/*.png` | `rd_lite__default` | 16×16 | lite-0, 1, 2, 1, 0, 3, 0, 2 |
| Status: fresh, use soon, expiring, ready, not ready | `public/art/status/*.png` | `rd_lite__default` | 16×16 | lite-3, 0, 0, 2, 0 |
| Pantry: leftovers, ready meal, spinach, cheddar, tofu | `public/art/ingredients/*.png` | `rd_lite__default` | 16×16 | lite-3, 2, 0, 2, 0 |
| Dishes: pasta, soup, rice bowl, salad, sandwich, breakfast | `public/art/dishes/*.png` | `rd_lite__default` | 32×32 | lite-2, 1, 2, 1, 2, 2 |
| Home kitchen | `public/art/scenes/home-kitchen.png` | `rd_core__default` | 164×94, opaque | core-3 |
| Empty shelf | `public/art/scenes/empty-shelf.png` | `rd_core__default` | 54×34 | core-2 |

None of these is wired into the app yet. `leftovers` and `ready-meal` wait for the item types coming in a separate PR.

# Batch 2: planned, nothing generated

`batch-2.json` covers the 48 catalog ingredients that still show the plain crate, with 28 pictures. A test fails if the plan and the app's fallback disagree.

For the session with the Retro Diffusion MCP:

1. Check the price and balance first. Then run each item at two images, using the batch 1 settings: `common` and `suffix_A` in `manifest.json`.
2. Save candidates under `art-source/rd/ingredients/<key>/` and add the runs to `manifest.json`.
3. After Aiden picks, turn each pick into a grid: `node art-source/rd/tools/png-to-grid.mjs <file.png>`. It snaps every pixel to the nearest palette color, so compare the result with the image.

Where the grid goes depends on the item's `kind`:

- **`sprite`:** one food. Add the grid to `src/components/art/ingredient-sprites.ts` under its key.
- **`base`:** one shape for several foods. The prompts ask for orange so the fill is easy to separate. Turn the fill colors into slots, for example `png-to-grid.mjs steak.png y=1 o=2 O=3`. Add the grid to `sprite-templates.ts`, then add a line per food to `looks` in `ingredient-families.ts`, such as `salmon: ["fish", "pink"]`.

Then remove the finished items from `batch-2.json` and update `docs/art-provenance.md`.
