# Retro Diffusion brief for the cosmetic pilot

The committed apron and cap are local test fixtures. Start this generation pass after Aiden approves it. The two approved candidates from this pass will serve as reusable silhouettes.

## First session

| Piece | Candidates | Fitted canvas and anchors | Prompt subject |
| --- | ---: | --- | --- |
| Market Pocket Apron | 2 | 40×44 front layer. Center x20, top y30, hem y38–40. Leave the hands readable at x11–14 and x26–29, y35–37. | Single practical chef bib apron with a large stitched market pocket, front view, large clean cloth shapes |
| Little Lemon Beret | 2 | 40×44 front and optional rear. Center x20, brow y13–17. Start with a brim inside x7–33 and keep the crown within the canvas. | Single soft chef beret with a small lemon-leaf tab, front view, broad brim and clean outline |

Use `rd_lite__default`, the 24-color project palette as `input_palette`, `remove_bg`, and style anchor A from the [art bible](../../docs/retro-diffusion-art-bible.md#style-anchors). Ask for one centered garment on a plain background, with flat fills, upper-left light, and a single dark-plum contour. The prior ingredient run used an approved sprite reference sheet. Use that sheet if the Lite request supports it. Keep the chef as a local fitting overlay, using only authorized references in generation.

Request 40×44 if the selected style accepts the dimensions. Confirm that with the cost estimate before submitting. If it requires another size, use 64×64 as a reference and redraw the masks manually on the 40×44 grid. Preserve the chef’s one-pixel `#442336` ink. Keep prompt, dimensions, model, palette, reference, request ID, seed when returned, and approved candidate.

The art bible lists Lite at **$0.05 per image**, so four candidates cost **about $0.20** at that rate. Two additional candidates would bring the estimate to **$0.30**. Confirm the live estimate once authorized. Use the script to make plain and patterned proofs from each pick and fit-review them before ordering more silhouettes.

## Free from the script (no generation)

Given one approved silhouette (outline, cloth, light, shade, details; optional rear layer):

- Any palette ramp (`tools/lib/palettes.mjs`), for example the shop's strawberry, mint, berry, sky.
- Any tiled pattern: plain, gingham, dots, stripes, and new 4x4 tiles added in code.
- Pattern shifted by `patternOrigin`, plain versus patterned pairs, native PNGs, 8x previews and
  contact sheets across every hairstyle.

## Fit decisions

- Hats may cover the tops of hairstyles. Visible edges must fit cleanly. Refine the bun overlap before approving a real cap.
- Pale aprons are welcome with a stronger seam, edge or shade that separates them from the white jacket at 48 px.
- Start design-defining details at two native pixels wide or with a 2×2 cluster, then review at 48 px. Fine decorative stitches can be smaller.
- Keep the dark outline. Adjust the local backing on dark app surfaces where the chef silhouette is hard to read.

Review these visually on the composed chef. The build continues to enforce measurable mask and registration rules.

## Later work

Fit the wall tile and portrait backdrop in a separate pass. Consider other apron and hat silhouettes after these two have been approved on the chef.
