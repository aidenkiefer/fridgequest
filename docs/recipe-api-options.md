# Recipe API options for the starter library

Research date: 27 December 2026. Pages below were read that day. This is a product recommendation from published terms and pricing, not legal advice. Re-read each vendor’s current terms before signing up.

TheMealDB was re-checked on 28 December 2026. [`themealdb-rights.md`](themealdb-rights.md) is the current record of its terms, release status and open decisions. The other vendors were not re-checked.

## Recommendation

**Use TheMealDB** to seed FridgeQuest’s 50–100 everyday starter recipes, then store the curated records in our own database.

It is the realistic public recipe API whose published terms allow copying and modifying recipe text returned by the official endpoints. Ingredient names come from a finite list of 992 items, which maps onto a curated catalog. Instructions, measures, and images are included. A small launch can import once, curate, and run cook-now matching against our database without live recipe fetches.

**Main tradeoff:** measures are free-text strings (`3/4 cup`, `2`, `sprinkling`, `to serve`, `1 tin`), so quantity matching needs a one-time parse-and-review of each starter recipe. The catalog is small (793 meals on the homepage that day) and crowd-sourced, so everyday coverage and instruction quality vary. Several records cite publisher pages such as BBC Good Food; TheMealDB’s terms also say third-party content may be used only with the owner’s permission or when the law allows it. Curate toward complete, everyday recipes, keep TheMealDB attribution, and skip records whose source rights are unclear.

Spoonacular and Edamam are the usual first names for this job. Their current licenses block storing recipe text, ingredients, and instructions in our database, so they are ruled out for the starter library Aiden already decided to keep.

## Constraints this comparison uses

- Next.js web app, real accounts, hosted database.
- Curated ingredient catalog with icons, plus a limited custom-item fallback.
- Cook-now matching tracks quantities and suggests a recipe only when the pantry has enough.
- Recipes must be storable in our database.
- Ingredient names from the API must be mappable onto our catalog.
- Do not scrape recipe sites.

FridgeQuest’s pixel-art look means API photos are optional placeholders. Original dish art can replace them later.

## Side-by-side

