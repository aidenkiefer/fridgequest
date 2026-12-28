# FridgeQuest aesthetic and design guide

Working guide for first-draft UI components, icons, and art. Product facts come from the pre-planning and aesthetic brief and from `docs/project-context.md`. Confirmed product calls come from `docs/decisions.md`. Stage timing comes from `docs/feature-stages.md`.

Aiden will make the Figma inspiration board later. This guide does not replace that board. It records what is already settled, what first-draft work may assume, and what the board still needs to lock.

**Locked** means the brief, a confirmed decision, or a confirmed stage placement already says it. **Open design note** means the brief does not settle it. Open notes are not rules. First-draft work may pick a temporary treatment and must stay ready to change when Aiden’s board lands.

---

## How to use this guide

Use this file when drafting:

- UI components (cards, buttons, tabs, grids, cooking-mode chrome)
- Icons (ingredients, utensils, badges, freshness, social)
- Placeholder art (licensed packs through v1)
- Later original art (v2)

Stack for any implementation that follows: **React and Next.js**, with TypeScript, as a mobile-first web app. This guide does not scaffold the app.

Stage timing that affects look:

| Look item | Stage |
| --- | --- |
| Cream / butter backgrounds, thick-bordered cards, pressable buttons, pixel icons for the starter ingredient set, chunky pixel headers, readable sans-serif recipe text | MVP |
| Licensed placeholder art | Allowed through v1 |
| Avatar cheer on meal complete, meal-complete celebration | MVP |
| Avatar expire reaction, RPG speech-bubble tips and alerts | v1 (suggested default in the stage outline) |
| Optional 8-bit / 16-bit UI sounds | v1 |
| Seasonal pantry themes and icons | v1 |
| Original art replacing placeholder packs | v2 |
| Reduced-motion path and readable contrast on pixel chrome | v3 beta (suggested default in the stage outline) |

---

## 1. Visual identity

### Locked

The named look is **“Late 2000s Handheld Joy.”**

FridgeQuest should feel alive, tactile, warm, and nostalgic, like booting up a beloved handheld game in 2008, while remaining effortless on a modern smartphone. The brief describes modern apps as flat, sterile, white-and-gray, and corporate. FridgeQuest rebels against that.

**Retro vibe, modern usability.** Borrow the spirit, warmth, color, and pixel-art charm of late-2000s handheld games. Pair that with modern mobile navigation: bottom tab bar, swipeable cards, and thumb-friendly buttons.

**Not a literal dual-screen Nintendo DS layout.** Do not split the phone into two stacked game screens, a top “scene” and a bottom “touch” panel, or a fake DS bezel as the app chrome.

**Cooking Mama spirit** is the named visual reference: dish icons, menus, timers, and kitchen workspaces. Use it as lookbook material for proportions, shading, color vibrancy, and how a cozy cooking game frames work. Do not copy Cooking Mama screens, sprites, logos, or characters.

Other named lookbook sources (inspiration only, not product features):

- Indie cozy / kawaii pixel food and kitchen UI packs, including as possible placeholder art while building
- Retro dialogue boxes, heart / health meters (adaptable into freshness meters), and chunky 8-bit buttons

**Pixel art everywhere.** Every ingredient, utensil, badge, and UI icon uses crisp, hand-crafted pixel art with warm, dark outlines: **deep plum or espresso**, not harsh pure black.

**Chibi / Kibi avatars.** Expressive, big-headed, small-bodied character sprites that react to user actions. Named reactions: cheering when a meal is finished; sweating when an item is about to expire.

### Open design notes

1. **Pixel grid and scale.** The brief does not lock 16×16, 32×32, or another base size. Itch.io lookbook packs mention both. Lock a scale on the Figma board before drawing a large icon set, so placeholders and original art share proportions.
2. **Outline color.** Deep plum and espresso are both allowed. The board should pick one default outline, or a short allowed set, and say when the other may appear.
3. **How “hand-crafted” reads in v1.** Placeholder packs may not be original drawings. The board should say which pack traits are close enough for first-draft UI (outline warmth, pixel density, palette) and which traits must wait for v2 original art.
4. **Brand marks.** The brief does not specify a wordmark, app icon, or splash treatment.
5. **Dark mode.** The brief does not mention a dark theme. Default first-draft work to the warm light backgrounds named in the brief.

