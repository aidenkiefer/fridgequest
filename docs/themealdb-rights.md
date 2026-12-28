# TheMealDB rights and attribution

Accessed 28 December 2026 (GitHub issue #50). This records what TheMealDB publishes and what this repo does. It is not legal advice. Re-read the pages before each release step.

## Release status

| Stage | Status |
| --- | --- |
| Local development with the test key `1` | Covered by the published wording ("during development of your app or for educational use"). |
| Closed beta | **Not cleared.** No page mentions a beta or invite-only testing. The starter seed also holds third-party publisher recipes (below). |
| Public release | **Not cleared.** The provider asks for supporter access, which has not been bought. The third-party recipes must also be resolved. |

Buying supporter access does not clear the third-party recipes. They are a separate condition in the terms.

## What the provider states

Sources: [terms][terms] (marked "Last updated: 01/07/2025"), [API page][api], [documentation][docs] (also served as `docs_api_guide.php`), [agent guide][agents], [FAQ][faq], [home][home], [refunds][refunds], [privacy][privacy].

### Storage and adaptation

- Terms: "You can scrape, copy and modify any content returned from the API, as long as you use the official end points. Please do not scrape our website."
- Terms: "You also cannot remove or alter any copyright or trademark notices."
- Terms: "You cannot resell our API in any way without specific permission."
- Terms: "You are responsible for ensuring that any third parties you give access to the API comply with the terms of use."

### Third-party content

- Terms: "You cannot use third-party content in the API unless you have the owner's permission or are legally permitted to do so."

### Keys and supporter access

- Terms, Free API Usage: "You may use our API to lookup data and artwork for your development projects. You cannot publish apps to an appstore unless you are a paid subscriber."
- Terms, Paid API Usage: "You may use our API to develop apps and services as long as you stay within the rate limit."
- API page: "You can use the test API key "1" during development of your app or for educational use (see test links below). However you must become a supporter if releasing publicly on an appstore."
- Documentation: "The site and API remain free at point of access for testing and personal projects."
- Documentation: "If you are shipping an app publicly, you should become a supporter to get a production API key and access the unlimited V2 endpoints."
- Agent guide: "The development key is for development and educational use. Publicly released applications and production services should obtain the appropriate production or Premium access."

### Commercial use

- The terms do not use the word "commercial".
- FAQ: "I'm have a commercial app, can I use the database? Yes! But we expect you to sign up on a commecial tier for Patreon support." (Spelling as published.)

### Artwork and images

- Terms, Paid API Usage: "You can use our custom artwork in your projects but must mention us as the source of the data."
- Terms, Copyright: "Most of our artwork is custom and is created by our users, you must not pass it off as your own and should link back to our website where appropriate."
- Terms: "You can check the 'strCreativeCommons' tag on artwork to make sure its CC licensed."
- Terms: "Any trademarked logos must be used 'As is' and should not be modifed in any way."

### Attribution and source links

- Agent guide: "Credit TheMealDB as the data and image source when publishing or displaying results."
- Agent guide: "Link the meal name to its stable detail page when presenting a result" (`https://www.themealdb.com/meal/{idMeal}`).
- Agent guide, suggested credit: `Recipe data and imagery: TheMealDB (https://www.themealdb.com/)`
- Agent guide: "Preserve source, copyright, attribution, and licensing metadata when present."

The agent guide is written for AI agents and integrators. The terms page is the licence that the OpenAPI files name.

### Price

- Documentation: "£10 lifetime upgrade" (PayPal link).
- Home page: "$10 lifetime one-off" (a different PayPal link).
- Terms: "We now simply offer a single lifetime subscription." Refunds: within 14 days of purchase.

## Our interpretation

These are readings of the text above, not provider statements.

- **Web app.** The terms and API page say "appstore". The documentation says "shipping an app publicly" and the agent guide says "publicly released applications and production services". Treat a public web release as needing supporter access.
- **Closed beta.** Invite-only testing sits between "development" and "publicly released". A hosted deployment with real accounts could be read as a production service. No sentence settles it, so it is not treated as permitted. Paying before the beta is the cheap way to remove the question.
- **Storing a curated library.** "Copy and modify" supports importing, converting measures and keeping records in our database.
- **Publisher recipes.** A record whose `strSource` points at another site is third-party content. We hold no permission from those publishers, and we have not assessed whether any legal exception applies. Do not ship them. This applies to a beta as much as to a public release.
- **Photos.** The permission to use custom artwork appears under Paid API Usage. Sampled records had no `strCreativeCommonsConfirmed` value. The app does not display TheMealDB photos today; keep it that way until this is settled.
- **Credit.** Show the credit and the meal-page link wherever a TheMealDB recipe's ingredients or steps appear.

## Silent or contradictory

Silence is not permission.

Silent:

- Closed beta, private testing or invite-only release.
- Whether stored records may be kept or shown after imports stop.
- Whether data imported with the test key may ship, or must be re-imported with a supporter key.
- Any numeric rate limit.
- Exact credit wording or placement in the terms themselves.
- Rights in recipes with an empty `strSource`.

Contradictory or stale:

- Price: £10 (documentation) against $10 (home page), with different PayPal links.
- Payment route: PayPal (API, documentation and home pages), "Patreon" (FAQ, with empty links) and "Paddle" (privacy policy).
- Commercial tier: the FAQ expects a "commecial tier"; no current page offers or prices one.
- Limits: the FAQ says "unlimited usage"; the terms say "within the rate limit".
- Scope of the supporter rule: "appstore" (terms, API page) against any public release (documentation, agent guide).

Every listed page loaded. `pricing.php` and `premium.php` returned 404 and nothing links to them. No PayPal page was opened.

## What the repo stores

Checked in `supabase/themealdb-seed.sql`:

- 74 TheMealDB recipes, with 74 distinct source IDs.
- `source_url` is the TheMealDB meal page on all 74.
- `attribution` is the suggested credit on all 74.
- `image_url` hotlinks `https://www.themealdb.com/images/media/meals/` on all 74. No screen renders it.
- No publisher URL is stored, so `strSource` cannot be audited from the database or the seed.
- No instruction line matched a search for publisher names, copyright marks or outside web addresses.

`supabase/seed.sql` holds no TheMealDB recipes.

## Third-party recipes in the seed

Until this change, the importer blocked a list of named publishers and accepted every other site. It also accepted lookalike hosts such as `themealdb.com.evil.example`. It now accepts a record only when `strSource` is empty or is TheMealDB. **The committed seed was not regenerated and still holds the old selection.**

The importer put records with an empty `strSource` first. The seed splits into two alphabetical runs of 21 and 53, so the last 53 rows had a non-empty source when imported.

Seven single-recipe lookups on 28 December 2026 agree:

| Seed run | ID | `strSource` host |
| --- | --- | --- |
| 1 | 52771 | empty |
| 1 | 52795 | empty |
| 2 | 52777 | thelemonsqueezy.com |
| 2 | 52969 | curiouscuisiniere.com |
| 2 | 53057 | chasingthedonkey.com |
| 2 | 53531 | mycolombianrecipes.com |
| 2 | 53556 | denmark.dk |

Five are confirmed third-party. The other 48 in the second run are inferred from the ordering and have not been looked up.

Second-run source IDs:

```text
53529 53439 53329 53460 52952 53068 53069 53438 53488 53564 53507 52969
53531 53565 52977 53490 53419 53556 53567 53073 53030 53122 53553 53541
52829 53450 52967 53436 53353 53356 53434 52978 53437 53467 53472 52777
53029 53497 53121 53554 53471 53539 53540 53081 53118 53470 53435 53404
53057 53114 53325 53327 53328
```

Notes for removing them:

- The seed uses `on conflict do nothing`. Editing it does not remove rows from a database that already ran it.
- Deleting a recipe keeps cooking-log entries (`meals.recipe_id` becomes null) and removes its grocery-list links.
- Clones are separate copies. They keep the copied text, credit and link.
- About 21 recipes would remain, below the 50 to 100 target.
- Running the importer now would rewrite the seed with the smaller set.

## Where credit appears

Traced from the code, not exercised in a browser.

| Surface | Credit | Source link | Where |
| --- | --- | --- | --- |
| Import | stored | stored | `src/lib/recipes/themealdb.ts` (`curateMeal`) |
| Database | required | required | `supabase/migrations/20261228072516_solo_kitchen.sql`, `personal_or_credited_starter` |
| Recipe list | yes | yes | `src/components/recipes/recipe-browser.tsx:328-338` |
| Recipe page `/recipes/[id]` | **no** | **no** | `src/components/recipes/recipe-pantry-view.tsx` |
| Cooking mode | yes | **no** | `src/components/cooking/cooking-guide.tsx:154-160` |
| Clone | copied | copied | `supabase/migrations/20261228140000_recipe_cloning.sql:143-148` |
| Friend recipe lists (title only) | no | no | `friend-recipes.tsx:24`, `friend-profile.tsx:115` |
| Friends feed (title only) | no | no | `friends-feed.tsx:72` |
| Cooking log (title only) | no | no | `meal-log.tsx:125` |

Missing and needed before release: the recipe page, and a link in cooking mode. There is also no app-wide credit.

## Decisions for Aiden

Nothing was bought, registered, requested or sent.

1. **Third-party recipes.** Before any tester sees the library, choose one: remove the 53 rows and accept about 21; replace them with recipes we have rights to; or get each publisher's permission. To confirm the 48 inferred rows first, approve one lookup per ID.
2. **Supporter access.** One-time lifetime payment, shown as £10 or $10; check the currency at checkout. Link from the [documentation page][docs]. Required by the provider's wording before public release. Recommended before a closed beta.
3. **Key handling.** If you buy it, the importer needs to read the key from the environment. It currently hard-codes the test key (`src/lib/recipes/themealdb.ts:3`). The running app never calls TheMealDB.
4. **Written confirmation.** Contact `thedatadb@gmail.com` or the Discord linked on the [contact page](https://www.themealdb.com/contact.php). Draft questions:
   - Does an invite-only closed beta of a web app need supporter access?
   - Does a public web app (no app store) need it, and does £10 / $10 cover commercial use, or is there a separate commercial tier?
   - May data imported with key `1` ship, and may we keep showing stored records permanently?
   - May we use meal photos, and what credit and link do you want?
   - What rights do you hold in records with an empty `strSource`?

[terms]: https://www.themealdb.com/terms_of_use.php
[api]: https://www.themealdb.com/api.php
[docs]: https://www.themealdb.com/documentation
[agents]: https://www.themealdb.com/AGENTS.md
[faq]: https://www.themealdb.com/faq.php
[home]: https://www.themealdb.com/
[refunds]: https://www.themealdb.com/refunds.php
[privacy]: https://www.themealdb.com/privacy_policy.php
