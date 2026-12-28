# Cosmetic currency and weekly shop

FridgeQuest quests pay a cosmetic currency named **crumbs**. Daily and weekly cooking quests award crumbs. A weekly shop spends crumbs on extra aprons, chef hats, and kitchen backgrounds. Streaks can credit the same wallet later.

Confirmed stage timing stays in `docs/feature-stages.md`. MVP gamification is still the chef avatar plus a meal-complete celebration. Quests and the shop land in v1.

## MVP look

Avatar creation focuses on physical appearance: a three-stop presentation slider, skin color, hair color, eye color, hairstyle, and expression. Color choices use food names only, such as Milk, Almond, Egg, Latte, Caramel, Chocolate, and Dark Chocolate for skin. Every chef wears the same starter clothes: a white apron and a white chef’s hat. Those clothes are not a shop item yet, and they are not chosen during MVP setup.

Each presentation stop offers three hairstyles and three expressions. The chef name is capped at 12 characters and shown on a name tag under the preview. Below the preview, five color squares set the name color, and a Personality toggle chooses Bold or Fancy lettering.

Saved profiles keep a matching hairstyle and expression. Older color keys map onto the food-named set. Older profiles without a name color or personality load as red and Bold. A name longer than 12 characters still loads; the name tag shows the first 12 characters, and saving asks the cook to shorten it. New chefs start in the white apron, white chef’s hat, and cream kitchen. Owned shop cosmetics can replace those pieces.

A handheld spatula is an idea for a future avatar creation pass. It is not part of the current chef look.

## Later currency

When quests and streaks land, they award a cosmetic currency.

- Daily and weekly quests pay crumbs when completed.
- Daily and weekly cooking streaks also pay crumbs.
- The currency is for cosmetics. It does not buy pantry items, recipes, or cooking advantages.
- Current earn rates: cook a meal today, 8 crumbs; cook a meal under 20 minutes, 10 crumbs; rescue 2 expiring items this week, 20 crumbs; cook 3 meals this week, 16 crumbs. Shop prices are 12 crumbs for an apron or hat and 16 crumbs for a kitchen background.
- A meal counts as under 20 minutes when its step timers add up to 20 minutes or less. Rescuing an expiring item means cooking with a lot that expires today or within three days.
- Streak grace rules stay with the streak counter.

Quests stay low-pressure, matching the brief. Streaks stay a personal cooking counter, not a punishment loop.

## Weekly-rotating shop

The same later stage adds a shop that spends the currency on avatar cosmetics.

- The shop stock rotates each week.
- Typical stock is extra aprons, chef’s hats, and similar avatar extras beyond the white starter clothes.
- Physical appearance options stay freely changeable. The shop is for clothes and accessories, not for locking skin, hair, or expressions behind currency.
- A purchased cosmetic stays owned after the weekly rotation changes.
- Kitchen backgrounds named in the brief can join the shop later if they still fit the avatar loop.

The profile editor still saves physical appearance. Quests live at `/quests`, and the weekly shop lives at `/shop`. Starter clothes remain the free white apron, white chef hat, and cream kitchen. Purchased cosmetics stay owned after the weekly rotation changes.