---

## 2. Color

### Locked

**Primary background:** warm cream, soft butter yellow, or subtle gingham / checkerboard patterns. Do not use stark `#FFFFFF` as the app canvas.

**Accents:** juicy strawberry red, mint green, sky blue, and tangerine orange.

**UI borders and containers:** softly rounded, thick-bordered cards.

**Freshness color language** (examples from the brief):

- Fresh: green heart or star
- Use soon: yellow exclamation mark
- Expiring today: red pulsing icon

Likes later use pixel hearts or stars. Those social colors should sit in the same accent family as the rest of the UI.

Seasonal pantry themes (v1) are subtle background shifts, with examples of cozy autumn plaid and crisp spring pastel, plus seasonal pixel icons.

### Open design notes

6. **Hex values and a token set.** The brief names colors by feel, not by hex. The board should lock cream, butter, plum / espresso, strawberry, mint, sky, tangerine, and the three freshness colors as tokens first-draft CSS can copy.
7. **Which background is the default.** Cream, butter yellow, and gingham / checkerboard are all allowed. Pick a default canvas and say where gingham may appear (full page, pantry interior, empty states).
8. **Accent roles.** The brief does not assign strawberry, mint, sky, and tangerine to specific jobs (primary action, success, info, warning). Freshness already uses green, yellow, and red. The board should map accents to buttons, links, badges, and alerts so first-draft components stay consistent.
9. **Yellow vs tangerine for “use soon.”** The brief’s freshness example uses a yellow exclamation. Tangerine is a named accent. Decide whether “use soon” is yellow, tangerine, or a distinct warning token.
10. **Gingham / checkerboard scale and contrast.** Pattern size, color pair, and whether body text may sit on the pattern are unset.
11. **Seasonal palettes.** Autumn plaid and spring pastel are examples. Full season sets, and how far they may drift from the core cream / accent tokens, wait for the board and for v1.
12. **Photo and TheMealDB image treatment.** Starter recipes may include source photos. The brief does not say whether those photos sit in pixel frames, get a warm overlay, or stay photographic beside pixel chrome.

---

## 3. Type

### Locked

**Retro-modern balance.** Pair chunky pixel fonts for headers, badges, and buttons with crisp, rounded sans-serif fonts for long recipe instructions and ingredient lists, so readability stays effortless.

MVP aesthetic baseline already includes chunky pixel headers and readable sans-serif recipe text.

### Open design notes

13. **Font families.** No pixel face or sans-serif face is named. The board should pick licensed webfonts that work in a Next.js app, including a fallback stack.
14. **Where pixel type stops.** Headers, badges, and buttons are named. Body copy, form labels, timestamps, quantities, comments, and error text are not assigned. Default first-draft long reading text to the rounded sans-serif.
15. **Type scale.** Sizes, line height, and letter-spacing for phone and desktop are unset.
16. **Pixel font at small sizes.** Pixel faces often fail below a certain size. The board should set a minimum pixel-type size and a sans-serif fallback for dense labels.
17. **All-caps and badge casing.** Unset.

---

## 4. Layout and navigation

### Locked

**Mobile-first web app, desktop-friendly.** Primary use is one-handed phone use in the kitchen or grocery store. The layout scales to desktop for meal planning.

**Same screens on desktop, in a wider layout.** Desktop is not a separate planning product.

**Modern mobile navigation:** bottom tab bar, swipeable cards, thumb-friendly buttons.

**Visual pantry:** groceries appear as colorful pixel-art icons inside a stylized fridge or pantry slot grid, like an RPG item bag.

**Cooking mode:** clean, mobile-friendly, card-based recipe guide with chunky buttons, built-in timers, and tactile checkmarks for each step.

**Social feed and profiles** (v1): friends’ completed meals, likes, comments, sticker reactions, clone, and a profile that shows avatar, cooking log, and personal recipes.

