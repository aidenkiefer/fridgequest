# FridgeQuest project context

Durable product context drawn from the pre-planning and aesthetic brief. Implementation choices that are still open live in `docs/floorplan-open-decisions.md`.

## Mission

Make cooking at home feel as rewarding, tactile, and socially connected as playing a cozy handheld game. The product aims to reduce food waste, cut down on DoorDash and takeout habits, and help people organize their kitchens with little friction.

GitHub description:

> Turn your kitchen into a cozy quest! FridgeQuest is a mobile-first, gamified grocery manager and social cooking app inspired by late-2000s handheld pixel art. Track expiring ingredients, discover & share recipes, and hype up friends' homemade meals—less takeout, more fun.

## Audience

The brief names **Gen Z** as the people FridgeQuest should help organize kitchens for. Use is expected in two everyday settings: one-handed phone use in the kitchen or grocery store, and desktop screens for meal planning.

## Platform

- **Mobile-first web app**, desktop-friendly.
- Primary interaction is one-handed phone use; the layout should scale to desktop for meal planning.
- Future-ready for native mobile app store integration. Native apps are a later path, not the starting platform.
- **Retro vibe, modern usability.** FridgeQuest is not a literal dual-screen Nintendo DS layout. It borrows the spirit, warmth, color, and pixel-art charm of late-2000s handheld games and pairs that with modern mobile navigation: bottom tab bar, swipeable cards, and thumb-friendly buttons.

## Aesthetic constraints

Modern apps are described as flat, sterile, white-and-gray, and corporate. FridgeQuest should feel alive, tactile, warm, and nostalgic—like booting up a beloved handheld game in 2008—while remaining effortless on a modern smartphone. The named look is **“Late 2000s Handheld Joy.”**

### Visual identity

- **Pixel art everywhere.** Every ingredient, utensil, badge, and UI icon uses crisp, hand-crafted pixel art with warm, dark outlines (deep plum or espresso, not harsh pure black).
- **Chibi / Kibi avatars.** Expressive, big-headed, small-bodied character sprites that react to user actions (cheering when a meal is finished, sweating when an item is about to expire).
- **Retro-modern type.** Chunky pixel fonts for headers, badges, and buttons; crisp, rounded sans-serif fonts for long recipe instructions and ingredient lists.

### Color and containers

- **Background:** warm cream, soft butter yellow, or subtle gingham / checkerboard patterns rather than stark `#FFFFFF`.
- **Accents:** juicy strawberry red, mint green, sky blue, and tangerine orange.
- **Borders and containers:** softly rounded, thick-bordered cards with playful drop shadows (hard-edged pixel shadows or chunky “button press” depth).

### Tactile UI and micro-interactions

- **Chunky, pressable buttons** that look like physical game buttons and visibly depress when tapped.
- **Dialogue boxes and tooltips.** Tips, notifications, and expiration alerts appear in RPG-style speech bubbles next to the user’s chef avatar.
- **Celebration states.** Completing a recipe or using up an expiring ingredient triggers tiny pixel confetti, a sparkling dish animation, or a “Quest Complete!” stamp.
- **Subtle audio (optional).** Toggleable, cozy 8-bit / 16-bit UI sound effects (soft *bloop* on tap, happy chime on meal completion).

### Inspiration named in the brief

Visual reference only; these are lookbook sources, not product features:

- Cooking Mama (Nintendo DS) dish icons, menus, timers, and kitchen workspaces.
- Indie cozy / kawaii pixel food and kitchen UI packs (including as possible placeholder art while building).
- Retro dialogue boxes, heart / health meters (adaptable into freshness meters), and chunky 8-bit buttons.

## Feature pillars

### Onboarding and avatar creation

- **Chibi / Kibi chef avatar.** Users start by designing a cute, customizable pixel-art chef (hairstyles, aprons, hats, expressions). The avatar represents them on their profile, cooking logs, and friends’ feeds.
- **Kitchen setup.** A quick, playful setup where users select staple items they usually have (examples given: salt, oil, rice, eggs) so the digital pantry is populated immediately.

