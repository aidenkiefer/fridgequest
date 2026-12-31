# FridgeQuest

Guidance for agents working in this repo. Read the docs below before changing product behavior.

## Product in brief

FridgeQuest is a mobile-first web app that makes cooking at home feel like a cozy late-2000s handheld game. One person tracks what is in the kitchen, finds a meal they can actually make, cooks it, and logs it. The app also includes friends-only meal sharing, shared groceries, and the first Crumbs cosmetic shop.

GitHub description: turn your kitchen into a cozy quest. Track expiring ingredients, discover recipes, and cook at home.

## Confirmed stack and services

- **App:** React and Next.js, with TypeScript. App Router. Mobile-first, same screens wider on desktop.
- **Accounts, database, photos:** Supabase (auth, Postgres, meal photo storage).
- **Hosting:** Vercel.
- **Push:** standard web push from the Next.js app. Later than tonight’s scaffold.
- **Starter recipes:** TheMealDB, imported through the official API, curated, stored in our database, and credited. Later than tonight’s scaffold.
- **Env template:** `.env.example`. Copy to `.env.local`. Do not commit secrets.

Angular and Spring Boot are not this project.

## MVP scope

MVP is the **solo cooking loop** only:

- Real sign-in before pantry data is saved
- Chef avatar and staple kitchen setup
- Visual pantry with quantities, expiration, and sorting
- Starter recipes plus personal recipes
- Cook-now suggestions only when the pantry has enough, favoring expiring food
- Cooking mode with timers and checkmarks
- Personal cooking log with a photo or pixel dish placeholder
- Avatar cheer and meal-complete celebration
- Push permission request
- Online-only, phone and wider desktop

Done when a new user can sign in, set up a chef and staples, manage the pantry, cook a recipe they have ingredients for, and save the meal to their own log.

## Current scope

The solo cooking and social loops are implemented. Check the [product roadmap](docs/roadmap.md) and [GitHub Project](https://github.com/users/aidenkiefer/projects/4) for the current beta, art, and game work. Native app-store packaging, offline use, and the optional experimental chef remain backlog.

Do not invent product facts, recipe records, or account data. Do not scrape recipe sites.

## Docs

| File | What it is |
| --- | --- |
| `docs/decisions.md` | Confirmed product calls |
| `docs/roadmap.md` | Current delivery, release checkpoints, and development layers |
| `docs/feature-stages.md` | MVP / v1 / v2 / v3 feature placement |
| `docs/design-guide.md` | Aesthetic and UI guidance |
| `docs/project-context.md` | Durable product context from the brief |
| `docs/recipe-api-options.md` | Why TheMealDB is the starter recipe source |
| `docs/cosmetic-shop.md` | Live shop and Crumbs economy pilot |
| `docs/cosmetic-art-production.md` | Cosmetic templates and asset production |
| `docs/beta-security.md` | Supabase security work to finish before the beta |
| `docs/quests.md` | Quest shapes, rewards, suggested values, and how to add a shape |
| `docs/admin-dashboard.md` | Admin access, what the dashboard does, and later ideas |
| `docs/campaign-roadmap.md` | Story campaign and first-chapter draft |

If a later planning file is missing here, do not guess its contents.

## File-lane rules

Edit only the lane you were assigned. If you need a file outside your lane, stop and ask.

| Lane | Files |
| --- | --- |
| Shared shell | `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `src/app/favicon.ico`, `src/components/app-shell.tsx`, `src/components/bottom-nav.tsx`, `src/components/placeholder-page.tsx` |
| Pantry | `src/app/pantry/**`, plus new pantry-only files under `src/components/pantry/**` or `src/lib/pantry/**` |
| Recipes | `src/app/recipes/**`, plus new recipe-only files under `src/components/recipes/**` or `src/lib/recipes/**` |
| Cooking | `src/app/cooking/**`, plus new cooking-only files under `src/components/cooking/**` or `src/lib/cooking/**` |
| Profile | `src/app/profile/**`, plus new profile-only files under `src/components/profile/**` or `src/lib/profile/**` |
| Admin | `src/app/admin/**`, `src/components/admin/**`, `src/lib/admin/**` |
| Data and auth | `src/lib/supabase/**`, `src/app/api/**`, `.env.example` |
| Docs | `docs/**`, `AGENTS.md`, `README.md` |
| Tooling | `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `.gitignore` |

Rules:

- One agent owns a lane at a time. Do not edit another lane’s files to “just wire it up.”
- Shared shell, data/auth, and tooling are exclusive. Do not change them from a feature lane.
- Put new feature UI in that feature’s folder. Do not add pantry widgets to `src/components/app-shell.tsx`.
- Do not commit or push unless the assignment says to.
- Do not change app code during a docs-only assignment.

## Testing

Do not run the full browser suite (`qa/recipe-smoke`) before pushing, opening a PR, or merging. Aiden does the full testing and QA before a release.

- Always run `npm run typecheck`, `npx eslint` on the files you changed, and the unit tests that cover them. CI runs lint, types, every unit test, and the build on each PR, so don't repeat all of that locally.
- For a change to a user flow, run only the one to three browser scenarios that cover it: `cd qa/recipe-smoke && node run.mjs --only=8,10`. The numbers are the file names in `scenarios/`. Skip this for docs, copy, art, and small style changes.
- After rebasing, rerun only what the incoming changes touch.
- If you change a label or flow that a scenario uses, update that scenario, even if you don't run it.
- In the PR, list what you ran and what Aiden should check by hand.

Run the full suite only when Aiden asks for it.

## Next.js

This app uses a current Next.js version. Read the relevant guide in `node_modules/next/dist/docs/` before writing app code. Heed deprecation notices.