The app is a React / Next.js web app. Future native store packaging is a later path and does not change the first layout system.

### Open design notes

18. **Bottom-tab destinations.** The brief names a bottom tab bar and does not list tabs. MVP destinations (for example Pantry, Recipes, Cook / Log, Profile) and the later Social tab are unset. First-draft navigation should keep a short, thumb-reachable tab set and avoid inventing extra top-level destinations.
19. **Pantry chrome.** “Stylized fridge or pantry slot grid” is the metaphor. Door, shelves, item-bag slots, column count on phone vs desktop, and empty-slot art are unset.
20. **Card swipe behavior.** Swipeable cards are named. Which surfaces swipe (cook-now suggestions, cooking steps, feed posts) is unset.
21. **Safe areas and one-handed reach.** Thumb-friendly buttons are required. Exact hit-target size, tab-bar height, and kitchen-mode spacing are unset. Prefer large targets and primary actions in the lower half of the phone until the board locks sizes.
22. **Desktop width.** “Wider layout” is decided. Max content width, whether the tab bar stays at the bottom or becomes a side rail, and pantry column count on desktop are unset.
23. **Sign-in screens.** Real sign-in happens before pantry data is saved. The brief does not describe auth visual design. Keep those screens on the same cream canvas, type, and button rules.
24. **Kitchen setup layout.** Playful staple picking is required. Grid vs list, and how selected staples confirm, are unset.

---

## 5. Components

### Locked

**Chunky, pressable buttons** that look like physical game buttons and visibly depress when tapped.

**Softly rounded, thick-bordered cards** with playful drop shadows: hard-edged pixel shadows or chunky “button press” depth.

**Dialogue boxes and tooltips.** Tips, notifications, and expiration alerts appear in charming RPG-style speech bubbles next to the user’s chef avatar. Stage outline suggested default: MVP may ship readable alerts; the dialogue treatment is part of making v1 feel finished.

**Freshness meters and tags** using the green / yellow / red language above.

**Cooking-mode controls:** chunky buttons, timers, tactile checkmarks.

**Celebration** on completing a recipe or using up an expiring ingredient: tiny pixel confetti, a sparkling dish animation, or a “Quest Complete!” stamp. MVP gamification is avatar plus meal-complete celebration only. Quests themselves wait until v1; the stamp wording in the brief may still appear as celebration chrome.

**Complete-a-meal:** photo, or a cute pixel-art dish placeholder if the user forgot to snap a pic.

**Likes** (v1): pixel hearts or stars. **Sticker reactions** (v1): food-themed.

**Optional audio** (v1): toggleable, cozy 8-bit / 16-bit UI sounds, such as a soft *bloop* on tap and a happy chime on meal completion.

### First-draft component inventory

Draft these against the locked rules. Leave visual specifics that the board has not locked as temporary.

| Component | Role | Stage |
| --- | --- | --- |
| App canvas | Cream, butter, or gingham background | MVP |
| Bottom tab bar | Primary navigation | MVP |
| Thick-bordered card | Recipes, pantry groups, log entries, cooking steps | MVP |
| Pressable button | Primary and secondary actions; visible press | MVP |
| Pixel icon | Ingredients, utensils, badges, UI | MVP |
| Pantry slot | Icon + quantity + freshness | MVP |
| Freshness meter / tag | Fresh, use soon, expiring today | MVP |
| Sort / filter chips | Expiration, category, Most Used | MVP |
| Recipe card | Starter and personal recipes; cook-now | MVP |
| Cooking step card | Instruction, timer, checkmark | MVP |
| Timer | Built-in cooking-mode timer | MVP |
| Checkmark | Tactile step complete | MVP |
| Avatar frame | Chef on profile and log | MVP |
| Celebration overlay | Confetti, sparkle, or stamp | MVP |
| Dish placeholder | Pixel dish when no photo | MVP |
| Speech bubble | Tips, alerts, expiration copy next to avatar | v1 suggested |
| Like / star control | Pixel heart or star | v1 |
| Sticker tray | Food-themed reactions | v1 |
| Grocery list row | Checkable item that can move to pantry | v1 |
| Quest card | Low-pressure challenge | v1 |
| Sound toggle | Mute / unmute UI audio | v1 |

