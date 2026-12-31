# UI art kit

Shared pixel art for rewards, buttons, tabs, empty screens and rarity backdrops.

| File | What it holds |
| --- | --- |
| `palette.mjs` | Color letters and the rarity colors |
| `grids.mjs` | Hand-drawn grids: glyphs, tabs, sparkle, confetti, steam, ribbon |
| `binding.mjs` | The spiral along the top of the notepad drawers |
| `empty.mjs` | The three empty-screen pictures, drawn from shapes |
| `kit.mjs` | Ring, stamp plate, button skin, backdrops, and the list of every export |
| `motion.md` | When to use each reward moment. Their data is `src/components/art/reward-moments.ts` |
| `manifest.json` | Size, frames, colors, source and use of every file, plus what was reused |
| `review/` | The review page and its contact sheet |

Use Node 24, from the repo root:

```bash
node art-source/ui-kit/build.mjs            # write public/art/ui-kit
node art-source/ui-kit/build.mjs --check    # compare pixels, sizes, edges and contrast
node art-source/ui-kit/review.mjs           # write the review page and manifest
node art-source/ui-kit/review.mjs --sheet   # also photograph it (needs qa/recipe-smoke installed)
```

Show everything at whole multiples with `image-rendering: pixelated`. Backdrops use a centered `background-size` of 256×192 on wide cards and 128×96 on 80 px tiles. They include the diamond.

## Differences from the brief

- The pencil tab reuses `public/art/icons/pencil.png`, so `chef-tabs/` has five files.
- `step-check` is the resting tick. Its three frames are in `step-check-strip`.
- Confetti comes as five recolored strips instead of one strip recolored in the browser.
- Backdrops add mixes of each base and accent. The diamond is the 60% mix the shop shows today.
- The stamp plate has a filled cream middle, so its label stays readable over any card.