| Source | Store recipe text and images in our DB? | Attribution | Ingredient / quantity quality | Free tier | Small-launch cost | Fit |
| --- | --- | --- | --- | --- | --- | --- |
| **TheMealDB** | Yes. Terms allow copy and modify of API content via official endpoints. Artwork may be used with source credit. | Credit TheMealDB as the data and image source. Keep copyright notices. | 992 named ingredients. Measures are free text. Instructions included. 793 meals. | Test key `1` for development. FAQ: unlimited usage. | Homepage: **$10 lifetime**. API guide: **£10 lifetime**. FAQ expects a commercial Patreon tier for commercial apps. Confirm the production price before launch. | **Recommended** |
| Spoonacular | **No.** May keep recipe id, title, and image URL. Ingredients, instructions, and nutrition may not be stored. Other data: cache at most 1 hour, and the terms require prior written permission for that cache. Delete everything if API use stops. | Credit each recipe’s original source with name and link. Free plan also needs a Spoonacular backlink. | Strongest structured amounts in this set: `amount`, `unit`, names. Docs sample includes parsed lines. Current marketing lists 5,000+ analyzed recipes and 2,600+ ingredients. Older recipe docs still say 360,000+ searchable recipes. | 50 points/day, 1 req/s, 2 concurrent. | Free is too small and still cannot store recipes. Cook is **$29/mo**. Culinarian $79. Chef $149. | **Ruled out** by storage terms |
| Edamam Recipe Search | **No** for a starter library. Terms forbid copying or archiving without written consent. Basic may cache recipe ID and name only. Core/Plus add four macros, URI, title, and image, and only in a password-protected end-user account. | “Powered by Edamam” badge and link on every plan. Also credit recipe providers and link to them. Missing attribution is a breach. | Best structured ingredient objects: `food`, `quantity`, `measure`, `weight` in grams, `foodId`. Web recipes: 2M+, **no cooking instructions**. Owned recipes with instructions: 20,000+, on Enterprise Plus. | Paid plans; Basic has a 10-day trial. Free/Minimum Service is for tests. Free API use is personal or not-for-profit. | Basic **$9/mo**, 10,000 calls. Core $99. Plus **$399/mo** for owned recipes with instructions. | **Ruled out** by storage terms; web tier also lacks instructions |
| BigOven | **No.** Transactional use only. Cache at most 30 minutes. Storing without written approval violates the terms. | “Powered by BigOven.com” and related links on recipe pages. | 1,000,000+ recipes, images, grocery lists. Nutrition from Bronze. | 30-day trial on Basic; card required. | Basic **$99/mo**. Bronze $199. | **Ruled out** by storage terms |
| fatsecret Platform | **No** for recipe bodies. Content not marked storable must be refreshed or removed within 24 hours. Recipe get marks only `recipe_id`, `food_id`, and `serving_id` as storable. Custom storage needs a separate agreement. | Required on Basic and Premier Free. Premier can be white-label. | Strong structured recipe ingredients: `food_name`, `number_of_units`, `measurement_description`, directions, images, nutrition. 19,000+ recipes. Recipes are a Premier feature, not Basic. | Basic: free, 5,000 calls/day, US/English, **no recipe database**. Premier Free: startups under $1M revenue and funding, non-profits, students. | Premier Free if eligible; otherwise Premier price on request. Default storage still blocks a permanent library unless they grant custom rights. | **Ruled out** on default storage terms |
| API Ninjas Recipe API | Storage allowed on Business and above. Free and Developer forbid storing. After the paid plan ends, commercial use of Output must stop immediately. | Required on Free. Paid plans: no attribution required. | Structured `name`, `quantity`, `unit`. Demo still shows messy names (`Onion; chopped`, `Died mixed herbs`) and some lines missing quantity. 125,000+ recipes. Instructions as steps. Images not listed on the recipe docs page. | Free: 3,000 calls/mo, evaluation only, no commercial use, no storing. | Developer **$39/mo** still cannot store. Business **$99/mo** is the first plan that allows storage. | Possible paid fallback; weaker license than TheMealDB and higher monthly cost |
| Foodashi | May store fetched recipes in our DB, then **must re-fetch after 30 days** before showing them. Delete stored data within 30 days after the plan ends. Catalogue mirroring is forbidden. | Hobby: “Powered by Foodashi”. Paid: no Foodashi badge. All plans: open-data credits, including Open Food Facts ODbL notice. Must tell users recipes and images are AI-generated. | Structured `name`, `quantity`, `unit`, `gram_weight`, steps. 8,400+ recipes. License warns AI output can be wrong or unsafe. | Hobby: 10,000 credits/mo, 500-recipe sample, non-commercial. | Starter **$9/mo plus tax**. Indie $25. Pro $90. | Poor fit: AI recipes, 30-day refresh, paid-service registration still in progress on the license page |
| Tiny Plates | Caching user-requested recipes is welcome, with a TTL. Terms say not to keep cached recipes forever and forbid copying the index to build your own database. Bulk data needs a separate ask. | Optional. Images belong to publishers and need their permission. | Strong parsed quantities (`value`, `unit`, `max`). Recipes gathered automatically from public pages. Vendor says it does not promise the recipes are free of others’ rights. | 50 requests/day, 300/week. | Personal **$5/mo**. Business **$20/mo** adds bulk listing. | **Ruled out** for a stored starter library |
| Tasty on RapidAPI | Listing does not publish storage or commercial-use terms. Third-party publisher (Api Dojo), not Tasty itself. | Not stated on the pages that loaded. | Could not verify recipe fields; listing pages timed out. | Search snippet: 500 requests/month. | Search snippet: Pro $10/mo. | Not recommended: unclear license, marketplace dependency |

USDA FoodData Central and Open Food Facts are free and storable, and they cover foods or packaged products. They do not provide a recipe library, so they are out of scope for this starter-recipe choice.