### Open design notes

25. **Corner radius vs pixel corners.** “Softly rounded” and pixel art can fight. The board should show card, button, and slot corners at the chosen pixel scale.
26. **Shadow style.** Hard-edged pixel shadow and chunky button-press depth are both allowed. Pick a default for cards and a default for buttons.
27. **Press depth.** How far a button travels, and whether cards also press, is unset.
28. **Freshness meter shape.** Heart, star, exclamation, pulse, and a health-bar style meter are all compatible with the brief. Pick one pantry treatment and keep color plus icon, not color alone.
29. **Speech-bubble anatomy.** Tail direction, max width, avatar placement, and whether bubbles replace toasts are unset.
30. **Celebration pick.** Confetti, sparkling dish, and Quest Complete stamp are alternatives in the brief. MVP needs at least one. The board can pick a default and optional extras.
31. **Timer chrome.** Cooking Mama timers are a lookbook cue. Digital vs kitchen-timer pixel art is unset.
32. **Checkmark art.** “Tactile checkmarks” are required. Pixel tick, stamp, or fill-in box is unset.
33. **Empty, loading, and error states.** The brief does not describe them. Keep them on-canvas, readable, and in the same card / type system.
34. **Custom-item fallback.** Catalog items have icons. Custom items need a limited fallback treatment (generic pixel crate, first-letter tile, or similar). Unset.
35. **TheMealDB credit.** Attribution is required. Placement and type style are unset. Use readable sans-serif unless the board says otherwise.

---

## 6. Motion

### Locked

Buttons visibly depress when tapped.

Expiring-today items may use a red **pulsing** icon.

Avatars react: cheer when a meal is finished (MVP); sweat or similar when an item is about to expire (v1 suggested default).

Celebration motion: tiny pixel confetti, a sparkling dish animation, or a Quest Complete stamp.

Seasonal themes (v1) are **subtle** background shifts.

Audio is optional and separate from motion.

### Open design notes

36. **Motion timing.** Press duration, pulse speed, confetti length, and avatar reaction length are unset. Keep motion short and readable in a kitchen.
37. **Pulse vs static expire state.** Pulse is in the brief. A reduced-motion path that still shows freshness without pulse alone is a v3 suggested default, and the brief does not mention reduced motion. First-draft expire UI should already pair pulse with a static icon, color, and text label so motion is never the only signal.
38. **Swipe animation.** Unset.
39. **Page transitions.** Unset. Prefer simple cuts or short fades over DS-style screen flips unless the board asks for them.
40. **Avatar idle motion.** The brief names cheer and sweat. Idle bob, blink, or kitchen fidgets are unset.

---

## 7. Avatar and icon rules

### Locked

**Avatar**

- Cute, customizable pixel-art chef.
- MVP customization is physical appearance: presentation, skin color, hair color, eye color, hairstyle, and expression. Color labels use food names only.
- MVP clothing is locked to a white apron and a white chef’s hat.
- A handheld spatula is an idea for a future avatar creation pass.
- The profile preview includes a pixel name tag for the chef name, capped at 12 characters. The name can be red, green, blue, purple, or orange, and the lettering can be Bold or Fancy.
- Represents the user on profile, cooking logs, and (from v1) friends’ feeds.
- v1: quest and streak currency can buy shop cosmetics such as aprons, hats, and kitchen backgrounds. See `docs/cosmetic-shop.md`.
- v2: broader customization than the MVP starter set.
- Cheer on meal complete in MVP.
- Expire reaction in v1 (suggested default).

**Icons**

- Pixel art for every ingredient, utensil, badge, and UI icon.
- Warm dark outlines: deep plum or espresso, not pure black.
- Pantry icons sit in the fridge / pantry slot grid.
- Curated ingredient catalog with icons, plus a limited custom-item fallback.
- Dish placeholders are cute pixel-art dishes when a meal photo is missing.
- Seasonal pixel icons arrive with v1 themes.

**Placeholder vs original**

