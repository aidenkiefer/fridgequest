# Admin dashboard

Aiden asked for this on 2026-12-30, mainly for QA. Admins reach `/admin` from a button on Home. Everyone else sees no button, and the address shows the same page as a wrong one.

## Who is an admin

Admins are rows in `private.admins`. No client can read or change that table, and the dashboard cannot either. Every admin function in the database checks it, so hiding the button is not what keeps players out. To add or remove someone, run this in the Supabase SQL editor:

```sql
insert into private.admins (user_id) select id from auth.users where email = 'cook@example.com';
delete from private.admins where user_id = (select id from auth.users where email = 'cook@example.com');
```

The flag is not on `profiles` because friends can read each other's profiles.

## What it does

| Page | What an admin can do |
| --- | --- |
| Users | See every account with its email, join date, last sign-in, and Crumbs. Add or remove Crumbs. The change appears in the player's own Crumb activity as "FridgeQuest adjustment", and a balance never goes below zero. |
| Loot boxes | Tap a box for "See contents", with the chance of every rarity and piece, "Change odds", or "Send to player". Make and edit [odds templates](#odds-templates). Retired versions are listed for their odds only. |
| Cosmetics | Every piece by rarity, with cost, shape, pattern, colors, legendary set, and the loot boxes that hold it. Any piece except starter clothes can be sent to a player. |
| Shop | Replace the live weekly offers (1 to 12 pieces), loot boxes (one or two), or legendary set, or go back to the automatic picks. See what the rotation takes next. |
| Quests | Make, edit, turn off, or delete quests: the goal, reward, who gets it, and when. The form suggests a reward for the goal. See [Quests](quests.md). |
| Reports | Read each waiting report with the reported content, and mark it reviewed. Removing content or an account still happens in Supabase. |

Colors come from the art and patterns from the piece's id. The database does not record either, and there are no tags yet.

## Gifts from FridgeQuest

An admin can send 1 to 50 copies of one thing to any player, including themselves. It arrives in the gift inbox from FridgeQuest as a single gift, needs no friendship, and costs nobody anything. Blocking and unfriending never affect it. A box that has been sent counts as sold, so a later change to its pool needs a new version.

## Shop picks

An admin's picks sit on top of the rotation, in `private.shop_week_picks` and `private.shop_month_picks`. The rotation still makes and records its own picks underneath, so the reset times, its history, and every later week stay the same. Picks end with their week or month. Two results to expect:

- A piece that an admin adds can still come up in the rotation soon after.
- A piece that an admin removes counts as offered, so it waits for its next turn.

Prices and box contents are not editable here. They change through migrations.

## Odds templates

Aiden asked for these on 2026-12-31. A template has a name, the rarities a box can hold, and the exact chance of each, to 0.1%. The chances must add up to 100%. "Standard" is the starting one, on every box.

- "Change odds" on a box puts a template on it. Editing a template changes every box that uses it. Both are live at once.
- A box takes its odds when it reaches a player's inventory: bought, claimed as a gift or trade, or won from a quest. Later changes never touch it. A gift that is still waiting in an inbox gets the box's odds on the day it is claimed.
- The price does not follow the odds. The form shows the average prize at shop prices to compare with the box's price.
- A box needs a piece of every rarity it can roll. A template in use cannot be deleted, and a retired box keeps its odds.
- The app does not show players the odds, in line with the [shop rules](cosmetic-shop.md#loot-boxes). Templates live in `private.loot_odds`.

## Later

- **Send to everyone:** one gift to every player, for launches and apologies. It needs its own confirmation step that names the number of players.
- **Economy stats:** Crumbs earned and spent by source over time, and the most bought and most won pieces. `crumb_activity` already holds the data.
- Other ideas: QA tools for test accounts (reset quests, clear an inventory, replay setup), a loot box roll simulator, and suspending an account.
