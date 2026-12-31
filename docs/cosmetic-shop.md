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
- Daily and weekly quests started at 8, 10, 16, and 20 Crumbs. An admin can now change any [quest](quests.md) and its reward. Weighted meal progress can be combined to finish a quest. A quest's completion prize is paid once in full. Eligibility for the existing quick-recipe quest still depends on recipe step timers.
- For earned streak milestones, each day with at least one homemade-equivalent counts. A 3-day milestone earns 8 Crumbs, and a 7-day milestone earns 20, each once per local ISO week. Rewards use verified completions recorded after the rollout. Existing logs still contribute to the visible profile streak, which also preserves credit for tagged cook-alongs. Paying for tagged cooks, streak grace, and travel adjustments need separate rules.
- Quests and streaks use the IANA time zone captured from the cook's first visit to Quests or the shop, or from a verified meal log. That calendar stays stable across devices so changing a clock or time zone cannot create a second payout window. The shop refreshes on Mondays at midnight in America/Chicago, including daylight saving time.

### Balance notes to watch

Nothing here needs a change yet. Check these against real play before adding pieces or moving odds.

- **Lookalike Commons.** Four pocket-apron and fruit-hat shapes (Stitch Pocket, Market Pocket, Apple Hat, and Little Lemon Beret) make up 96 of the 169 Commons, in the same 24 cloths. Aiden chose on 2026-12-30 to leave them. Watch whether players see a new color as a new piece or as a duplicate.
- **Commons are crowded and Uncommons are not.** Commons are 41% of the pieces but 25% of box pulls, so one exact Common is about as hard to pull as one exact Legendary. Uncommons are 55% of pulls from 35% of the pieces and cause about 70% of duplicates. Recycling is the answer for now. Prefer it to drawing more of either.
- **Recycling as a shortcut.** A Legendary takes 5 Rares, 15 Uncommons, or 45 Commons. At shop prices that is 850, 1,275, or 1,350 Crumbs against 375 to buy one, so it pays off only with pieces a player doesn't want. Watch how fast steady box buyers reach Legendaries, and how often the prize is a duplicate.
- **Legendary duplicates.** They can be gifted, or saved up three at a time for a [Shiny](#shinies). Three of one exact Legendary is a long wait from boxes alone, so watch whether anyone gets there without buying the monthly set again.

## Six weekly offers

Offer a hat and an apron of each rarity every week: two common, two uncommon, and two rare pieces. Each rarity has one price: common 30 Crumbs, uncommon 85, rare 170. A full week costs 570 Crumbs. Legendary pieces cost 375 and are sold in the [monthly set](#monthly-legendary-set) or won from [loot boxes](#loot-boxes). Purchased cosmetics remain in the inventory even when their offers rotate out.

The shop never sells a piece that either of this week's loot boxes can hold, so nobody saves up for a piece and then pulls it from the box. Aiden asked for both rules on 2026-12-30. Kitchen backgrounds are [quest prizes](#kitchen-backgrounds) only.

Within each pair, the shop offers pieces it has never shown, then the ones it showed longest ago. New art goes to the front of the line. With today's catalog, a full cycle takes about 85 weeks for common, 73 for uncommon, and 27 for rare. The database records each week's offers, so adding a piece never changes the current shop.

A week never has more than two pieces of the same shape, across all rarities. Aiden asked for this on 2026-12-30 after a week with four apple hats. Pieces that look alike from a distance count as one shape, such as the Stitch Pocket and Market Pocket aprons. Each piece's shape is in `cosmetics.shape`, and a new piece must set it. A piece whose shape is already full waits for a later week.

Six everyday shapes were added the same day, each in four solid colors and six patterns: Bucket Hat, Picnic Boater, Cat Ear Cap, Chef Coat, Wrap Apron, and Sweater Vest.

The summer set came next: Tropical Shirts in four prints (uncommon), and four rares, the Duck Ring, Six-Pack Apron, Coconut Top and Snorkel Set. Every chef wears the same art.

| Example week | Activity used for the model | Earns | Affordable items from zero |
| --- | --- | ---: | --- |
| Light | Two homemade meals on separate days, one shared | 35 | 1 |
| Regular | Seven homemade meals across five consecutive days, three shared, two quick quests and both weekly quests | 161 | 3 |
| High | Three homemade meals daily, one share each day, every quest and both streak milestones | 309 | 4 |

The table uses the cheapest available picks. Players may save across weeks, buy a rare piece sooner, open a loot box, or keep their Crumbs.

An admin can replace the weekly offers, the loot box, or the legendary set from the [admin dashboard](admin-dashboard.md). Those picks apply only to the current week or month. The reset times stay put, and the rotation keeps its own history and later weeks as if nothing changed.

## Kitchen backgrounds

Aiden took backgrounds out of the shop and the loot boxes on 2026-12-30. They are the prize of a weekly quest, "Try 2 new recipes this week". A recipe counts the first time a cook ever finishes it, and the second one in a week wins a random background they do not have yet. Once they have all ten, they win a spare to gift. The quest pays no Crumbs.

There are ten: Butter tile, Mint check, Berry kitchen, Night pantry, Diner checkerboard, Teal subway tile, Terracotta hexagons, Painted tile, Lemon grove, and Cozy cabin. Every cook starts with Cream kitchen. `src/lib/quests/kitchen-wall.ts` draws them the same way everywhere they appear.

## Rarity

Aiden set the first four levels on 2026-12-30 and added Shiny on 2026-12-31. Rarity describes how much design a piece carries. It never changes pantry stock, recipes, timers, or rewards.

| Rarity | What earns it | Example |
| --- | --- | --- |
| Common | A plain color or a repeating pattern | Sky Gingham Apple Hat |
| Uncommon | A theme, such as a job, an animal, or a printed picture | Fry Cook’s Uniform |
| Rare | A special shape or a detailed full costume | Gingerbread House Hat |
| Legendary | A showpiece: ornate, with something in hand or towering on top, and it moves | Candy Castle Crown |
| Shiny | A Legendary in one of its five other colors, made only by [recycling](#shinies) | Shark Bite Hood (Abyss) |

Prices are set separately in the shop catalog.

## Monthly legendary set

Aiden added this on 2026-12-30. Each calendar month the shop sells one matching legendary hat and apron at full price, 375 Crumbs each. The set changes at midnight on the first in America/Chicago. A regular week earns 161 Crumbs, so one piece takes a little over two weeks of saving.

The sets take turns from January 2027: Lava Forge, Deep Sea, Midnight Snack, Koi Pond, Honey Drip, then back to the start. Honey Drip also covers the last days of December 2026. New sets go first. The Pitmaster Apron stays in loot boxes until it has a legendary hat to match. Add a set with a row in `private.legendary_sets`.

## Loot boxes

Aiden set the price and chances on 2026-12-30. The shop sells two boxes a week. Twelve [themed boxes](loot-box-themes.md) take turns, so each comes back every six weeks.

- A box costs 100 Crumbs and holds one piece: 25% common, 55% uncommon, 12.5% rare, 7.5% legendary. Every piece of the rolled rarity is equally likely. At shop prices, the average prize is worth about 104 Crumbs; keep it between 100 and 115.
- Those are the standard odds. Only boxes that an admin sends can have others, from an [odds template](admin-dashboard.md#odds-templates).
- The shop only sells boxes. A bought box waits unopened in the profile inventory, to open or send to a friend. It keeps the pool and chances it was sold with, even after the box leaves the shop. A gifted or traded box keeps them too.
- Aiden removed the odds and the list of pieces from the shop on 2026-12-30 to keep it simple. Show them again before any box can be bought with real money. Keep boxes funded solely by earned Crumbs.
- A duplicate becomes a spare.
- Opening takes two taps. The first dims the whole screen and the box rattles until a second tap anywhere, which rolls the prize. The back arrow before then keeps the box. With reduced motion, one tap opens it.
- The server rolls the prize and records each opening. Retrying a failed request returns the same prize without paying twice.
- A pool that changes gets a new ID, such as `garden-2`, and the old one is retired. The shop skips a box whose chances do not add up or that is missing a rarity.

Each hat and apron is in exactly one box on sale. The [contents list](loot-box-contents.md) has every piece. The weeks pair Castle with Beach Day, Outer Space with Breakfast, Laboratory with Jungle, Haunted Kitchen with Sweet Tooth, Ancient Kingdoms with Deep Sea, and Mystic with Odd Jobs.

The themed boxes replaced five boxes grouped by color. Color boxes that players saved still open with their own pools.

## Recycling

Aiden asked for recycling on 2026-12-30, so that duplicates turn into something instead of the catalog growing to avoid them. "Recycle pieces" is under the profile inventory.

| Goes in | Comes out |
| --- | --- |
| 3 Commons | 1 Uncommon |
| 3 Uncommons | 1 Rare |
| 5 Rares | 1 Legendary |
| 3 of the same Legendary | 1 Shiny of it, in a color the player picks |

- Pieces are dragged into the slots, or tapped. The first piece sets the rarity, and every other rarity is greyed out. A Rare opens two more slots.
- Each use takes one copy, so a stack of three duplicates fills three slots and the rest of the stack stays.
- The prize is a random hat or apron of the next rarity, all equally likely. It can be one the player already has.
- Starter clothes and Shinies can't be recycled. A kitchen background can go in as an Uncommon but is never a prize, because backgrounds come from a quest.
- A last copy can be recycled. If the chef is wearing it, the page says so first, and the chef goes back to the starter piece.
- The server checks the pieces, rolls the prize, and records each recycle. Retrying a failed request returns the same prize and uses nothing more.

### Shinies

Aiden asked for Shinies on 2026-12-31. Shiny is a rarity above Legendary. Each of the 48 Legendaries has five Shiny colors, and a hat and apron that match have matching colors.

- The three copies must be the same Legendary. Recycling them opens a color picker, and nothing is used up until the player confirms a color, so closing it loses nothing.
- Recycling is the only way to make a Shiny. They are never in the shop, a box, or a random prize, and an admin can't put one in the shop or a quest. Players can gift and trade them.
- Each Shiny is its own piece, with an id like `shark-bite-hood-shiny-abyss`. Players own these ids, so never rename one. In a trade it is worth three Legendaries.
- The art is the Legendary with some colors swapped, still and moving. `src/lib/profile/shiny-art.ts` has the swaps, and `art-source/chef-template/shiny-rows.mjs` writes the database rows from it.
- A Shiny tile has an orange glowing frame, its own backdrop and two sparkles in the top right corner. The frame, mark and label are in `src/components/shop/shiny.module.css`; the backdrop and mark come from `art-source/ui-kit`.

## Inventory and gifting

- The profile shows an inventory grid: unopened loot boxes first, then every owned piece from rarest to starter clothes. Tapping a piece previews it on the chef and can wear it. Any piece or box there can be sent as a gift.
- Cosmetics have stable IDs, slots, rarity, and a distribution channel. Ownership tracks quantity by item and player. Direct purchases grant an unlock once.
- Aiden widened gifting on 2026-12-30. A cook can send any piece except starter clothes, including their only copy, or any unopened loot box to a current friend. It leaves the sender's inventory at once and waits in the friend's gift inbox (`/profile/inbox`) until they claim it. Giving away a worn last copy puts the starter piece back on. Home and the profile show how many gifts are waiting.
- An unclaimed gift is never lost. It returns when the sender takes it back, when the friendship ends or either cook blocks the other, or when the friend's account is deleted. A claimed gift stays with the friend. Two-way trading can follow if beta players want it. Exchanges would need both players to confirm the same offer and the server to move both items together.
- Crumbs can also buy items that show up in ordinary play. Start with wall or tile treatments, counter props such as a kettle or plant, and meal-log frames or stickers. Those have recurring value to players besides dressing their avatar. Kitchen tools purchased as cosmetics should have no effect on pantry stock, recipe access, timers, or rewards.

## Pilot verification and rollout

The wallet records activity with source and event keys. Existing balances are carried forward as opening credits, and existing unlocks receive one copy each. Credits, debits, inventory changes, and their receipts are transactional. The launch path is the shop and closet, meal logging from Cooking or Pantry, and recent activity under Quests. Stage the database changes and client together. Keep crate content and campaign or seasonal rewards separate from this rollout.

See [Cosmetic art production](cosmetic-art-production.md) for the rendering contract, generation queue, and review steps.
