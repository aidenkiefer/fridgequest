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