- Licensed placeholder packs are allowed while building and through v1.
- Original art lands in v2 for ingredients, utensils, badges, icons, avatars, dish placeholders, and UI chrome.
- Decisions also say original art before any real launch. v2 is the stage that replaces the packs; v3 beta is the first tester-facing build that should already show original art.

### Open design notes

41. **Avatar construction.** Layered paper-doll parts vs a small set of precomposed sprites is unset. Either can satisfy the brief. The board should pick one so first-draft avatar UI matches the asset pipeline.
42. **Starter option counts.** How many skin colors, hair colors, hairstyles, and expressions ship in MVP is unset. Keep the set small and finite. Clothing stays the locked white apron and white chef’s hat.
43. **Avatar pixel size.** Portrait size on profile, log, speech bubble, and feed is unset.
44. **Expression set.** Cheer and sweat are named. Default, focused, and other expressions are unset.
45. **Icon canvas.** Ingredient, utensil, badge, and UI-icon sizes, padding, and whether UI icons share the ingredient grid are unset.
46. **Category icons.** Produce, dairy, protein, and pantry staples need a visual key for sort / filter. Unset.
47. **Utensil icons.** Cooking mode may need them. The brief requires utensil pixel art and does not list which utensils.
48. **Badge set.** Freshness, cook-now, expire-rescue, and later quest badges need a shared badge frame. Unset.
49. **Like: heart or star.** Both are allowed. Pick one default for v1 social, or allow both as user choice.
50. **Sticker art direction.** Food-themed is locked. Count, size, and whether stickers are pixel or mixed media are unset.

---

## 8. Placeholder-art rules

### Locked

- Licensed placeholder packs are allowed while building.
- Placeholder art is allowed through **v1**.
- **Original art lands in v2** and replaces the packs for ingredients, utensils, badges, icons, avatars, dish placeholders, and UI chrome.
- The brief points at itch.io cozy / kawaii pixel food packs as possible placeholders while building.
- Cooking Mama rips on lookbook sites are **reference**, not assets to ship. Do not put ripped DS sprites in the product.
- Skip recipe records whose publisher rights are unclear. TheMealDB credit stays required. API photos, if used, are optional placeholders; original dish art can replace them later.
- Custom catalog fallback exists for items with no icon match yet.

### Rules for first-draft use

- Use placeholders only from packs whose license allows the intended use. Keep license notes with the asset source.
- Match placeholders to the locked look as closely as the pack allows: pixel art, warm outlines, food / kitchen subject, cream-friendly colors.
- Keep placeholder pixel scale consistent within a screen, even before the board locks the final scale.
- Do not mix photographic ingredient icons with pixel pantry slots on the same grid.
- Dish placeholders should read as food, not as a broken image.
- When original art lands in v2, swap packs without changing layout slots, icon boxes, or avatar frames if the board has locked those sizes.
- Label placeholder-era screens as draft in design reviews so pack art is not mistaken for the shipped look.

### Open design notes

51. **Which packs.** No pack is chosen. Aiden’s board can pin candidate packs and reject ones that clash with plum / espresso outlines or the cream canvas.
52. **License bar.** “Licensed” is decided. Commercial use, modification, and attribution requirements for each pack are unset until packs are picked.
53. **TheMealDB photos in MVP.** Whether starter recipes show API photos, pixel dish art, or both is unset.
54. **Placeholder avatar.** Whether MVP ships a pack avatar, a simple original doodle, or a temporary composed sprite is unset.
55. **Asset format.** PNG sprites, SVG traces, or CSS pixel shadows for chrome are unset. Pixel art should stay crisp; avoid blurry upscaling.

---

## 9. Accessibility

The brief requires modern usability and effortless reading of recipe instructions and ingredient lists. It does not mention WCAG, reduced motion, contrast ratios, screen readers, or captions. Feature stages place a reduced-motion path and readable contrast on pixel chrome in **v3 beta** as a suggested default. First-draft UI should still avoid traps that would be expensive to unwind.

### Locked from product intent

- Long recipe instructions and ingredient lists use crisp, rounded sans-serif type.
- Layout is mobile-first and thumb-friendly, and the same screens work on desktop.
- Freshness uses color **and** tags or meters (heart / star, exclamation, pulsing icon), not color alone.
- Audio is optional and toggleable.