## Candidate notes

### TheMealDB (recommended)

**License and storage.** Terms last updated 01/07/2025: “You can scrape, copy and modify any content returned from the API, as long as you use the official end points.” Website scraping is forbidden. Custom artwork may be used if TheMealDB is mentioned as the source. Do not remove copyright or trademark notices. Do not resell the API. Third-party content in the API may be used only with the owner’s permission or when legally permitted. The terms page does not require deleting copies when a key is cancelled.

**Attribution.** Terms: mention TheMealDB as the source of custom artwork, and link back where appropriate. The official agent guide asks to credit TheMealDB as the data and image source and suggests: `Recipe data and imagery: TheMealDB (https://www.themealdb.com/)`.

**Data quality.** Live lookups on 27 December 2026:

- Homepage counts: 793 meals, 992 ingredients, 793 images.
- Ingredient list endpoint returned 992 names, including `Chicken`, `Basmati Rice`, `Olive Oil`.
- Spicy Arrabiata Penne: usable measures such as `1 pound`, `1/4 cup`, `3 cloves`, plus `1 tin` and `sprinkling`.
- Teriyaki Chicken Casserole: `2` chicken breasts, `1 (12 oz.)` stir-fry vegetables.
- Bread omelette: instructions are only `Make and enjoy`; measures are bare numbers (`2`, `2`, `0.5`).
- French Omelette and several chicken recipes cite BBC Good Food or other publisher URLs in `strSource`.

Ingredient names are catalog-friendly. Quantity matching is not automatic: measures need parsing, unit cleanup, and a human check before cook-now can require “enough.”

**Free tier and launch cost.** Test key `1` is for development and education. FAQ: no usage limits. Public docs say a production or supporter key is needed to ship, and free list endpoints are limited compared with supporter access. Homepage advertises a $10 lifetime upgrade; the API guide says £10 lifetime; the FAQ says commercial apps should join a commercial Patreon tier. The FAQ still names Patreon while other current pages link to PayPal. Budget a one-time supporter payment and confirm the commercial position in writing before a public launch. After import, ongoing API cost for the starter library can be near zero.

**How to use it.** Fetch through the official JSON API only. Curate 50–100 everyday meals. Parse measures into quantity + unit. Map ingredient names onto the FridgeQuest catalog. Store the curated records. Show attribution. Prefer records with complete instructions and clear rights.

### Spoonacular

**License blocker.** Terms last updated 16 April 2026: do not copy or store API information, including derived, hashed, or transformed data. Indefinite storage is allowed only for recipe id, title, and image URL. Ingredients, instructions, and nutrition may not be stored. User-requested data may be cached for at most 1 hour, and the terms say that cache needs prior written permission. The pricing FAQ describes the 1-hour cache without repeating the written-permission clause. If API use stops, delete all data ever obtained.

**Attribution.** Credit the original recipe source the same way Spoonacular does: site name plus hyperlink. Free plan: backlink required. Paid plans: no Spoonacular backlink.

**Data quality.** Recipe information includes structured `extendedIngredients` with amount and unit. That is the best quantity shape among the big commercial APIs, and it still cannot be stored. Current food-api pages list 5,000+ recipes and 2,600+ ingredients. Image URLs can be kept; image files are not in the indefinite-storage exemption.

**Price.** Free $0, 50 points/day. Cook $29/mo, 1,500 points/day. A typical call is about 1 point plus a small per-result cost. Live display of a starter library would keep hitting the API and still could not satisfy the hosted-database requirement.

### Edamam

**License blocker.** API Terms revised 28 February 2023: copying or archiving Edamam Content without prior written consent is prohibited. Third-party content rules forbid scraping, building databases, or creating permanent copies. On termination, delete all Edamam Content. Recipe Search plan page: Basic caching is recipe ID and recipe name only. Core and Plus add protein, net carbs, total fat, and kcal, plus URI, title, and image, and saved data may be used only in the end user’s password-protected account. Automated collection to save API data is prohibited.

