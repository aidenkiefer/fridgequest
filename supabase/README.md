# Local FridgeQuest database

Use Docker and Node.js 22+ from the repository root. The pinned CLI uses the local stack by default. No Supabase account, linked project or hosted database is needed.

```sh
npx --yes supabase@3.8.0 start
npx --yes supabase@3.8.0 migration list
npx --yes supabase@3.8.0 test db
```

The API runs at `http://127.0.0.1:54321` and Postgres on port `54322`. For a client, copy the local API URL and publishable key from `npx --yes supabase@3.8.0 status` into `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`. Never copy the secret or service-role key into the client. Expiration nudges also need `SUPABASE_SERVICE_ROLE_KEY` on the server, plus VAPID keys and `CRON_SECRET` from `.env.example`. Missing VAPID keys leave the rest of the app working. Use disposable email/password accounts locally: email confirmation is disabled here, anonymous sign-in is off.

Apply new migrations with `npx --yes supabase@3.8.0 migration up`. To rebuild **and erase local data**, use `npx --yes supabase@3.8.0 db reset`. This foundation has no seed data; a missing `seed.sql` warning is expected. Tests create fixtures in a rolled-back transaction.

After a schema change, regenerate the checked-in types and run the checks:

```sh
npx --yes supabase@3.8.0 gen types typescript --schema public > src/lib/supabase/database.types.ts
npx --yes oxfmt@0.84.0 src/lib/supabase/database.types.ts
npx --yes supabase@3.8.0 db lint --schema public --fail-on warning
npx --yes supabase@3.8.0 db advisors --fail-on warn
npx --yes supabase@3.8.0 test db
npx next typegen
npx tsc --noEmit
```

## Pantry classification upgrade test

Run the upgrade test against an isolated local stack at migration `20261229020000`.
From the #103 checkout, point the CLI at that stack's workdir.

```sh
npx --yes supabase@3.8.0 --workdir /path/to/pre-pantry-worktree test db \
  "$(pwd)/supabase/upgrade-tests/pantry_item_kinds.test.sql"
```

The test creates old rows, runs the actual backfill, checks classifications and
lot data, and rolls back. After applying both pantry migrations to a local
stack, run `test db` normally for the insert, RLS, grocery, and meal tests.

## Data contract

- The caller owns their `profiles` row (upsert by `id`, no signup trigger), `pantry_items`, `meals` and `push_subscriptions`. The owner defaults to the signed-in user. Store subscriptions by `(user_id, endpoint)` with the cook's `time_zone`; treat keys as private and validate endpoints in the sending service before making network requests. `expiration_nudges` is service-role only and records one expiration banner per lot per local day.
- `ingredients.id` is a stable lowercase slug. Store separate lots, with either an `ingredient_id` or `custom_name` and optional `custom_category`. A missing custom category means `other`. `custom_look` is the picture chosen for a custom item, or null to follow its name. Expiry is a calendar date or null, not a timestamp. Match only catalog IDs and compatible units (`count`, `g`, `ml`); normalize measures before saving. `default_unit` is a suggestion, not a conversion rule.
- `pantry_kind` groups lots in inventory. `recipe_usage` controls stock eligibility independently. The insert defaults classify known starter catalog IDs as staples and default leftovers and ready meals to `excluded`. Discovery, grocery shortages, and meal completion can count `addon_only` stock for an exact catalog ID and unit. `excluded` lots are available to standalone quick-meal reads by kind and expiry.
- Clients can read the catalog and starter recipes, and edit only their own `personal` recipes. Shared `original` and `themealdb` rows have a null owner, stable source ID and attribution; TheMealDB also needs a source URL. Recipe steps and requirements use one-based positions. A recipe must be visible to be logged. A personal recipe stays private until `shared_at` is set; then mutual friends can read it. Friends can also read a recipe used by a posted meal. Call `clone_recipe` to copy a friend's shared or posted recipe into the caller's library.
- Upload JPEG, PNG or WebP to the private `meal-photos` bucket at `<user UUID>/<filename>`. Store the relative path in `meals.photo_path`, never a signed URL. Null means a pixel placeholder. Remove unused photos through the Storage API; deleting a meal row does not delete a file.
- Each cook has one grocery list. `add_recipe_missing_to_grocery` writes the cook-now shortages, `stock_grocery_item` moves a checked row into `pantry_items`, and `create_grocery_share` / `read_shared_grocery_list` expose a token link with names and amounts only.
- Each profile has a unique `friend_code`. Call `ensure_friend_code`, `lookup_cook`, `request_friend`, `accept_friend`, `decline_friend`, and `remove_friend` rather than writing `friendships` directly. Friendships are mutual after accept. A meal stays on the private cooking log until `posted_at` is set; then mutual friends can read that meal and its photo. Unposted meals and photos stay owner-only.
- Completing a meal also advances daily and weekly quests and pays crumbs. Clients read quests, wallets, owned cosmetics, and shop stock through `quest_board`, spend crumbs with `buy_cosmetic`, and wear owned pieces with `equip_cosmetics`. Catalog cosmetics are readable; wallets and ownership are not writable from the client. Profile appearance saves cannot rewrite apron, hat, or kitchen background.
- After a meal is posted, the cook and mutual friends can leave a pixel-heart like, a comment, and one food sticker (`tomato`, `egg`, `chili`, `cake`, `dumpling`, `lemon`). Likes, comments, and stickers stay friends-only in RLS and hide again if the meal is unposted. Comment `author_name` is stamped from the cook’s profile.
