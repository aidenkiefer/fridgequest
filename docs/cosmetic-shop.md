# Crumbs, cosmetics, and the weekly shop

Crumbs are an earned cosmetic currency. Cooking, sharing meals with friends, finishing quests or challenges, and keeping a streak should create a steady sense of progress. Use Crumbs for expressions of taste and creativity, with starter pieces within reach and standout pieces worth saving for.

## MVP look

Avatar creation focuses on physical appearance: a three-stop presentation slider, skin color, hair color, eye color, hairstyle, and expression. Color choices use food names only, such as Milk, Almond, Egg, Latte, Caramel, Chocolate, and Dark Chocolate for skin. Every chef wears the same starter clothes: a white apron and a white chef’s hat. Those clothes are not a shop item yet, and they are not chosen during MVP setup.

Each presentation stop offers three hairstyles and three expressions. The chef name is capped at 12 characters and shown on a name tag under the preview. Below the preview, five color squares set the name color, and a Personality toggle chooses Bold or Fancy lettering.

Saved profiles keep a matching hairstyle and expression. Older color keys map onto the food-named set. Older profiles without a name color or personality load as red and Bold. A name longer than 12 characters still loads; the name tag shows the first 12 characters, and saving asks the cook to shorten it. New chefs start in the white apron, white chef’s hat, and cream kitchen. Owned shop cosmetics can replace those pieces.

A handheld spatula is an idea for a future avatar creation pass. It is not part of the current chef look.

## Current app and pilot status