**Attribution.** Every plan requires the Edamam badge and a link to `http://developer.edamam.com`. Recipe provider names and links are also required. Omitting attribution is treated as breach of contract.

**Data quality.** Ingredient objects include food name, quantity, measure, gram weight, and food id. That would map well if storage were allowed. Web recipes omit cooking instructions and link out to the publisher. Instructions exist for Edamam-owned recipes on Enterprise Plus, and the FAQ says fully licensed recipes with instructions can be discussed as a data dump. That dump is a custom deal, not the public self-serve license.

**Price.** Enterprise Basic $9/mo, 10,000 calls, 10/min. Core $99. Plus $399. Free use is personal or not-for-profit.

### BigOven

**License blocker.** Terms: data may be presented only on a transactional basis. Caching or storing without advance written approval is a violation. Copies may not be kept longer than 30 minutes. Support article repeats the 30-minute cap.

**Attribution.** Recipe pages must show BigOven branding and links, including “Powered by BigOven.com”.

**Data quality.** 1,000,000+ recipes and 80,000+ photos. Nutrition starts at Bronze.

**Price.** Basic $99/mo with a 30-day free trial. Card required. Too expensive for a small launch even before the storage ban.

### fatsecret

**License blocker.** Terms: Content not explicitly storable indefinitely must be removed or re-requested within 24 hours. Recipe get v2 lists storable values as `recipe_id`, `food_id`, and `serving_id` only. Recipe name, ingredients, directions, and images are not on that list. Premier and Premier Free advertise custom caching permissions, which would need a written agreement.

**Attribution.** Basic and Premier Free require the fatsecret badge or snippet wherever content is shown.

**Data quality.** Recipe records include servings, times, images, directions, nutrition, and ingredients with units and amounts. Recipes appear on Premier editions. Basic is a food database without the recipe library.

**Price.** Basic free, 5,000 calls/day. Premier Free for eligible startups. Premier price on request. Default terms still block a permanent starter library.

### API Ninjas

**Storage.** Pricing table: data caching/storing is No on Free and Developer, Yes on Business, Professional, and Enterprise. Terms updated 23 December 2026: commercial use of Output is allowed only while a commercial plan is active; when it ends, stop displaying or using Output immediately. Do not white-label Output as your own data source. Do not build a competing database.

**Data quality.** Docs: ingredients as `name`, `quantity`, and `unit`, plus instruction steps and nutrition on premium. The public demo for lentil soup still has preparation packed into names and at least one line without a shown quantity. Recipe images are not documented on that page.

**Price.** Free $0, 3,000 calls, evaluation only. Developer $39/mo, commercial use, no storage. Business $99/mo, storage allowed. For 50–100 recipes, Business is the first usable plan, and the library would still depend on keeping that subscription if Output must remain displayable.

### Foodashi

**Storage.** License updated 23 December 2026: storing fetched recipes in our database is allowed, with a 30-day refresh before display. On termination, stop using the data and delete cached copies within 30 days. Systematic catalogue extraction is forbidden.

**Attribution and disclosure.** Paid plans need open-data credits. Recipes and images are AI-generated and must be labeled as such. The license page says business registration is still in progress and that paid service should wait until provider details are published.

**Data quality.** Structured quantities, gram weights, and numbered steps. The vendor’s own license warns of wrong ingredients, unsafe methods, and fabricated text.

**Price.** Starter $9/mo plus tax for the full catalogue and commercial use. Cheap, but the 30-day refresh and AI disclosure fight a curated, durable starter library.

### Tiny Plates

**License blocker for this product.** Terms forbid systematically copying the index to build your own database. Caching is for recipes users request, with a TTL; keeping cached recipes forever is discouraged. Images need publisher permission. Recipes are gathered from public pages, and the vendor does not promise they are free of others’ rights.

**Data quality.** Parsed quantities and canonical ingredient ids are strong. That quality does not overcome the storage and rights terms.

**Price.** Free 50/day. Personal $5/mo. Business $20/mo.

