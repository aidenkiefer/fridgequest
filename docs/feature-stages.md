# FridgeQuest feature stages

This is the release-scope outline. Use the [product roadmap](roadmap.md) for current delivery and the development layers that run across these stages. Product direction comes from the [brief](project-context.md) and [confirmed decisions](decisions.md).

## Stack

**Decided:** React and Next.js, with TypeScript, as a mobile-first web app.

A later Angular and Spring Boot idea was rescinded. Stages below describe product features and what “done” means. They do not design screens, APIs, or data models.

## Before app scaffolding

The original pre-implementation sequence was:

1. Decisions and features from this outline and the [design guide](design-guide.md).
2. Aesthetic and design guide, plus a Figma inspiration board Aiden will make.
3. GitHub Project created and populated with a rough draft roadmap.
4. First-draft UI components, icons, and art.

Licensed placeholder packs are allowed while building. Original art is required before any real launch.

## How stages work

- **MVP** is the earlier “first usable version”: the solo cooking loop.
- **v1** is a more comprehensive release.
- **v2** is a complete early draft.
- **v3** is ready for beta testing and user feedback.

Work can move across the [development layers](roadmap.md#release-stages-and-development-layers) as dependencies or player feedback change. The stage lists below preserve the original release scope.

Held-later items from the decisions file are not in MVP. They still appear in a later stage so nothing from the brief is dropped.

---

## Stage 1 — MVP (solo cooking loop)

One signed-in person can set up a kitchen, see what they have, cook something they can actually make, and log the meal. The app should already feel like a cozy handheld game on a phone, and the same screens should work on a wider desktop layout.

### Features

**Accounts, data, and platform**

- Real sign-in before pantry data is saved.
- Hosted database plus photo storage.
- Online-only use.
- Mobile-first screens, with the same screens on desktop in a wider layout.
- Modern mobile navigation: bottom tabs, swipeable cards, thumb-friendly buttons.

**Onboarding and avatar**

- Customizable chibi / Kibi chef avatar with a presentation slider, food-named skin, hair, and eye colors, and a small finite set of hairstyles and expressions for each presentation. Clothing stays locked to a white apron and a white chef’s hat. The chef name is capped at 12 characters and shown on a name tag, with a name color and a Bold or Fancy personality. A handheld spatula is an idea for a future avatar creation pass.
- Avatar appears on the user’s own profile and cooking log.
- Avatar cheers when a meal is finished.
- Playful kitchen setup that seeds the pantry with usual staples (salt, oil, rice, eggs, and similar).

**Pantry**

- Add, edit, and remove items.
- Visual fridge / pantry slot grid of pixel-art grocery icons.
- Quantities on pantry items.
- Expiration dates, with freshness states: fresh, use soon, and expiring today.
- Sort and filter by expiration, food category (produce, dairy, protein, pantry staples), and Most Used.
- Curated ingredient catalog with icons, plus a limited custom-item fallback.

**Recipes and cooking**

- Starter library of 50–100 everyday recipes from TheMealDB: import through the official API, parse free-text measures, map ingredients onto the catalog, store the curated records, and credit TheMealDB. Skip records whose publisher rights are unclear.
- Personal recipes the user can create and edit (family recipes, TikTok finds, improvised meals), kept in a personal library.
- Cook-now suggestions only when the pantry has enough, with priority on meals that rescue expiring ingredients.
- Card-based cooking mode with chunky buttons, built-in timers, and step checkmarks.

**Complete a meal**

- Mark a meal Complete, then attach a photo or a pixel-art dish placeholder.
- Store that meal on the user’s personal cooking log.
- Meal-complete celebration: pixel confetti, a sparkling dish, or a Quest Complete stamp.
- Avatar plus celebration only. No quests.

**Notifications**

- Ask for push permission in the first version.
- Character-driven expiration nudges, plus cooking-mode timers.

**Aesthetic baseline**

- Cream or butter backgrounds, thick-bordered cards, pressable buttons, pixel icons for the starter ingredient set, chunky pixel headers, and readable sans-serif recipe text.
- Licensed placeholder art is acceptable in this stage.

### Done when

A new user can sign in, design a starter chef, seed staples, manage a visual pantry with quantities and expiration, find a recipe they have enough ingredients for, cook it with timers and checkmarks, and save a photo or pixel dish to their own log. Push permission is requested. The loop works on a phone and on a wider desktop layout, online. Placeholder art is fine. Friends, quests, grocery lists, streaks, the cosmetic shop, the LLM chef, and native stores are absent.

---

## Stage 2 — v1 (more comprehensive release)

The solo loop stays the core. v1 adds the brief’s social “hype” loop, grocery lists, and the game extras Aiden moved up from the earlier v2 default.

### Features

**Social**

- Mutual friends. Posts are friends-only. There is no public global feed.
- Completing a meal can post the photo or pixel dish to friends’ feeds.
- Likes, styled as pixel hearts or stars.
- Comments.
- Food-themed sticker reactions.
- One-tap clone of a friend’s recipe into the user’s library, showing which ingredients they already own and which they still need.
- Visit a friend’s profile: chef avatar, recent cooking log, and personal recipe library.
- Personal recipes can be shared with friends.
- Cook-along / Potluck tagging, so a meal made with a roommate or friend appears on both profiles and counts toward both streaks.

**Kitchen tools**

- One-tap grocery list: from a recipe the user cannot fully make, add missing items to a checkable list, and move checked items into the pantry.
- Shareable grocery lists. Sharing can stay simple, such as a link or copy, before any native share sheet.

**Gamification extras**

- Daily / weekly quests, such as rescuing expiring items or cooking a meal under 20 minutes.
- Cosmetic currency earned from quests and from daily / weekly cooking streaks.
- Weekly-rotating shop that spends that currency on avatar cosmetics: extra aprons, chef hats, and kitchen backgrounds beyond the locked white starter clothes. Details live in `docs/cosmetic-shop.md`.
- Streak counter for home-cooked meals in a row.
- Lighthearted “Takeout Saved” estimate versus ordering delivery.

**Pantry extras and insights**

- Seasonal pantry themes: subtle background shifts and seasonal pixel icons.
- End-of-month Ingredient Graveyard recap of most-used ingredients and items that did not get used.
- Optional toggleable 8-bit / 16-bit UI sounds, mute by default or easy to mute.

**Avatar and feel**

- Avatar sweats or otherwise reacts when an item is about to expire. **Suggested default:** MVP already has the cheer; the expire reaction can wait until v1.
- RPG-style speech bubbles next to the chef for tips, notifications, and expiration alerts. **Suggested default:** MVP can ship readable alerts; the dialogue treatment is part of making v1 feel finished.

### Done when

A user can keep the MVP cooking loop, add friends, see friends’ completed meals, like / comment / react, clone a recipe, compare it to their pantry, and build a grocery list that fills the pantry when checked off. They can also take quests, earn cosmetic currency from quests and streaks, spend it in the weekly shop, see streaks and takeout-saved, tag a cook-along, notice a seasonal theme, read a Graveyard recap, and mute optional sounds. Visiting a friend shows avatar, log, and recipes. Social stays friends-only.

---

## Stage 3 — v2 (complete early draft)

v2 is the complete early draft. Social, grocery lists, and the game extras already landed in v1, so this stage is the remaining product depth before beta.

### Features

**Pre-LLM groundwork**

- Relative cost tier, time and effort, flavor profile, synergies and substitutes, and dietary / texture tags on ingredients and dishes.
- A light way to see those tags while browsing. Full attribute authoring for every custom item can stay limited. **Suggested default:** the brief names these as groundwork for later recommendations, so they land before any LLM chef.

**Avatar**

- Broader avatar customization than the MVP starter set, beyond the quest cosmetics from v1.

**Art**

- Replace licensed placeholder packs with original art for ingredients, utensils, badges, icons, avatars, dish placeholders, and UI chrome.
- Pixel art with warm dark outlines, cream / butter / gingham backgrounds, accent colors, chunky pressable controls, and readable recipe type, matching the aesthetic guide and Aiden’s Figma board.

### Done when

The v1 product still works, and a user can also see basic cost / time / flavor / pairing / diet tags, use a broader avatar set, and see original art in place of the placeholder packs. The LLM chef is still absent. Native stores are still absent.

---

## Stage 4 — v3 (ready for beta testing and user feedback)

v3 is the build handed to beta testers. The cooking loop, social loop, extras, attribute groundwork, and original art should already be in place. This stage is about trust and safety, remaining product rules, and a feedback path. It is a beta, not a native-store launch.

### Features

**Trust, rights, and safety**

- Keep TheMealDB attribution. The owner approved the existing library for the noncommercial closed beta. Confirm the provider and publisher position separately before public launch. [Recipe rights record](themealdb-rights.md)
- Reporting, blocking, and basic content rules for photos, comments, and profiles now that other people can see them. **Suggested default:** friends-only still needs a way to handle a bad photo or comment once real testers invite friends.
- Photo visibility stays limited to the author until a meal is posted, and then to friends. **Suggested default:** matches friends-only posts; exact size and retention limits can be set during beta.

**Product rules to lock with testers**

- Expiration “today” uses the user’s local date. **Suggested default:** kitchen use is local-day based; testers will show if timezone travel matters.
- Ingredient aliases such as scallion and green onion resolve to one catalog item. **Suggested default:** cook-now and clone both fail if names do not match.
- Cooking-mode timers keep running if the user leaves the recipe card, and testers can say whether a locked phone must still alert. **Suggested default:** a timer that dies when the screen changes is not usable in a real kitchen.
- Starter recipes behave as templates the user can save into a personal library. **Suggested default:** cloning and personal edits need a clear original vs. copy rule before beta feedback.
- Reduced-motion path that still shows freshness without relying on pulse alone, plus readable contrast on pixel chrome. **Suggested default:** pulsing expire icons and pixel fonts are part of the look, and beta includes everyday phone users.

**LLM chef (experimental)**

- Optional in-app chef that uses pantry leftovers and the v2 attributes to suggest a recipe or a substitution. Clearly labeled experimental. **Suggested default:** the brief calls this future vision; beta is the first honest place to learn whether testers want it, after attributes exist.

**Install and feedback**

- Testers can add the web app to a phone home screen. A full installable offline PWA is not required. **Suggested default:** MVP and later stages stay online-only; home-screen install is enough to test phone use.
- A simple way for beta users to send feedback (in-app note or a linked form). **Suggested default:** v3 is defined as ready for user feedback, so collecting it is part of done.

**Still held past v3**

- Native app-store packaging. The brief and the decisions file keep native stores on a later path. Beta runs as the mobile-first web app.
- Offline pantry and recipe use. The first versions stay online-only; offline can be reconsidered after beta signal from grocery-store use.

### Done when

A beta tester can use the full v2 product with original art, invite friends, cook, post, clone, and send feedback. Rights and attribution are in place for a closed beta. Moderation basics exist for friends-visible content. Placeholder packs are gone. Native store builds are not required. The LLM chef, if present, is optional and labeled experimental.

---

## Feature index

Every brief feature, and the stage that owns it.

| Feature | Stage |
| --- | --- |
| Real sign-in before pantry save | MVP |
| Hosted database and photo storage | MVP |
| Online-only use | MVP (offline held past v3) |
| Mobile-first layout, same screens wider on desktop | MVP |
| Bottom tabs, swipeable cards, thumb-friendly buttons | MVP |
| Chef avatar with starter appearance customization | MVP |
| Avatar on own profile and cooking log | MVP |
| Avatar cheer on meal complete | MVP |
| Staple kitchen setup | MVP |
| Visual pantry grid | MVP |
| Pantry add / edit / remove | MVP |
| Quantities | MVP |
| Expiration and freshness states | MVP |
| Sort by expiration, category, Most Used | MVP |
| Ingredient catalog, icons, custom-item fallback | MVP |
| TheMealDB starter library, 50–100 curated recipes, credit | MVP |
| Personal recipe create / edit | MVP |
| Cook-now when the pantry has enough, expire-first | MVP |
| Cooking mode, timers, checkmarks | MVP |
| Complete meal with photo or pixel dish placeholder | MVP |
| Personal cooking log | MVP |
| Meal-complete celebration | MVP |
| Push permission and expiration nudges | MVP |
| Aesthetic baseline and placeholder art | MVP |
| Mutual friends, friends-only posts | v1 |
| Friends feed of completed meals | v1 |
| Likes | v1 |
| Comments | v1 |
| Sticker reactions | v1 |
| Recipe cloning, owned vs. need-to-buy | v1 |
| Friend profiles: avatar, log, recipes | v1 |
| Share personal recipes with friends | v1 |
| Grocery list, check-off into pantry | v1 |
| Shareable grocery list | v1 |
| Avatar expire reaction | v1 |
| Speech-bubble tips and alerts | v1 |
| Cook-along / Potluck tagging | v1 |
| Seasonal pantry themes and icons | v1 |
| Ingredient Graveyard recap | v1 |
| Optional UI sounds | v1 |
| Daily / weekly quests | v1 |
| Quest and streak cosmetic currency | v1 |
| Weekly-rotating cosmetic shop | v1 |
| Streaks | v1 |
| Takeout Saved tracker | v1 |
| Cost, time, flavor, pairings, diet / texture tags | v2 |
| Broader avatar customization | v2 |
| Original art | v2 |
| TheMealDB commercial tier before public launch | v3 |
| Reporting, blocking, content rules | v3 |
| Photo visibility rules | v3 |
| Local-date expiration, ingredient aliases, timer behavior, recipe templates | v3 |
| Reduced motion and contrast | v3 |
| Experimental LLM chef | v3 |
| Add to home screen | v3 |
| Beta feedback path | v3 |
| Native app stores | After v3 |
| Offline use | After v3 |

## Confirmed stage placements

- Friends-only social, grocery lists, quests, cosmetics, streaks, Takeout Saved, cook-alongs, seasons, the Graveyard recap, and UI audio land in v1.
- The LLM chef is optional and experimental in v3.
- v2 holds ingredient tags, a broader avatar set, and the replacement of placeholder art with original art.

## Still suggested

1. Avatar expire reactions and speech bubbles wait until v1.
2. Moderation, accessibility, and a feedback path are v3 beta requirements. Public-launch recipe permissions have their own [release check](themealdb-rights.md).
5. Home-screen install is enough for v3; native stores and offline use stay after beta.
6. Local-date expiration, ingredient aliases, timer persistence, and starter recipes as templates are locked during v3 with tester input.
