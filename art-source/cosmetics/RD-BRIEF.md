# Retro Diffusion brief for the cosmetic pilot

Draft for review. **Nothing here was generated and no Retro Diffusion call was made.** It follows
[docs/retro-diffusion-art-bible.md](../../docs/retro-diffusion-art-bible.md) and the production contract
in [docs/cosmetic-art-production.md](../../docs/cosmetic-art-production.md). The current fixtures are
local test shapes, so the first job for RD is a better-looking silhouette, which the pipeline then recolors.

## Free from the script (no generation)

Given one approved silhouette (outline, cloth, light, shade, details; optional rear layer):

- Any palette ramp (`tools/lib/palettes.mjs`), for example the shop's strawberry, mint, berry, sky.
- Any tiled pattern: plain, gingham, dots, stripes, and new 4x4 tiles added in code.
- Pattern shifted by `patternOrigin`, plain versus patterned pairs, native PNGs, 8x previews and
  contact sheets across every hairstyle.

## Needs a new silhouette (generate, then hand-fit)

RD output is a drawing reference or mask source only. Re-fit it to the 40x44 grid, one-pixel `#442336`
outline, flat fills with one highlight and one shade, light from the upper left.

| Piece | Canvas | Anchors | Constraints | Prompt (style anchor A, fill the `{prompt}`) |
| --- | --- | --- | --- | --- |
| Cross-back apron | 40x44, front only | centerX 20, topY 30, hemY 38..40 | Inside the torso (x 9..31) and above the leg gap; leave hands (x 11..14 and 26..29, y 35..37) readable | `cross-back chef apron with a bib and a skirt, front view, flat cloth` |
| Overalls | 40x44, front only | same | Straps may rise to y 28 but must not cover the chin or face (y 16..28 at x 10..30); two light buttons as `details` | `kitchen overalls with a bib and two round buttons, front view` |
| Ruffled apron | 40x44, front only | same | One-pixel hem scallop only; no loose pixels | `short ruffled chef apron with a pleated hem, front view` |
| Wide cap | 40x44, front + rear | centerX 20, browY 13..17 | Brim at most x 7..33; hair-safe: test on pompadour, fauxhawk, bun, braids; rear layer for any part that sits behind hair | `soft wide chef cap with a short brim, front view` |
| Tall toque alternative | 40x44, front + rear | centerX 20, browY 13..17 | Top above y 1 is cropped; keep the crown inside y 1..14 | `tall pleated chef toque, front view` |
| Hero headpiece | 40x44, front + rear | centerX 20, browY 13..17 | Distinct silhouette, still inside the canvas and readable at 48 px wide | `{whimsical kitchen headpiece}, front view` |

Generation settings (from the art bible's pilot notes): `rd_lite__default`, 2 to 3 candidates per
piece, native-size 40x44 where the model accepts it (else 64x64 and re-fit), plain empty background
with `remove_bg`, the 24-color project palette as `input_palette`, the current chef pasted as a single
reference image so proportions match. Never put "pixel art" or "transparent background" in the prompt.

## Not covered in this pilot

The issue also asks for a repeatable **wall tile** and a premium **vignette**. This pilot does not
touch portrait backgrounds: they need a separate tiling tool and a layout behind the chef (the free
part is recoloring wall and floor from small tiles; the vignette is one generation plus fitting).
