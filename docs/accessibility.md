# Reduced motion and readable contrast

GitHub issue #53. Checked on 2026-12-28 against commit `673e3f4` and the fixes that
came with this page. This records what was looked at. It is not a WCAG
conformance claim.

## How it was checked

- Headless Chromium through Playwright, with `reducedMotion: "reduce"` and
  `"no-preference"`.
- Widths of 320 or 390 px and 1280 px. The celebration was also checked at
  640×320 and 568×320 (phone held sideways).
- A dev server with `RECIPE_TEST_FIXTURES=1` for pantry and recipes, and
  production builds for navigation timing.
- Contrast was measured from computed text colors against pixels of the rendered
  background (gingham, gradients, fills, overlays), taking the worst background
  pixel color that covers at least 6% of the text box. Focus rings were checked
  by Tabbing and comparing screenshots with and without focus.
- Benchmark: WCAG 2.2 AA. 4.5:1 for text, 3:1 for large text and focus
  indicators.

The celebration, the "Meal saved" result and step timers need a signed-in cook,
which the fixtures do not provide. They were rendered by a temporary harness page
(the real components with a fake save action). The harness is not committed.

## Reduced motion

With the system setting on:

| Surface | Behavior |
| --- | --- |
| Route changes | No transition and no added wait. |
| Loading | The kitchen loader appears as a still picture with its text label. |
| Tab pending dot | Still. |
| Celebration | No falling confetti, hop, twinkle or stamp. The stamp, chef, dish and button stay on screen until dismissed. |
| Buttons | CSS module and kitchen buttons do not shift when pressed. Utility-class buttons still move 3 px instantly; there is no animated movement. |
| Recipe chevron | Flips without a transition. |
| Expiring food | Pantry tiles pair each border color with a corner tag: "Expired", "Today" or the days left. Food with over a week left, or no date, has no tag; its details and the counted filter chips say which. The tile's accessible name includes the time left. Recipe cards show the same exclamation icon plus "Use today" or "Use by (date)". Nothing pulses. |

No running animations were found under reduced motion on: home, pantry and its
add, error and remove dialogs, recipes (closed, open, cook now), cooking (empty,
timer, ready to complete, celebration, saved), and the signed-out or
unconfigured views of login, kitchen setup, grocery, friends, profile, quests,
shop and help.

### Navigation timing

Production builds on one local machine, click or key press to settled page.

| | Before, motion | After, motion | Before, reduced | After, reduced |
| --- | --- | --- | --- | --- |
| Tab navigation | 1.1–1.35 s | 1.33–1.42 s | 0.04–0.33 s | 0.06–0.32 s |
| Back and forward | about 9 s | under 0.2 s | about 0.1 s | about 0.1 s |
| "Skip to content" | page hidden for about 9 s | no effect on the page | no effect | no effect |

The two 9 s cases were not reduced-motion bugs. They hit everyone who had the
setting off: the transition covered the page and waited for a route change that
had already happened, until its 8 s fallback. Back and forward now have no
transition. Tab and link clicks keep it.

## Keyboard and focus

Fixed:

- After following a link that removed the focused control, focus fell to the
  page body and the next Tab skipped the new page. It now goes to the main
  region.
- The celebration let Tab reach the page behind it, ignored Escape, and dropped
  focus when closed. It is now a modal `<dialog>`; Escape and "See your meal"
  both land on the saved meal.
- On short screens the top of the celebration was clipped with no way to scroll.
- An invisible file input was a Tab stop after saving a meal.
- Closing the pantry editor went to "Add item" instead of the item opened.
- "Reset" on a step timer disabled itself and lost focus; focus moves to "Start".
- The focus ring on "Add item" was mostly hidden under its pixel frame.
- The step heading now shows a ring when keyboard navigation moves focus to it.

Checked with no further problem found: Tab order and ring visibility on home,
pantry, the add-item dialog, an open recipe, cooking steps and timer, saved meal,
login and help.

## Contrast

No enabled text on the screens listed above measured below the benchmark.

| Use | Colors (text on background) | Ratio |
| --- | --- | --- |
| Celebration stamp (large) | `#ba3141` on `#ffe098` | 4.54 |
| "Quest" wordmark, primary button | `#ba3141` and `#fffdf2` | 5.71 |
| Muted text on butter cards | `#704c50` on `#ffe9a0` | 6.14 |
| Muted text on gingham cream, all four seasons | `#704c50` on `#fbeacf` to `#fdf1d9` | 6.26–6.61 |
| "Expires today", "Expired" | `#912d32` on `#ffded6` | 6.35 |
| "Use today" | `#a62b3c` on `#fffdf2` | 6.79 |
| "Fresh" | `#20553a` on `#c8f5d9` | 7.23 |
| Secondary labels on card | `#704c50` on `#fffdf2` | 7.25 |
| Body text on fills (mint, sky, tangerine, butter, gingham) | `#412334` | 8.5 or higher |

Focus rings (`#2056b5`, `#275e92`, `#18598c`, `#244e92`) are all above 4.5:1
against cream, card and butter.

The recipe "All" and "Cook now" filters differed only by fill color (1.38:1
against each other). The chosen one is now also underlined.

`src/app/accessibility.test.mjs` guards the main text and ring colors, the
freshness badges, and that each CSS animation has a reduced-motion override. It
reads stylesheets only and does not check layout, Tailwind color classes or
behavior.

## Known gaps

- Disabled buttons are faded to 50% (the cooking "Back" button measures 2.98:1).
  WCAG exempts inactive controls.
- The cooking and quest progress bar fill (`#4fb781`) is 2.44:1 against the
  card. The count is also given in text.
- Food sticker buttons in the friends feed show the chosen sticker by fill color
  only (about 1.2:1). Not measured in a browser; needs a second cue in
  `src/components/friends/meal-cheers.tsx`.
- At 320 px the second column of home shortcuts sits partly off screen in its
  sideways row, so a focused card there is only partly visible.
- "Clear search", "Browse all" and "Show all items" remove themselves when used.
  From reading the code, focus then falls to the page body. Not tested or fixed.
- Home and cooking have no page title of their own, which may weaken route
  announcements.

## Not checked

- Screen readers, including what gets announced on route changes, loading or the
  celebration.
- Real phones, Safari, Firefox, Windows high contrast or forced colors.
- Signed-in views: friends feed and profiles, chef editor, meal history,
  graveyard, settings dialog, shop, quests, a filled grocery list.
- Recipe detail, the recipe editor and shared grocery pages.
- 200% zoom, text spacing overrides and touch target sizes.
- Contrast of icons and sprite art, hover states, and pixel-font legibility at
  small sizes.

## Current-base regression check

Rechecked the merged Recipe browser in Chromium. Pressing Enter on Ready now toggles its pressed state and visible underline. In both motion modes, Skip to content focuses the main region. Navigating to Pantry and then using Back returns to Home. Skip leaves the current history entry in place. Physical devices and assistive technology remain on the beta QA checklist.
