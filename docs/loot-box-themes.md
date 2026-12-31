# Themed loot boxes

A plan for twelve themed boxes that replace the five color boxes. Aiden asked for the themes and the rarity changes on 2026-12-30. The art is a first draft and nothing here is on sale yet.

- Every piece, box by box, with pictures: [Loot box contents](loot-box-contents.md)
- The plan as data: `art-source/chef-template/boxes.mjs`
- The new costume sets: `art-source/chef-template/sets/`

![The Haunted Kitchen box, worn](../art-source/chef-template/out/boxes/haunted.png)

## How a box is built

Each box has three parts:

1. **One new costume set.** Sets stay together. Two outfits moved because they fit another box better: the Fisher is in Deep Sea, and the Fry Cook is in Breakfast.
2. **Older themed pieces that match.** For example, the Lava pair joins the Viking in Ancient Kingdoms, and the Tropical Shirts join Beach Day.
3. **Plain clothes to fill the Common tier.** They are sorted by color, and matching pieces stay together. Some will be off theme.

| Box | New set | Common | Uncommon | Rare | Legendary | Total |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| **Castle** | Royal Guard | 14 | 11 | 5 | 4 | 34 |
| **Outer Space** | Space Explorer | 15 | 12 | 4 | 4 | 35 |
| **Laboratory** | Mad Scientist | 14 | 13 | 4 | 4 | 35 |
| **Ancient Kingdoms** | Ancient Kingdoms | 15 | 12 | 4 | 4 | 35 |
| **Odd Jobs** | Odd Jobs | 15 | 16 | 5 | 4 | 40 |
| **Jungle** | Jungle Explorer | 13 | 13 | 4 | 4 | 34 |
| **Mystic** | Mystical | 13 | 14 | 4 | 4 | 35 |
| **Haunted Kitchen** | Haunted Kitchen | 13 | 11 | 4 | 4 | 32 |
| **Beach Day** | Beach Day | 12 | 10 | 4 | 4 | 30 |
| **Deep Sea** | Deep Sea | 15 | 10 | 4 | 4 | 33 |
| **Breakfast** | Breakfast Club | 15 | 12 | 4 | 4 | 35 |
| **Sweet Tooth** | Sweet Tooth | 15 | 10 | 4 | 4 | 33 |
| **All** | | **169** | **144** | **50** | **48** | **411** |

Every hat and apron is in exactly one box, apart from the two white starters. Backgrounds stay out because a weekly quest gives them. The odds (25% Common, 55% Uncommon, 12.5% Rare, 7.5% Legendary) and the 100 Crumb price stay the same.

One rule keeps Rare from overfilling: inside a box, one exact Rare is never easier to pull than one exact Uncommon, and one exact Legendary is never easier than one exact Rare. `tests/costumes.test.mjs` checks this.

## Keeping the boxes even

A second pass added 23 pieces so that no box is a worse buy. Every box now has 4 Legendaries, 4 or 5 Rares, and at least 10 Uncommons, and the tests hold it there. Many of the new pieces finish a look the game had only half of.

| Box | Added |
| --- | --- |
| Laboratory | Plasma Globe Helmet and Storm Coil Suit (Legendary), Pasta Reactor Vest (Rare, goes with the Spaghetti Colander) |
| Ancient Kingdoms | Gladiator Champion’s Helm (Rare, goes with the Six-Pack Apron) |
| Odd Jobs | Pitmaster Smoker Hat (Legendary, goes with the Pitmaster Apron) |
| Haunted Kitchen | Moonlit Werewolf (Rare), Mummy, Black Cat Hood, and Bone Broth Cauldron Apron (Uncommon) |
| Beach Day | Endless Wave Crown and Endless Summer Wetsuit (Legendary), Reef Explorer Wetsuit (Rare, goes with the Snorkel Set) |
| Deep Sea | Pufferfish and Fishmonger’s Ice Apron (Uncommon) |
| Breakfast | Golden Rooster Crest and Sunrise Rooster Coat (Legendary), Buttered Toaster Suit (Rare, goes with the Butter Pat Helmet) |
| Sweet Tooth | Chocolate Fountain Hat and Chocolatier’s Coat (Legendary), Cupcake Wrapper Gown (Rare, goes with the Cupcake Cap) |