The first live version pays for four recurring quests and offers four rotating cosmetics a week. The expanded design below is locally verified and is awaiting review and rollout. Campaign rewards are future design. [First shop](https://github.com/aidenkiefer/fridgequest/pull/91) · [Economy pilot](https://github.com/aidenkiefer/fridgequest/issues/124)

## First economy balance

These are pilot values. Use the activity examples to tune the economy with beta data, especially time to first purchase, how often players skip a rotation, how long they save for a premium item, and how quickly high earners run out of things to buy.

- A homemade meal logged via cooking earns 8 Crumbs for the first meal of the cook's day, 4 for the second, and 2 for the third. Further meals can still count toward an eligible objective. Meals recorded by consuming a ready-meal or leftover pantry lot earn 40% or 15% of that reward and contribute that fraction of a meal to cooking and rescue quests. Fractional Crumbs carry forward and combine into whole spendable Crumbs. The pantry type at consumption determines the meal's weight.
- Sharing one of that day's qualifying meals earns a single daily bonus of 3 Crumbs, scaled by meal type. A photo and the pixel dish both qualify. A private meal still earns the cooking rewards. Unposting, deleting, and reposting do not create additional awards.
- Daily and weekly quests retain their current 8, 10, 16, and 20 Crumb prizes. Weighted meal progress can be combined to finish a quest. A quest's completion prize is paid once in full. Eligibility for the existing quick-recipe quest still depends on recipe step timers.
- For earned streak milestones, each day with at least one homemade-equivalent counts. A 3-day milestone earns 8 Crumbs, and a 7-day milestone earns 20, each once per local ISO week. Rewards use verified completions recorded after the rollout. Existing logs still contribute to the visible profile streak, which also preserves credit for tagged cook-alongs. Paying for tagged cooks, streak grace, and travel adjustments need separate rules.
- Quests and streaks use the IANA time zone captured from the cook's first visit to Quests or the shop, or from a verified meal log. That calendar stays stable across devices so changing a clock or time zone cannot create a second payout window. The shop refreshes on Mondays at midnight in America/Chicago, including daylight saving time.

## Five weekly offers

Offer two common, two uncommon, and one rare piece each week. Each rarity has one price: common 30 Crumbs, uncommon 85, rare 170. A full week costs 400 Crumbs. Legendary pieces cost 375 and are sold in the [monthly set](#monthly-legendary-set) or won from [loot boxes](#loot-boxes). Purchased cosmetics remain in the closet even when their offers rotate out.

Within each rarity, the shop offers pieces it has never shown, then the ones it showed longest ago. Every piece gets a turn before any piece returns, and new art goes to the front of the line. With today's catalog, a full cycle takes 19 weeks for common, 44 for uncommon, and 27 for rare. The database records each week's offers, so adding a piece never changes the current shop.

| Example week | Activity used for the model | Earns | Affordable items from zero |
| --- | --- | ---: | --- |
| Light | Two homemade meals on separate days, one shared | 35 | 1 |
| Regular | Seven homemade meals across five consecutive days, three shared, two quick quests and both weekly quests | 161 | 3 |
| High | Three homemade meals daily, one share each day, every quest and both streak milestones | 309 | 4 |

The table uses the cheapest available picks. Players may save across weeks, buy a rare piece sooner, open a loot box, or keep their Crumbs.

## Rarity

Aiden set these four levels on 2026-12-30. Rarity describes how much design a piece carries. It never changes pantry stock, recipes, timers, or rewards.

| Rarity | What earns it | Example |
| --- | --- | --- |
| Common | Solid colors | Denim Kitchen Overalls |
| Uncommon | A simple repeating pattern, such as gingham, dots, or stripes | Gingham Knotted Kerchief |
| Rare | A themed pattern or an ornament | Watermelon Mushroom Cap |
| Legendary | Placed artwork with a matching ornament, usually on a special shape | Midnight Snack Mushroom Cap |

A shape alone does not raise the rarity, so new shapes can also come in common and uncommon versions. Prices are set separately in the shop catalog.

## Monthly legendary set

Aiden added this on 2026-12-30. Each calendar month the shop sells one matching legendary hat and apron at full price, 375 Crumbs each. The set changes at midnight on the first in America/Chicago. A regular week earns 161 Crumbs, so one piece takes a little over two weeks of saving.

The sets take turns from January 2027: Lava Forge, Deep Sea, Midnight Snack, Koi Pond, Honey Drip, then back to the start. Honey Drip also covers the last days of December 2026. New sets go first. The Pitmaster Apron stays in loot boxes until it has a legendary hat to match. Add a set with a row in `private.legendary_sets`.

## Loot boxes

Aiden set the price and chances on 2026-12-30. The shop sells one box a week, and the boxes take turns.

- A box costs 100 Crumbs and holds one piece: 25% common, 55% uncommon, 12.5% rare, 7.5% legendary. Every piece of the rolled rarity is equally likely. At shop prices, the average prize is worth about 104 Crumbs; keep it between 100 and 115.
- A box can be opened at once or bought and saved. Saved boxes wait unopened in the profile inventory and open for free, with the pool and chances they were sold with, even after the box leaves the shop.
- The shop lists every chance and every piece before anyone pays. Keep boxes funded solely by earned Crumbs.
- A duplicate becomes a spare.
- The server rolls the prize and records each opening. Retrying a failed request returns the same prize without paying twice.
- A pool that changes gets a new ID, such as `garden-2`, and the old one is retired. The shop skips a box whose chances do not add up or that is missing a rarity.

| Box | Colors | Common | Uncommon | Rare | Legendary |
| --- | --- | ---: | ---: | ---: | ---: |
| Strawberry Box | Reds and pinks | 7 | 16 | 7 | 2 |
| Lemon Box | Yellows and oranges | 8 | 12 | 6 | 2 |
| Garden Box | Greens and teals | 6 | 19 | 4 | 1 |
| Blueberry Box | Blues, purples, and steel | 8 | 21 | 5 | 5 |
| Cocoa and Cream Box | Browns, creams, and charcoal | 9 | 20 | 5 | 1 |
| **All** | | **38** | **88** | **27** | **11** |

Each piece is in exactly one box. The next art should add legendary pieces to Garden and Cocoa and Cream, and rare pieces to Garden.

Ideas for later boxes: matching hat and apron sets, meals of the day (Breakfast, Picnic, Midnight Snack), seasons and holidays, hats only or aprons only, and a pricier Golden Box without commons.

## Inventory and gifting

- The profile shows an inventory grid: unopened loot boxes first, then every owned piece from rarest to starter clothes. Tapping a piece previews it on the chef and can wear it. Any piece or box there can be sent as a gift.
- Cosmetics have stable IDs, slots, rarity, and a distribution channel. Ownership tracks quantity by item and player. Direct purchases grant an unlock once.
- Aiden widened gifting on 2026-12-30. A cook can send any piece except starter clothes, including their only copy, or any unopened loot box to a current friend. It leaves the sender's inventory at once and waits in the friend's gift inbox (`/profile/inbox`) until they claim it. Giving away a worn last copy puts the starter piece back on. Home and the profile show how many gifts are waiting.
- An unclaimed gift is never lost. It returns when the sender takes it back, when the friendship ends or either cook blocks the other, or when the friend's account is deleted. A claimed gift stays with the friend. Two-way trading can follow if beta players want it. Exchanges would need both players to confirm the same offer and the server to move both items together.
- Crumbs can also buy items that show up in ordinary play. Start with wall or tile treatments, counter props such as a kettle or plant, and meal-log frames or stickers. Those have recurring value to players besides dressing their avatar. Kitchen tools purchased as cosmetics should have no effect on pantry stock, recipe access, timers, or rewards.

## Pilot verification and rollout

The wallet records activity with source and event keys. Existing balances are carried forward as opening credits, and existing unlocks receive one copy each. Credits, debits, inventory changes, and their receipts are transactional. The launch path is the shop and closet, meal logging from Cooking or Pantry, and recent activity under Quests. Stage the database changes and client together. Keep crate content and campaign or seasonal rewards separate from this rollout.

See [Cosmetic art production](cosmetic-art-production.md) for the rendering contract, generation queue, and review steps.
