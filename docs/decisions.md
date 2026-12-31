# FridgeQuest decisions

The original scope decisions were confirmed by Aiden on 27 December 2026. See the [roadmap](roadmap.md) for delivery and the current planning queue.

## Original scope

- **First usable version:** solo cooking loop. Chef avatar and staple kitchen setup, visual pantry with expiration and sorting, starter recipes plus personal recipes, cook-now suggestions that favor expiring food, cooking mode with timers and checkmarks, and a personal cooking log with a photo or pixel dish placeholder.
- **Held for later:** friends feed, likes, comments, recipe cloning from other people, quests, grocery lists, streaks, the LLM chef, and native app stores.
- **Stack:** React and Next.js, with TypeScript, as a mobile-first web app. A later Angular and Spring Boot idea was rescinded. Angular and Spring Boot are reserved for a smaller later project.
- **Accounts:** real sign-in from day one, before pantry data is saved.
- **Data:** hosted database plus photo storage.
- **Starter recipes:** TheMealDB. Import through the official API, curate 50 to 100 everyday recipes, parse free-text measures, map ingredients onto the catalog, store the curated records, and credit TheMealDB. Skip records whose publisher rights are unclear. Confirm the commercial supporter tier before a public launch.
- **Art:** licensed placeholder packs while building. Original art before any real launch.
- **Ingredients:** curated catalog with icons, plus a limited custom-item fallback.
- **Notifications:** the first version asks for push permission, not only in-app freshness and timers.
- **Gamification:** avatar plus meal-complete celebration only. No quests in the first version.
- **Avatar appearance:** MVP chef creation focuses on physical appearance, including a presentation slider and food-named colors. Clothing stays a white apron and a white chef’s hat. Chef names are capped at 12 characters. A later currency from quests and daily / weekly streaks is spent in a weekly-rotating cosmetic shop. That economy is documented in `docs/cosmetic-shop.md` and is not part of the first version.
- **Matching:** track quantities, and suggest a recipe only when the pantry has enough.
- **Offline:** online-only for the first version.
- **Desktop:** the same screens as mobile, in a wider layout.
- **Backend services:** Supabase for accounts, Postgres, and meal photo storage.
- **Hosting:** Vercel for the Next.js app.
- **Push:** standard web push from the Next.js app.
- **Recipe data:** TheMealDB, already chosen as the starter recipe source.


## Current product direction

- Keep MVP through v3 as release checkpoints. Organize ongoing work into Foundation, Quality of life and social, and Game design. Live operations is a proposed fourth layer for sustaining the game after launch. [Roadmap](roadmap.md)
- Use Crumbs as the earned cosmetic currency. Quests and streaks follow the cook’s local calendar, with the shop refresh on Chicago time. Use 100% homemade, 40% ready-meal, and 15% leftover credit as the first reward and progress weights. The six-offer price ladder and earnings are pilot values to validate with players. [Economy design](cosmetic-shop.md)
- Cosmetic rarity follows the design: solid colors are common, simple patterns are uncommon, themed patterns or ornaments are rare, and placed artwork with a matching ornament is legendary. [Rarity levels](cosmetic-shop.md#rarity)
- Campaign chapters unlock in order and remain playable when newer chapters release. Home Sweet Home is the first pilot. A roughly three-month cadence, later chapters, kitchen visits, and seasonal events remain draft designs. [Campaign draft](campaign-roadmap.md)
- Proceed with the current recipe library for the noncommercial closed beta. Recheck the public-release path, and carry forward provider attribution on saved versions. [Recipe rights record](themealdb-rights.md)
- Amounts are saved in grams, milliliters or counts. Settings has an Imperial or Metric choice, kept per device and starting on Imperial. Imperial converts what is shown and typed, and rounds to kitchen measures for reading only.
