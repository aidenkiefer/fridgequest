# Recipe smoke harness

A repeatable, signed-in browser check of the recipe flow (issue #122). It drives
the real UI with Playwright and then checks the result in the local database and
after a page reload. It is not part of `npm test`, lint-staged or CI: the files
here avoid the names `node --test` picks up (`*.test.mjs`, `test-*.mjs`, a `test/`
folder).

## Run it

Agents: run only the scenarios your change touches, with `--only`. Aiden runs the full suite. See Testing in [AGENTS.md](../../AGENTS.md).

Needs Node 22+ (24 recommended), the repo's own `npm ci` done, and no Docker.

```sh
cd qa/recipe-smoke
npm ci                              # playwright 1.65.1, kept out of the root package.json
npx playwright install chromium     # only if the browser is not already cached
node run.mjs
```

Exit code 0 means every scenario passed. Anything else prints which scenario
failed, with a screenshot under `output/` (or `$FQ_EVIDENCE_DIR`).

Flags:

| Flag | Effect |
| --- | --- |
| `--keep` | Leave the stack and app running for debugging. |
| `--stop` | Stop what `--keep` left running (own process group and own stack only). |
| `--reuse-build` | Skip `next build` if the last build used the same Supabase settings. |
| `--only=1,3` | Run only these scenarios. |
| `--headed` | Show the browser. |

Environment: `FQ_SMOKE_TMP` (where the stack workdir lives, default the OS temp
dir) and `FQ_EVIDENCE_DIR` (screenshots and `app.log`, default `qa/recipe-smoke/output/`).

## What it starts, and what it refuses to touch

- A **private local Supabase stack** from the pinned CLI (`supabase@3.8.0`, native
  stack, `SUPABASE_EXPERIMENTAL_STACK_ENABLED=1`). `supabase/` is copied to a temp
  workdir with project id `fq-recipe-smoke` and ports API 56421, DB 56422, shadow
  56423. The repo's `supabase/config.jsonc` is never edited.
- Before any reset, stop or SQL, the harness checks the CLI is acting on **its own
  workdir and loopback port 56421/56422**, and refuses otherwise. It never uses
  `supabase link`, hosted projects, or other stacks.
- The app is built and served with `next build` + `next start` on **port 3130**,
  with the stack's URL and publishable key as process environment. Nothing else is
  passed (no service role key, no VAPID keys). The harness aborts if the repo root
  holds a `.env*` file (names only are listed; contents are never read), then
  checks the build contains the local URL and no hosted Supabase URL, and that the
  running process was given the local URL.
- Every browser request is checked: anything not going to `127.0.0.1:3130` or
  `127.0.0.1:56421` is aborted and fails the scenario.
- Accounts `cook-a|b|c@example.test` are created through the real sign-up form each
  run, after a `db reset` of the private stack. Data is synthetic, catalog
  ingredients only. One synthetic starter, "QA Oat Porridge", is inserted.
- Database checks run as the database owner through `supabase db query`. Row-security
  checks use the cooks' own sessions through the API.
- Cleanup (also on failure or Ctrl-C): the app's process group, then the stack.

## Scenarios

1. Tick a missing ingredient: the exact missing amount lands in the pantry, untick
   removes only that lot (earlier stock keeps its row id), reload shows it covered.
2. "Make my own version" of a starter: leaving saves nothing; saving gives one
   personal recipe with the starter's credit, and the starter is unchanged.
3. `1 1/2 cup`, `¾ cup`, tbsp, tsp, oz, lb and a `1.5` minute timer: stored amounts,
   the reopened editor, pantry matching (a 0.01 g shortfall) and the cooking
   timer (`01:30`, `10:00`) agree.
4. Save a starter to My Recipes, cook it to the end: pantry lots drawn down by
   expiry order and exact amounts, one meal logged, no repeat.
5. Three cooks: A shares one recipe and keeps one private; B (friend) sees only the
   shared one, copies it (owned by B, `cloned_from` set, original unchanged);
   a copy or version says whose recipe it came from, but only to cooks who can open
   the original; C (stranger) sees neither and cannot clone; removing the friend closes access.
6. 320, 390, 820 and 1180 px on the list, a recipe, the editor and cooking: no
   horizontal overflow, controls on screen and not covered; the ingredient search
   and save work from the keyboard alone.
9. A recipe with the cook's own ingredients: offered from the pantry or added by
   name, matched, ticked, shopped for, cooked, paid in Crumbs and counted on the
   profile. Runs after scenario 3.
12. Home: quests signed out, on a first visit (which must save the browser's time zone)
   and with progress; shortcut counts; food to use soon and ready recipes in expiry
   order; 320, 390, 820 and 1180 px.
13. Pantry: a full kitchen as a grid; borders by time left; search, time-left chips,
   sorting and filters; details with edit, log as eaten and remove; focus returning to
   the tile; 320, 390, 820 and 1180 px.
14. Recipes: meals first, with Back, Forward and the tab bar; dish art; the top filter
   drawer; pantry ingredients with And and Or; the view surviving a reload and a recipe;
   320, 390, 820 and 1180 px.
15. Background quest: cook a second new recipe, win a background, find it from home and
   put it up; every background's picture loads; 320, 390, 820 and 1180 px.
16. Admin: the dashboard is hidden from players and visitors; an admin changes a
   player's Crumbs, reads a box's odds, sends boxes and pieces that the player claims,
   changes the live shop without moving its timer, and reviews a reported photo;
   320, 390, 820 and 1180 px.
17. Quests: an admin makes a special for one player and a weekly for everyone, lowers a
   goal, turns quests off and deletes one; the player sees, finishes and is paid for them.
18. Shinies: three copies of a Legendary become the color the cook picks; it is worn, sorted
   first and gifted, and can't be recycled; 320, 390, 820 and 1180 px.

## Known product issues (reported, not asserted as correct)

`KNOWN` lines in the output are checks of reported bugs. They do not fail the run;
when one starts passing it prints `FIXED?` and the check can be removed.

- `second-copy-of-friend-recipe-has-no-link` (Supabase lane, unique index
  `recipes_cloned_from`): the database allows one linked copy per cook and original.
  "Make my own version" of a friend's recipe is linked, unless the cook already has a
  linked copy. Then it saves without `cloned_from`.

## Proving the checks can fail

Temporarily change the product, run the matching scenario, expect a failure, then
revert. For example `missing: quantity` to `quantity` in the tick handler of
`src/components/recipes/ingredient-checklist.tsx` fails scenario 1, and changing the
ounce factor in `src/lib/recipes/measures.ts` fails scenario 3.

## Not covered

Real devices and touch, Safari/Firefox (Chromium only), screen readers, photo
upload, push, most of the grocery list.