### First-draft practices (not brief locks)

These follow from “effortless” phone use. They stay adjustable when the board and v3 accessibility pass land.

- Keep body text on cream or butter fields, not on busy gingham, unless contrast is checked.
- Pair every freshness color with an icon and a text label.
- Give icon-only controls an accessible name.
- Keep tap targets large enough for one-handed kitchen use.
- Do not rely on pulse, cheer animation, or confetti as the only way to know a state changed.
- Provide a mute control as soon as UI sounds exist (v1).
- Honor `prefers-reduced-motion` in first-draft CSS if it is cheap: freeze pulse and confetti, keep the static expire icon and the celebration stamp or result state.

### Open design notes

56. **Contrast standard.** No ratio or WCAG level is named. Pixel outlines, cream backgrounds, and accent buttons need a contrast pass on the board.
57. **Pixel font and assistive tech.** Whether headers stay pixel-rendered text, outlined images, or a hybrid is unset. Recipe body should remain real text.
58. **Reduced motion.** Required as a v3 suggested default. How early to build the path is unset.
59. **Focus order and keyboard use.** Desktop meal planning implies keyboard and pointer. Focus rings on pixel buttons are unset.
60. **Screen-reader names for pantry slots.** Icon + quantity + freshness need a spoken pattern. Unset.
61. **Audio and captions.** UI sounds are optional. Whether any sound carries meaning that also needs a visual is unset. First-draft sounds should be decorative.

---

## 10. What waits for Aiden’s Figma board

This guide is enough to start first-draft components with temporary tokens. The board should settle the open notes that change drawing and layout. Highest leverage for Aiden:

**Lock before a large art pass**

- Pixel scale and outline color (notes 1–2)
- Color tokens, default background, and accent roles (notes 6–9)
- Font families and the pixel-type size floor (notes 13, 16)
- Avatar construction and starter option counts (notes 41–42)
- Placeholder pack shortlist and license bar (notes 51–52)

**Lock before first-draft component polish**

- Tab destinations and desktop navigation chrome (notes 18, 22)
- Pantry grid metaphor and column counts (note 19)
- Card radius, shadow, and button press (notes 25–27)
- Freshness meter treatment (note 28)
- Celebration default (note 30)
- Type scale and where pixel type is allowed (notes 14–15)

**Can wait until the matching stage**

- Speech-bubble anatomy (v1, note 29)
- Seasonal palettes (v1, note 11)
- Like heart vs star and sticker direction (v1, notes 49–50)
- Original-art swap checklist (v2)
- Contrast standard, reduced motion, and screen-reader patterns (v3 suggested, notes 56–60)

**Do not wait on the board to start**

- Cream / butter canvas instead of stark white
- Thick-bordered cards and pressable buttons
- Pixel icons with warm dark outlines
- Sans-serif recipe body
- Bottom tabs, cards, and thumb-friendly actions
- Freshness states with icon + label
- Placeholder packs in licensed, consistent pixel style
- No dual-screen DS chrome

---

## 11. Voice and copy (look-adjacent)

The brief’s sample lines set tone. They are examples, not a full copy deck.

- Expiration nudge: *“Your spinach is getting sleepy! Time to make a quick omelet?”*
- Celebration: “Quest Complete!”
- Graveyard recap (v1): gentle, funny, zero-guilt
- Quests (v1): low-pressure

### Open design notes

62. **UI voice guide.** How far copy stays in character vs plain kitchen language is unset. Keep alerts friendly and short. Recipe instructions stay clear sans-serif prose.
63. **Notification quiet hours.** Unset. Out of scope for visual drafting except that alerts should not feel naggy.

---

## 12. Out of scope for this guide

- App scaffolding, routes, APIs, and data models
- Figma file creation (Aiden’s board comes later)
- Choosing or purchasing asset packs
- Native app-store chrome
- LLM chef UI (v3 experimental, if present)
- Offline layouts

When the board lands, update this guide: turn settled open notes into locked rules, and leave anything still undecided marked open.