### Tasty on RapidAPI

RapidAPI’s marketplace terms leave API-specific rights between consumer and provider. The Tasty listing is published by Api Dojo. Pricing and overview pages timed out during this research. Search snippets showed 500 free requests/month and Pro at $10/mo. No published storage grant was found. Skip it.

## License blockers, short list

These published terms rule a candidate out for FridgeQuest’s stored starter library:

1. **Spoonacular** — cannot store ingredients, instructions, or nutrition.
2. **Edamam** — cannot archive recipe content; Basic may keep only id and name; web recipes have no instructions.
3. **BigOven** — 30-minute cache; storing is a violation without written approval.
4. **fatsecret** — 24-hour limit except ids; recipe bodies are not storable on the default license.
5. **Tiny Plates** — cannot copy the index into our own database; cache must expire.
6. **Foodashi** — 30-day refresh and deletion after the plan ends; AI-generated recipes. Usable only as a live, refreshed feed, which this product already rejected.
7. **API Ninjas** — storage starts at $99/mo, and Output use must stop when the plan ends.

TheMealDB is the remaining realistic API whose terms allow storing and modifying API content for a curated library. That permission does not extend to third-party publisher recipes, and public release needs supporter access. See [`themealdb-rights.md`](themealdb-rights.md).

## Sources

Read 27 December 2026.

- Spoonacular terms: https://spoonacular.com/food-api/terms
- Spoonacular pricing: https://spoonacular.com/food-api/pricing
- Spoonacular food API overview: https://spoonacular.com/food-api/
- Spoonacular recipe docs (legacy 360,000 figure): https://spoonacular.com/api/docs/recipes-api
- Spoonacular image docs: https://spoonacular.com/food-api/docs
- Edamam Recipe Search plans and caching: https://developer.edamam.com/edamam-recipe-api
- Edamam API terms: https://www.edamam.com/terms/api/
- Edamam FAQ: https://developer.edamam.com/api/faq
- Edamam Recipe Search docs: https://developer.edamam.com/edamam-docs-recipe-api
- TheMealDB homepage: https://www.themealdb.com/
- TheMealDB FAQ: https://www.themealdb.com/faq.php
- TheMealDB terms: https://www.themealdb.com/terms_of_use.php
- TheMealDB API guide: https://www.themealdb.com/docs_api_guide.php
- TheMealDB API page: https://www.themealdb.com/api.php
- TheMealDB agent guide: https://www.themealdb.com/AGENTS.md
- TheMealDB sample meal: https://www.themealdb.com/api/json/v1/1/lookup.php?i=52772
- TheMealDB ingredient list: https://www.themealdb.com/api/json/v1/1/list.php?i=list
- BigOven terms: https://api.bigoven.com/documentation/termsofuse
- BigOven pricing: https://api.bigoven.com/documentation/fee-structure
- BigOven cache support article: https://support.bigoven.com/hc/en-us/articles/207877466-Am-I-allowed-to-store-cache-API-data
- fatsecret editions: https://platform.fatsecret.com/api-editions
- fatsecret terms: https://platform.fatsecret.com/terms
- fatsecret recipe get: https://platform.fatsecret.com/docs/v2/recipe.get
- fatsecret attribution: https://platform.fatsecret.com/attribution
- API Ninjas pricing: https://api-ninjas.com/pricing
- API Ninjas recipe API: https://api-ninjas.com/api/recipe
- API Ninjas terms: https://api-ninjas.com/tos
- Foodashi pricing: https://foodashi.com/pricing/
- Foodashi license: https://foodashi.com/api-license-agreement/
- Foodashi recipe docs: https://foodashi.com/api-recipe-documentation/
- Tiny Plates terms: https://www.tinyplates.dev/terms
- Tiny Plates pricing: https://www.tinyplates.dev/pricing
- RapidAPI terms: https://rapidapi.com/page/terms
- Tasty RapidAPI pricing (search snippet; page fetch timed out): https://rapidapi.com/apidojo/api/tasty/pricing
