# fridgequest

Turn your kitchen into a cozy quest! FridgeQuest is a mobile-first, gamified grocery manager and social cooking app inspired by late-2000s handheld pixel art. Track expiring ingredients, discover & share recipes, and hype up friends' homemade meals—less takeout, more fun.

The app includes a signed-in pantry, recipe discovery and editing, guided cooking, a meal log, shared groceries, friends-only activity, and a Crumbs cosmetic shop.

See the [product roadmap](docs/roadmap.md) for delivery status and development layers, the [GitHub Project](https://github.com/users/aidenkiefer/projects/4) for the current queue, and the [feature stages](docs/feature-stages.md) for release goals.

## Run locally

```bash
cp .env.example .env.local
# fill in Supabase values when you have a project
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). See the [local database guide](supabase/README.md) for Supabase setup, migrations, and database tests.

## Stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS
- Supabase for auth, Postgres, and meal photos
- Vercel for hosting