Someone who opens the same box ten times can expect 1.2 to 1.6 duplicates, whichever box it is. Before this pass, the range was 1.2 to 2.2.

## What the catalog still lacks

**Rarity.** Uncommon is short. It is 55% of pulls but 35% of the pieces, and it causes about 70% of the duplicates. Common is the reverse: 41% of the pieces for 25% of pulls, so one exact Common (1 in 56) is as hard to pull as one exact Legendary (1 in 53). Rare and Legendary are where they should be. Another 26 Uncommons, or 13 outfits, would bring every box to 14.

**Lookalikes.** 24 plain cloths come as both an Apple Hat and a Little Lemon Beret, and 24 come on both pocket aprons. Those four shapes are 96 of the 169 Commons.

**Themes.** These are the 242 themed pieces, each counted once.

| Theme | Pieces |
| --- | ---: |
| Food costumes and food prints | 41 |
| Royalty, knights, and ancient history | 35 |
| Science and space | 32 |
| Magic and mythical | 30 |
| Other jobs and explorers | 29 |
| Cooks and restaurant jobs | 22 |
| Animals and sea creatures | 22 |
| Spooky | 16 |
| Beach and sport | 9 |
| Everyday, dressy, or cozy clothes | 6 |
| World dishes, such as ramen, sushi, tacos, and pizza | 0 |

There is also nothing for music, ball sports, pajamas, farming, winter holidays, or spring. Purple and teal are the rarest main colors.

## Light animation for Legendaries

All 48 Legendaries now move a little in the art tools: drifting space cloth, running lava, flames, bubbles, and glints. `node art-source/chef-template/build-motion.mjs` draws them. The loop is 16 frames, and the first frame is the still picture.

The app does not need image files such as GIFs, which could not follow a chef's hair, skin, and mixed outfits. It can keep the still art it has, add only the pixels that change, and switch frames with CSS. That is about 57 KB zipped for all 48 pieces, loaded only when one is worn or previewed. People who ask their device for less motion see the still picture.

## What each rarity means

| Rarity | What earns it | Example |
| --- | --- | --- |
| Common | A plain color or a repeating pattern | Sky Gingham Apple Hat |
| Uncommon | A theme, such as a job, an animal, or a printed picture | Fry Cook’s Uniform |
| Rare | A special shape or a detailed full costume | Gingerbread House Hat |
| Legendary | A showpiece: ornate, with something in hand or towering on top | Candy Castle Crown |

## The audit of older pieces

This applies the new rules to the 228 older hats and aprons. 141 change rarity, and prices follow rarity.

| Change | Pieces | Why |
| --- | ---: | --- |
| Uncommon to Common | 114 | Dots, stripes, gingham, and other repeating patterns |
| Common to Uncommon | 7 | Themed shapes: Blacksmith Apron, Button Mushroom Cap, Copper Colander, Iron Horned Helmet, Leather Rodeo Hat, Steel Stockpot Helmet, Sunny-Side Beret |
| Rare to Uncommon | 20 | Printed pictures on a basic shape, such as Cat Paw and Citrus Slice, and simple pieces such as Duck Ring |
| No change | 87 | |

Rare keeps 11 older pieces: Arcade Beanie, Arcade Apron, Butter Pat Stockpot Helmet, Cupcake Cap, Race Day Overalls, Rib Rack Apron, Road Hog Vest, Six-Pack Apron, Snorkel Set, Spaghetti Colander, and Tuxedo Apron.

All 11 older Legendaries stay, with new and more detailed art in `art-source/chef-template/sets/legends.mjs`. They keep their names, so anyone who owns one gets the new look.

## What is left before release

1. Aiden approves the boxes and the audit.
2. Draw a box picture for each theme.
3. Teach the app to dye sleeves, trousers, and gloves to match an outfit, and to leave the hair showing under open headgear such as the tiara. Add the frames for moving Legendaries at the same time. The art tools do all of this already.
4. Add the new pieces to the app, then run one database update that sets the rarities, adds the boxes, retires the color boxes, and sells two boxes a week. Twelve boxes come around every six weeks.
