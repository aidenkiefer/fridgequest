# Retro Diffusion art bible and Tier 1 batch plan

Written 28 December 2026 from this repo (design guide, `globals.css`, inline art, [art provenance](art-provenance.md)) and Retro Diffusion's public docs. It is a plan: no images were generated and no app code changed. The visual choices are provisional until a Figma board exists.

## Decisions (settled 28 December 2026)

1. **Sprite grid.** Generate at native size (16×16 icons, 32×32 dishes). Making art at 64px and shrinking it costs the same with RD Lite and breaks the one-pixel outlines. The pilot picked `rd_lite__default` with the palette and one reference sheet. `rd_craft__item` tilted items diagonally, and `rd_core__default` left a background halo at 16px. The logo used built-in `rd_pro__default`, not a custom style.
2. **Item types.** Leftover and ready-meal types arrive in a separate PR. Ready meals are foods that can be eaten without a recipe, such as ramen, hot dogs and frozen meals. The batch 1 ready-meal art is a frozen tray.
3. **Stack.** Next.js and React. Angular and Spring Boot references were left over from an old plan.
4. **Chef avatar.** Kept out of Tier 1.
5. **Approved sprites.** Not regenerated. Four of them make up the reference sheet.

Batch 1 is generated and the picks are in `public/art/`. See [art provenance](art-provenance.md#retro-diffusion-batch-1-2026-12-28). It used about a third of a Starter plan month.

## Visual language

### Palette for art (`input_palette`)

From `src/components/art/pixel-grid.ts`:

| Family | Highlight | Base | Shade |
| --- | --- | --- | --- |
| Ink (outline) | | `#482835` | |
| White, cream | `#fffdf2` | `#fff1bf` | `#e4c590` |
| Yellow | | `#ffd44f` | `#e99a2c` |
| Orange | | `#ff9638` | `#d4622a` |
| Strawberry | `#ffc0a8` | `#ff695b` | `#bd3648` |
| Green | `#c5e88a` | `#7dbe62` | `#43804a` |
| Sky | | `#8fd0f0` | `#4a8fbd` |
| Steel | | `#d5e3e8` | `#8fa9b6` |
| Toast, brown | `#e6a457` | `#b56f3d` | `#7d4a37` |
| Steam | | `#9a6a50` | |
| Plum | | `#a866a8` | `#70407a` |

To make the palette image (standard library only):

```bash
python3 - <<'EOF'
import zlib, struct
c="482835 fffdf2 fff1bf e4c590 ffd44f e99a2c ff9638 d4622a ffc0a8 ff695b bd3648 c5e88a 7dbe62 43804a 8fd0f0 4a8fbd d5e3e8 8fa9b6 e6a457 b56f3d 7d4a37 9a6a50 a866a8 70407a".split()
row=b"\0"+b"".join(bytes.fromhex(x)*8 for x in c)
chunk=lambda t,d: struct.pack(">I",len(d))+t+d+struct.pack(">I",zlib.crc32(t+d))
open("fridgequest-palette.png","wb").write(b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",8*len(c),8,8,2,0,0,0))+chunk(b"IDAT",zlib.compress(row*8))+chunk(b"IEND",b""))
EOF
```

### UI colors (`src/app/globals.css`)

| Role | Tokens |
| --- | --- |
| Surfaces | `--background #fff8e4`, `--card #fffdf2`, `--butter #ffdf74` |
| Text and lines | `--foreground #412334`, `--border #482835`, `--muted #704c50` |
| Accents | `--accent #ba3141`, `--strawberry #ff695b`, `--mint #ace7c8`, `--sky #b6e6f7`, `--tangerine #ffb569` |
| Freshness | `--fresh #246842`, `--use-soon #815400`, `--expiring` = `--accent` |

Fonts: Jersey 10 (pixel display), Nunito (body).

### Linework and shading

- One art-pixel outline in `#482835`, never pure black.
- Light from the upper left. Flat fills with at most one highlight and one shade per material.
- No gradients, anti-aliasing, soft shadows or baked background.
- Cozy late-2000s handheld feel: chunky, rounded, readable at actual size. Small hearts and plum sparkles are welcome on hero art, not on 16px icons.

### Grid and rendered sizes

| Use | Rendered now | Recommended native | Note |
| --- | --- | --- | --- |
| Ingredients | 48px | 16×16 (3×) | Already correct |
| Nav icons | 30px (24 grid, 1.25×) | 16×16 | Render at 32px (small CSS change) |
| Status, freshness | 16–18px | 16×16 | |
| Dishes | 48–128px boxes | 32×32 | 64, 96, 128 are exact; other boxes need padding |
| Logo mark | about 1.5–1.9× of a 24 grid | 64×64 master | ×3 = 192, ×8 = 512 |
| Home scene | fluid, 164×94 grid | 164×94 | Show at whole multiples where possible |

### Current inconsistencies and risks

- **No licensed packs are in the repo.** Everything older than the new sprites is inline SVG or PNG of **unknown provenance**.
- Two near-identical inks: `#412334` for text, `#482835` for borders and art.
- Many untokenized UI colors, for example `#ffd476`, `#ffbf69`, `#ffe9a0`, `#9be4be`.
- Fractional scaling makes pixels uneven: nav 1.25×, season mark and stickers 1.75×, status glyph 1.33×, chef 1.76× and 2.55×.
- Art grids are mixed (12, 16, 24, 40×44, 48×40, 164×94), and old flat icons sit next to the new outlined sprites.
- No utensil art exists, though the design guide asks for it.
- Generated art drifts in outline weight and scale between batches. Review each group side by side.
- The accessibility branch was still in progress. It had changed no color tokens when this was written.

## RD style setup

### What the docs say

| Topic | Fact |
| --- | --- |
| Price per generation | RD Lite $0.05, RD Core $0.10, RD Pro $0.18 (up to 256px). RD Plus $0.06 and `rd_craft__item` $0.03 are also available through API/MCP |
| Small sizes | Lite, Core and Pro generally accept 12–512px; some styles are narrower |
| Transparency | `remove_bg` (custom styles use `force_bg_removal`) |
| Palette | `input_palette` (custom styles also have `force_palette`) |
| Repeatability | `seed`, `num_images` |
| Negative prompt | **Not supported.** Say what you want, positively |
| Custom styles | RD Pro only. 1–8 `reference_images`, and `user_prompt_template` containing `{prompt}` |
| MCP | `claude mcp add --transport http retrodiffusion https://mcp.retrodiffusion.ai/mcp` (OAuth or API key; keep the key out of the repo) |
| Ownership | The homepage says you own outputs for commercial use. The terms page did not load, so read it yourself before launch |

Sources: <https://www.retrodiffusion.ai/app/guide/api>, <https://github.com/Retro-Diffusion/api-examples>, <https://www.retrodiffusion.ai/mcp>. Model names and prices change; check `estimate_inference_cost` before a batch.

### Style anchors

**A. Items and dishes** (built-in style, or `user_prompt_template`):

```text
single {prompt}, centered, cozy retro handheld kitchen game item, one pixel dark plum outline, flat colors with one highlight and one shade, light from upper left, chunky rounded silhouette, warm food colors, plain empty background
```

**B. UI icons:**

```text
simple {prompt} icon, very bold readable silhouette, one pixel dark plum outline, two or three flat warm colors, front view, centered, cozy retro game menu icon, plain empty background
```

**C. Brand and hero** (Pro custom style):

```text
{prompt}, cozy retro handheld cooking game key art, chunky dark plum outline, cream butter strawberry and mint colors, cheerful rounded shapes, small sparkles, light from upper left, clean flat shading, plain empty background
```

**Avoid** (there is no negative field; if your custom style offers `llm_instructions`, test putting this there): "Keep one subject. No text or letters, no photo realism, no gradients or soft shadows, no black outlines, no background scenery. Do not imitate any existing game, character or logo."

**Reference images for style C (and A if you make one):** 4–8 approved sprites as PNGs, upscaled with nearest-neighbor. Exporting them from the grids is a small follow-up I have not done.

## Pilot, then batch

1. **Pilot:** tomato, eggs and the pantry nav icon at 16×16 with `rd_lite__default`, `input_palette` and `remove_bg`. Compare with `rd_plus__low_res` and `rd_craft__item`. Pick whichever matches the approved sprites.
2. **Batch:** run one group at a time, 4 variants each, record the seed of the pick.

Cost for the list below at those counts, if billed per image: about $8 before re-rolls.

## Tier 1 checklist

The final prompt is the anchor with `{prompt}` replaced by the subject. Example for the first leftover row: "single clear food storage box with a mint lid holding leftover pasta, centered, cozy retro handheld kitchen game item, …". All assets are transparent PNGs unless noted.

### Brand (RD Pro)

- [ ] Logo mark

| Asset | Target path | Size | Model | Anchor | Subject |
| --- | --- | --- | --- | --- | --- |
| Mark, concept 1 | `public/art/brand/mark.png` | 64×64 | Pro | C | a smiling round tomato with a leafy green top and rosy cheeks |
| Mark, concept 2 | same | 64×64 | Pro | C | a smiling mint green refrigerator with a small red heart magnet |
| Mark, concept 3 | same | 64×64 | Pro | C | a red cooking pot with a cream heart and curls of brown steam |

Pick one. Keep the wordmark as real text in Jersey 10; generators are unreliable at lettering.

App icons come from the chosen mark, not from new generations: ×3 for `public/icon-192x192.png` and `src/app/icon.png`, ×8 for `public/icon-512x512.png`. Maskable versions use a solid `#fff8e4` background with the art inside the central safe circle (radius 40% of the width). `public/apple-touch-icon.png` and `src/app/apple-icon.png` are 180×180 opaque, with the mark at ×2 centered. `src/app/favicon.ico` needs its own small export.

### Core UI chrome and nav (RD Lite, anchor B, 16×16)

- [ ] Nav (6)
- [ ] Help and settings (2)
- [ ] Freshness (3)
- [ ] Recipe status (2)

| Asset | Target path | Subject |
| --- | --- | --- |
| Home | `public/art/nav/home.png` | little cottage with a red roof |
| Pantry | `public/art/nav/pantry.png` | mint green refrigerator |
| Recipes | `public/art/nav/recipes.png` | red recipe book with a cream heart and a green bookmark |
| Cooking | `public/art/nav/cooking.png` | orange cooking pot with a lid |
| Friends | `public/art/nav/friends.png` | two pink hearts side by side |
| Profile | `public/art/nav/profile.png` | white chef hat |
| Help | `public/art/nav/help.png` | cream question mark |
| Settings | `public/art/nav/settings.png` | chunky gear cog |
| Fresh | `public/art/status/fresh.png` | green heart |
| Use soon | `public/art/status/use-soon.png` | yellow triangle with an exclamation mark |
| Expiring today | `public/art/status/expiring.png` | red alarm clock |
| Ready | `public/art/status/ready.png` | green check mark in a mint square |
| Not ready | `public/art/status/not-ready.png` | orange exclamation mark in a cream square |

The header's four little staples can reuse approved ingredient sprites. Keep `public/pixel-frame.svg` as code; a stretchable frame is a poor fit for generation.

### Starter pantry (RD Lite, anchor A, 16×16)

- [x] Staple and regular examples: already drawn
- [ ] Leftover
- [ ] Ready meal
- [ ] Demo extras (3)

| Type example | Asset | Target path | Subject |
| --- | --- | --- | --- |
| `STAPLE` | salt, oil, eggs, rice, milk, bread | existing grids | Done; do not regenerate |
| `REGULAR` | tomato, carrot, lemon and the other approved keys | existing grids | Done; do not regenerate |
| `LEFTOVER` | Leftover box | `public/art/ingredients/leftovers.png` | clear food storage box with a mint lid holding leftover pasta |
| `READY_MEAL` | Ready meal | `public/art/ingredients/ready-meal.png` | frozen dinner tray with three compartments of food |
| `REGULAR` (demo extra) | Spinach | `public/art/ingredients/spinach.png` | bunch of dark green spinach leaves |
| `REGULAR` (demo extra) | Cheddar | `public/art/ingredients/cheddar.png` | orange wedge of cheddar cheese with holes |
| `REGULAR` (demo extra) | Tofu | `public/art/ingredients/tofu.png` | white block of tofu on a small plate |

### Dishes (RD Lite, anchor A, 32×32)

- [ ] Six dishes

| Asset | Target path | Subject |
| --- | --- | --- |
| Pasta | `public/art/dishes/pasta.png` | bowl of spaghetti with red sauce and a basil leaf |
| Soup | `public/art/dishes/soup.png` | steaming bowl of orange soup |
| Rice bowl | `public/art/dishes/rice-bowl.png` | bowl of fried rice with peas and carrot |
| Salad | `public/art/dishes/salad.png` | bowl of green salad with tomato slices |
| Sandwich | `public/art/dishes/sandwich.png` | grilled cheese sandwich cut in half |
| Breakfast | `public/art/dishes/breakfast.png` | plate with a fried egg and toast |

The app has no dish-type field, so choosing among these needs a small mapping in code.

### Home and empty states (RD Core)

- [ ] Home scene
- [ ] Empty shelf

| Asset | Target path | Size | Anchor | Subject |
| --- | --- | --- | --- | --- |
| Home kitchen | `public/art/scenes/home-kitchen.png` | 164×94, opaque allowed | C | small cozy kitchen with a smiling mint refrigerator, a window with a striped awning, and a red pot on a stove |
| Empty shelf | `public/art/scenes/empty-shelf.png` | 54×34 | A | empty wooden pantry shelf with one small crate and green leaves |

For the home scene, drop "single" and "plain empty background" from the anchor.

**Later:** chef avatar and expressions, season marks, food stickers and pixel heart, loader animation, utensils, the remaining catalog ingredients.

## Naming, export and handoff

- Lowercase kebab-case. Ingredient file names equal the catalog `icon_key`.
- PNG, RGBA, at **native size**. Alpha is fully on or off. Never commit upscaled or smoothed copies.
- Scale only by whole numbers, with `image-rendering: pixelated`. Never use bilinear resizing.
- Candidates go in `art-source/rd/<group>/<key>/`. Only approved picks go in `public/art/<group>/<key>.png`.
- For each pick, add the style id, full prompt, seed, date and reference images to `docs/art-provenance.md`.
- **Wiring:** the coding agent replaces a grid or inline SVG with an `<img>` that keeps the same width and height, `alt=""` for decoration, and the existing fallback for unknown keys. `next/image` would need `unoptimized` for these. `src/components/art/sprites.test.mjs` should then check that each key's file exists at its native size.
