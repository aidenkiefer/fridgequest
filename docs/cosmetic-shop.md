# Cosmetic currency and weekly shop

Planning note for a later FridgeQuest loop. This file documents the intended economy. It does not add quests, streaks, a wallet, or a shop to the app.

Confirmed stage timing stays in `docs/feature-stages.md`. MVP gamification is still the chef avatar plus a meal-complete celebration. Quests, streaks, and cosmetics wait until later.

## MVP look

Avatar creation focuses on physical appearance: a three-stop presentation slider, skin color, hair color, eye color, hairstyle, and expression. Color choices use food names only, such as Milk, Almond, Egg, Latte, Caramel, Chocolate, and Dark Chocolate for skin. Every chef wears the same starter clothes: a white apron and a white chef’s hat. Those clothes are not a shop item yet, and they are not chosen during MVP setup.

Each presentation stop offers three hairstyles and three expressions. The chef name is capped at 12 characters and shown on a name tag under the preview. Below the preview, five color squares set the name color, and a Personality toggle chooses Bold or Fancy lettering.

Saved profiles keep a matching hairstyle and expression. Older color keys map onto the food-named set. Older profiles without a name color or personality load as red and Bold. A name longer than 12 characters still loads; the name tag shows the first 12 characters, and saving asks the cook to shorten it. Clothing always renders as the locked white apron and white chef’s hat.

A handheld spatula is an idea for a future avatar creation pass. It is not part of the current chef look.

## Later currency

When quests and streaks land, they award a cosmetic currency.

- Daily and weekly quests pay currency when completed.
- Daily and weekly cooking streaks also pay currency.
- The currency is for cosmetics. It does not buy pantry items, recipes, or cooking advantages.
- Earn rates, the currency name, and streak grace rules stay open until that stage is built.

Quests stay low-pressure, matching the brief. Streaks stay a personal cooking counter, not a punishment loop.

## Weekly-rotating shop

The same later stage adds a shop that spends the currency on avatar cosmetics.

- The shop stock rotates each week.
- Typical stock is extra aprons, chef’s hats, and similar avatar extras beyond the white starter clothes.
- Physical appearance options stay freely changeable. The shop is for clothes and accessories, not for locking skin, hair, or expressions behind currency.
- A purchased cosmetic stays owned after the weekly rotation changes.
- Kitchen backgrounds named in the brief can join the shop later if they still fit the avatar loop.

Until that stage ships, the profile editor does not show a wallet, quest list, streak counter, or shop.