### Digital pantry (inventory manager)

- **Visual grid inventory.** Groceries appear as colorful pixel-art icons inside a stylized fridge or pantry slot grid, like an RPG item bag.
- **Expiration priority and alerts.** Items are color-coded or tagged with freshness meters (examples: green heart / star for fresh, yellow exclamation for “use soon,” red pulsing icon for expiring today).
- **Smart sorting and filtering.** Sort by expiration date, food category (produce, dairy, protein, pantry staples), or “Most Used.”
- **Optional push notifications.** Friendly, character-driven nudges (example: *“Your spinach is getting sleepy! Time to make a quick omelet?”*).

### Recipe manager and meal discovery

- **Global starter library.** Sourced and curated with 50–100 approachable, everyday recipes so new users get value on day one.
- **Personal / custom recipes.** Users can manually add family recipes, TikTok finds, or improvised meals to their personal library and share them with friends.
- **Inventory-first suggestions.** Highlight recipes the user can make right now with what they already have, prioritizing meals that rescue expiring ingredients.
- **Step-by-step cooking mode.** A clean, mobile-friendly card-based recipe guide with chunky buttons, built-in timers, and tactile checkmarks for each step.
- **Future vision: custom LLM chef.** An in-app assistant that uses the ingredient and dish attributes below to invent custom recipes or clever substitutions from odd leftovers. This is future vision, not a starting requirement.

### Ingredient and dish attributes (pre-LLM groundwork)

Every ingredient and dish can conceptually carry simplified, relative attributes so later smart recommendations and LLM integration can work well:

- **Cost tier:** relative budget scale (example: `$` pantry staple vs. `$$$` splurge).
- **Time and effort:** quick (under 15 mins), standard (30–45 mins), or weekend project.
- **Flavor profile:** relative balances of sweet, savory, salty, sour, spicy, and umami.
- **Synergies and pairings:** natural companions (example: tomato + basil + garlic) and easy substitutes (example: Greek yogurt for sour cream).
- **Dietary and texture tags:** crispy, cozy / soupy, high-protein, vegetarian, one-pot, and similar.

### Social feed and user profiles

- **Show off creations.** Marking a meal as “Complete” prompts a quick photo, or a cute pixel-art dish placeholder if the user forgot to snap a pic, then posts to friends’ feeds.
- **Engagement.** Likes (styled as pixel hearts / stars), comments, and food-themed sticker reactions.
- **One-tap recipe cloning.** Save a friend’s meal to the user’s own recipe library and immediately see which ingredients they already own vs. what they need to buy.
- **Rich user profiles.** A friend’s profile showcases their customizable chef avatar, recent cooking activity / log, and personal recipe library.

## Extra ideas from the brief

These are listed as playful, high-value additions that fit the theme. They are ideas to consider, not confirmed pillars:

- **Daily / weekly quests.** Low-pressure challenges such as *“Rescue 2 expiring items this week”* or *“Cook a meal under 20 minutes”* that reward cosmetic items (new aprons, chef hats, kitchen backgrounds) for the chibi avatar.
- **Streak and “Takeout Saved” tracker.** A lighthearted personal counter of home-cooked meals in a row and an estimated dollar amount saved compared with ordering delivery.
- **One-tap grocery list generator.** When browsing a recipe the user is missing ingredients for, tap once to add the missing items to a shareable / checkable shopping list that automatically moves items into the Digital Pantry when checked off.
- **Cook-alongs / “Potluck” tagging.** If dinner is made with a roommate or friend, tag them so the post appears on both profiles and counts toward both streaks.
- **Seasonal pantry themes.** Subtle UI background shifts (cozy autumn plaid, crisp spring pastel) and seasonal pixel icons.
- **Ingredient “Graveyard” (zero-guilt insights).** A gentle, funny end-of-month recap of MVP ingredients (used the most) and the ones that did not make it, to help buy smarter next time.
