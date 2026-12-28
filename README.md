# fridgequest

Turn your kitchen into a cozy quest! FridgeQuest is a mobile-first, gamified grocery manager and social cooking app inspired by late-2000s handheld pixel art. Track expiring ingredients, discover & share recipes, and hype up friends' homemade meals—less takeout, more fun.

This checkout is an MVP scaffold: Next.js App Router, TypeScript, and placeholder routes for the solo cooking loop. Friends, quests, and the full MVP features are not implemented yet.

## Run locally

```bash
cd ~/projects/fridgequest
cp .env.example .env.local
# fill in Supabase values when you have a project
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Placeholder routes:

- `/pantry`
- `/recipes`
- `/cooking`
- `/profile`

## Stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS
- Supabase later for auth, Postgres, and meal photos
- Vercel later for hosting
