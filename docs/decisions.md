# FridgeQuest decisions

Confirmed by Aiden on 2026-12-27. Open items stay in `docs/floorplan-open-decisions.md` until decided.

## Confirmed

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
