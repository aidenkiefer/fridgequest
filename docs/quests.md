# Quests

Aiden asked for quests that an admin can manage on 2026-12-31. Each quest is a row in `private.quests`, edited from the [admin dashboard](admin-dashboard.md) at `/admin/quests`. Players never claim anything: a quest pays the moment it is finished.

## Shapes

A quest is a shape with its blanks filled in. Shapes are fixed in code because the database has to check each one.

| Shape | What counts |
| --- | --- |
| Cook __ meals | Every cooked recipe. A ready meal adds 0.4 and a leftover 0.15. |
| Cook __ meals in under __ minutes | Step timers that add up to that or less. A recipe with no timers never counts. |
| Cook __ meals with __ or more ingredients | Different ingredients in the recipe |
| Cook __ meals with a __ flavor | A flavor score of 3 or more out of 5. A recipe without its own scores takes the strongest of its ingredients. |
| Cook __ meals with __ | Recipes that use one chosen ingredient |
| Cook one recipe __ times | One starter recipe, or a player's own version of it |
| Cook on __ different days | Days with at least one cooked recipe. Weekly or special only. |
| Try __ new recipes | The first time a player ever cooks a recipe |
| Use __ expiring items | Pantry items cooked with 3 days or less to go. Each counts once. |
| Share __ meals with friends | The first time each meal is shared |
| Add __ new friends | Accepted requests, for both players. The same pair never counts twice, even after unfriending. |
| Trade with __ friends | Finished trades, one for each different friend in a period |

Friendships and shared meals from before this feature count as already used.

To add a shape:

1. Add it to `src/lib/quests/shapes.ts` with its title, picture, and Crumbs for one step.
2. In a migration, add it to the `shape` and `quest_detail` checks on `private.quests`. Then add a case to `private.meal_quest_amount`, or a trigger that calls `private.advance_quests` if it isn't about a cooked recipe.

## How often, who, and what

- **Daily** (green), **weekly** (blue), and **special** (light purple, once per player). Any of them can have a first and last day. Days follow each player's own calendar.
- **Everyone**, including players who join later, or a list of chosen players. Visitors who haven't signed in see only the quests for everyone.
- **One reward:** Crumbs, a loot box, a cosmetic, or a random background. Starter clothes and retired boxes can't be rewards.
- A finished special stays on the board for a day and then makes room.

## Edits are live at once

- **Unfinished:** the quest changes under the player, and their progress stays. If a lower target is already met, it pays the next time they open their quests.
- **Finished:** nothing changes. The player keeps what they earned, and is not paid again until the next day or week.
- **Off and on again:** progress is kept, and nobody is paid twice for the same period.
- **Changing the numbers in a goal**, such as sweet to spicy, keeps progress made under the old one.
- **Changing daily to weekly** starts progress over, because progress is stored by period. Someone paid for the day can earn the weekly one too.
- **The shape can't change** after a quest is made. Three meals can't become three friends.
- **Deleting** works only while nobody has started the quest. After that it is part of someone's Crumb activity, so turn it off.
- A finished special can't be done again. Make a new quest to run it again.

## Suggested rewards

The form suggests Crumbs for each goal, and the reward follows the suggestion until someone types a number. The suggestion is only a guide.

1. One step has a base value: 8 for a cooked meal, 10 for a day of cooking, 13 for an expiring item, 14 for a new recipe, 5 for a share, 20 for a new friend, 10 for a trade.
2. A goal about the recipe adds 2 Crumbs each time the number of starter recipes that fit halves. The form shows that number.
3. More steps are worth less each when there is a week for them (steps to the power of 0.63). In a daily quest every step is worth full price.

The numbers were set so the first four Crumb quests come out at the 8, 10, 16, and 20 they already paid.

| Goal | Recipes that fit | Suggested | Difficulty |
| --- | --- | ---: | --- |
| Cook a meal today | | 8 | Easy |
| Cook a meal in under 20 minutes today | 60 of 124 | 10 | Easy |
| Cook a spicy meal this week | 36 of 124 | 12 | Medium |
| Cook 3 meals this week | | 16 | Medium |
| Use 2 expiring items this week | | 20 | Medium |
| Add a new friend | | 20 | Medium |
| Cook one chosen recipe | 1 of 124 | 22 | Medium |
| Cook 3 meals today | | 24 | Medium |
| Cook 3 sour meals this week | 23 of 124 | 26 | Hard |
| Cook on 5 different days this week | | 28 | Hard |

For scale, a regular week earns about 161 Crumbs and a loot box costs 100. The page shows the most that the live quests for everyone can pay in a week, which was 162 at the start. That is a ceiling for someone who finishes every quest every day. These values are a first draft to adjust once people play.

## Later

- A rotation that picks each day's or week's quests from a pool.
- A combination of Crumbs and an item in one quest. Aiden chose one reward for now.
- The [weekly featured dish](https://github.com/aidenkiefer/fridgequest/issues/126) can be a special with "Cook one recipe" and an end date.
