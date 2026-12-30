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
| **Laboratory** | Mad Scientist | 14 | 13 | 3 | 2 | 32 |
| **Ancient Kingdoms** | Ancient Kingdoms | 15 | 12 | 3 | 4 | 34 |
| **Odd Jobs** | Odd Jobs | 15 | 16 | 5 | 3 | 39 |
| **Jungle** | Jungle Explorer | 13 | 13 | 4 | 4 | 34 |
| **Mystic** | Mystical | 13 | 14 | 4 | 4 | 35 |
| **Haunted Kitchen** | Haunted Kitchen | 13 | 7 | 2 | 4 | 26 |
| **Beach Day** | Beach Day | 12 | 10 | 3 | 2 | 27 |
| **Deep Sea** | Deep Sea | 15 | 7 | 4 | 4 | 30 |
| **Breakfast** | Breakfast Club | 15 | 12 | 3 | 2 | 32 |
| **Sweet Tooth** | Sweet Tooth | 15 | 10 | 3 | 2 | 30 |
| **All** | | **169** | **137** | **43** | **39** | **388** |

Every hat and apron is in exactly one box, apart from the two white starters. Backgrounds stay out because a weekly quest gives them. The odds (25% Common, 55% Uncommon, 12.5% Rare, 7.5% Legendary) and the 100 Crumb price stay the same.

One rule keeps Rare from overfilling: inside a box, one exact Rare is never easier to pull than one exact Uncommon, and one exact Legendary is never easier than one exact Rare. `tests/costumes.test.mjs` checks this.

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

All 11 older Legendaries stay for now. They look plainer than the new ones, so they are the next art to improve.

## What is left before release

1. Aiden approves the boxes and the audit.
2. Add detail to the older Legendaries, and draw a box picture for each theme.
3. Teach the app to dye sleeves, trousers, and gloves to match an outfit, and to leave the hair showing under open headgear such as the tiara. The art tools do both already.
4. Add the new pieces to the app, then run one database update that sets the rarities, adds the boxes, retires the color boxes, and sells two boxes a week. Twelve boxes come around every six weeks.
