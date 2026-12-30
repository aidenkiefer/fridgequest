# Crumbs, cosmetics, and the weekly shop

Crumbs are an earned cosmetic currency. Cooking, sharing meals with friends, finishing quests or challenges, and keeping a streak should create a steady sense of progress. Use Crumbs for expressions of taste and creativity, with starter pieces within reach and standout pieces worth saving for.

## MVP look

Avatar creation focuses on physical appearance: a three-stop presentation slider, skin color, hair color, eye color, hairstyle, and expression. Color choices use food names only, such as Milk, Almond, Egg, Latte, Caramel, Chocolate, and Dark Chocolate for skin. Every chef wears the same starter clothes: a white apron and a white chef’s hat. Those clothes are not a shop item yet, and they are not chosen during MVP setup.

Each presentation stop offers three hairstyles and three expressions. The chef name is capped at 12 characters and shown on a name tag under the preview. Below the preview, five color squares set the name color, and a Personality toggle chooses Bold or Fancy lettering.

Saved profiles keep a matching hairstyle and expression. Older color keys map onto the food-named set. Older profiles without a name color or personality load as red and Bold. A name longer than 12 characters still loads; the name tag shows the first 12 characters, and saving asks the cook to shorten it. New chefs start in the white apron, white chef’s hat, and cream kitchen. Owned shop cosmetics can replace those pieces.

A handheld spatula is an idea for a future avatar creation pass. It is not part of the current chef look.

## Current app and pilot status

The first live version pays for four recurring quests and offers four rotating cosmetics a week. The expanded design below is locally verified and is awaiting review and rollout. Crate pools stay empty and campaign rewards are future design. [First shop](https://github.com/aidenkiefer/fridgequest/pull/91) · [Economy pilot](https://github.com/aidenkiefer/fridgequest/issues/124)

## First economy balance

These are pilot values. Use the activity examples to tune the economy with beta data, especially time to first purchase, how often players skip a rotation, how long they save for a premium item, and how quickly high earners run out of things to buy.

- A homemade meal logged via cooking earns 8 Crumbs for the first meal of the cook's day, 4 for the second, and 2 for the third. Further meals can still count toward an eligible objective. Meals recorded by consuming a ready-meal or leftover pantry lot earn 40% or 15% of that reward and contribute that fraction of a meal to cooking and rescue quests. Fractional Crumbs carry forward and combine into whole spendable Crumbs. The pantry type at consumption determines the meal's weight.
- Sharing one of that day's qualifying meals earns a single daily bonus of 3 Crumbs, scaled by meal type. A photo and the pixel dish both qualify. A private meal still earns the cooking rewards. Unposting, deleting, and reposting do not create additional awards.
- Daily and weekly quests retain their current 8, 10, 16, and 20 Crumb prizes. Weighted meal progress can be combined to finish a quest. A quest's completion prize is paid once in full. Eligibility for the existing quick-recipe quest still depends on recipe step timers.
- For earned streak milestones, each day with at least one homemade-equivalent counts. A 3-day milestone earns 8 Crumbs, and a 7-day milestone earns 20, each once per local ISO week. Rewards use verified completions recorded after the rollout. Existing logs still contribute to the visible profile streak, which also preserves credit for tagged cook-alongs. Paying for tagged cooks, streak grace, and travel adjustments need separate rules.
- Quests and streaks use the IANA time zone captured from the cook's first visit to Quests or the shop, or from a verified meal log. That calendar stays stable across devices so changing a clock or time zone cannot create a second payout window. The shop refreshes on Mondays at midnight in America/Chicago, including daylight saving time.

## Six weekly offers

Offer two common, two uncommon, one rare, and one legendary piece each week. Common pieces cost 35 Crumbs, uncommon 55 or 65, rare 85, and legendary 130. The entry pieces are straightforward, the middle tiers add richer silhouettes or patterns, and the top tiers give players a saving goal. Every fully stocked rotation costs 405 Crumbs. Purchased cosmetics remain in the closet even when their offers rotate out.

| Example week | Activity used for the model | Earns | Affordable items from zero |
| --- | --- | ---: | --- |
| Light | Two homemade meals on separate days, one shared | 35 | 1 |
| Regular | Seven homemade meals across five consecutive days, three shared, two quick quests and both weekly quests | 161 | 3 |
| High | Three homemade meals daily, one share each day, every quest and both streak milestones | 309 | 5 |

The table uses the cheapest available picks. Players may save across weeks, buy a premium piece sooner, or keep their Crumbs. The first cosmetics batch brings the shop to 34 common and 78 rare pieces, against four uncommon and two legendary, so the next art should fill those two. At one rare offer a week, a full pass through the rare pieces takes 78 weeks. Pieces rotate in a fixed shuffled order, and every piece gets a turn before any repeats.

## Rarity

Aiden set these four levels on 2026-12-30. Rarity describes how much design a piece carries. It never changes pantry stock, recipes, timers, or rewards.

| Rarity | What earns it | Example |
| --- | --- | --- |
| Common | Solid colors | Denim Kitchen Overalls |
| Uncommon | A simple repeating pattern, such as gingham, dots, or stripes | Gingham Knotted Kerchief |
| Rare | A themed pattern or an ornament | Watermelon Mushroom Cap |
| Legendary | Placed artwork with a matching ornament, usually on a special shape | Midnight Snack Mushroom Cap |

A shape alone does not raise the rarity, so new shapes can also come in common and uncommon versions. Prices are set separately in the shop catalog.

## Inventory, gifting, and crates

- Cosmetics have stable IDs, slots, rarity, and a distribution channel. Ownership tracks quantity by item and player. Direct purchases grant an unlock once. Equipped items remain owned when a spare is gifted.
- Gifting is a direct transfer of one surplus copy to a current mutual friend. Blocked players cannot gift each other. The database records the transfer and keeps one copy with the sender. Two-way trading can follow if beta players want it. Exchanges would need both players to confirm the same offer and the server to move both items together.
- Mystery crates have server-side weighted pools and a recorded opening receipt. Launch starts with an empty pool and no purchase UI. Before enabling a crate, approve its price, exclusive art, item-level odds, duplicate treatment, and acquisition policy. A suggested first tier mix is 65% common, 25% uncommon, 8% rare, and 2% legendary; that is a design input, not a live configuration. Show individual odds and duplicate behavior before spending. Publish each changed pool as a new ID. Keep crates funded solely by earned Crumbs.
- Crumbs can also buy items that show up in ordinary play. Start with wall or tile treatments, counter props such as a kettle or plant, and meal-log frames or stickers. Those have recurring value to players besides dressing their avatar. Kitchen tools purchased as cosmetics should have no effect on pantry stock, recipe access, timers, or rewards.

## Pilot verification and rollout

The wallet records activity with source and event keys. Existing balances are carried forward as opening credits, and existing unlocks receive one copy each. Credits, debits, inventory changes, and their receipts are transactional. The launch path is the shop and closet, meal logging from Cooking or Pantry, and recent activity under Quests. Stage the database changes and client together. Keep crate content and campaign or seasonal rewards separate from this rollout.

See [Cosmetic art production](cosmetic-art-production.md) for the rendering contract, generation queue, and review steps.
