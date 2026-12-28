-- TheMealDB starter recipes imported from the official API.
-- Commercial publisher, aggregator, and social URLs were skipped. Credit: TheMealDB.
insert into public.ingredients (id, name, category, icon_key, default_unit)
values
  ('green-chilli', 'Green Chilli', 'produce', 'green-chilli', 'count'),
  ('turmeric-powder', 'Turmeric Powder', 'pantry', 'turmeric-powder', 'g'),
  ('cardamom', 'Cardamom', 'other', 'cardamom', 'g'),
  ('cloves', 'Cloves', 'other', 'cloves', 'g'),
  ('bay-leaf', 'Bay Leaf', 'pantry', 'bay-leaf', 'count'),
  ('squash', 'Squash', 'produce', 'squash', 'count'),
  ('red-pepper-flakes', 'Red Pepper Flakes', 'pantry', 'red-pepper-flakes', 'g'),
  ('white-wine', 'White wine', 'pantry', 'white-wine', 'ml'),
  ('heavy-cream', 'Heavy Cream', 'pantry', 'heavy-cream', 'ml'),
  ('parsley', 'Parsley', 'pantry', 'parsley', 'g'),
  ('enchilada-sauce', 'Enchilada sauce', 'pantry', 'enchilada-sauce', 'ml'),
  ('shredded-monterey-jack-cheese', 'Shredded Monterey Jack cheese', 'dairy', 'shredded-monterey-jack-cheese', 'g'),
  ('ginger-paste', 'Ginger Paste', 'other', 'ginger-paste', 'g'),
  ('coriander-seeds', 'Coriander seeds', 'pantry', 'coriander-seeds', 'g'),
  ('chilli-powder', 'Chilli powder', 'pantry', 'chilli-powder', 'g'),
  ('cream', 'Cream', 'pantry', 'cream', 'ml'),
  ('fenugreek', 'Fenugreek', 'other', 'fenugreek', 'g'),
  ('garam-masala', 'Garam masala', 'pantry', 'garam-masala', 'g'),
  ('coriander', 'Coriander', 'pantry', 'coriander', 'g'),
  ('beef-brisket', 'Beef Brisket', 'protein', 'beef-brisket', 'g'),
  ('white-fish-fillets', 'White Fish Fillets', 'protein', 'white-fish-fillets', 'g'),
  ('nutmeg', 'Nutmeg', 'pantry', 'nutmeg', 'g'),
  ('double-cream', 'Double Cream', 'pantry', 'double-cream', 'ml'),
  ('jerusalem-artichokes', 'Jerusalem Artichokes', 'other', 'jerusalem-artichokes', 'g'),
  ('leek', 'Leek', 'produce', 'leek', 'count'),
  ('prawns', 'Prawns', 'protein', 'prawns', 'g'),
  ('dill', 'Dill', 'produce', 'dill', 'g'),
  ('gruy-re', 'Gruyère', 'other', 'gruy-re', 'g'),
  ('thyme', 'Thyme', 'pantry', 'thyme', 'g'),
  ('celery', 'Celery', 'produce', 'celery', 'count'),
  ('raw-king-prawns', 'Raw king prawns', 'protein', 'raw-king-prawns', 'g'),
  ('freshly-chopped-parsley', 'Freshly chopped parsley', 'pantry', 'freshly-chopped-parsley', 'g'),
  ('cubed-feta-cheese', 'Cubed Feta cheese', 'dairy', 'cubed-feta-cheese', 'g'),
  ('salmon', 'Salmon', 'protein', 'salmon', 'g'),
  ('sake', 'Sake', 'pantry', 'sake', 'ml'),
  ('sesame-seed', 'Sesame Seed', 'pantry', 'sesame-seed', 'g'),
  ('fries', 'Fries', 'other', 'fries', 'g'),
  ('doner-meat', 'Doner Meat', 'protein', 'doner-meat', 'g'),
  ('garlic-sauce', 'Garlic sauce', 'pantry', 'garlic-sauce', 'ml'),
  ('hotsauce', 'Hotsauce', 'pantry', 'hotsauce', 'ml'),
  ('lettuce', 'Lettuce', 'produce', 'lettuce', 'count'),
  ('gouda-cheese', 'Gouda cheese', 'dairy', 'gouda-cheese', 'g'),
  ('sour-cream', 'Sour Cream', 'pantry', 'sour-cream', 'ml'),
  ('dried-oregano', 'Dried oregano', 'pantry', 'dried-oregano', 'g'),
  ('bacon', 'Bacon', 'protein', 'bacon', 'g'),
  ('oyster-sauce', 'Oyster Sauce', 'pantry', 'oyster-sauce', 'ml'),
  ('chilli-sauce', 'Chilli Sauce', 'pantry', 'chilli-sauce', 'ml'),
  ('spring-onions', 'Spring Onions', 'produce', 'spring-onions', 'count'),
  ('pork', 'Pork', 'protein', 'pork', 'g'),
  ('scallions', 'Scallions', 'produce', 'scallions', 'count'),
  ('garlic-powder', 'Garlic powder', 'pantry', 'garlic-powder', 'g'),
  ('ground-beef', 'Ground Beef', 'protein', 'ground-beef', 'g'),
  ('lean-minced-beef', 'Lean minced beef', 'protein', 'lean-minced-beef', 'g'),
  ('worcestershire-sauce', 'Worcestershire Sauce', 'pantry', 'worcestershire-sauce', 'ml'),
  ('red-chilli-flakes', 'Red Chilli Flakes', 'pantry', 'red-chilli-flakes', 'g'),
  ('italian-seasoning', 'Italian seasoning', 'pantry', 'italian-seasoning', 'g'),
  ('basil', 'Basil', 'pantry', 'basil', 'g'),
  ('quinoa', 'Quinoa', 'pantry', 'quinoa', 'g'),
  ('chili-powder', 'Chili Powder', 'pantry', 'chili-powder', 'g'),
  ('smoked-paprika', 'Smoked Paprika', 'pantry', 'smoked-paprika', 'g'),
  ('shredded-mexican-cheese', 'Shredded Mexican Cheese', 'dairy', 'shredded-mexican-cheese', 'g'),
  ('cilantro', 'Cilantro', 'produce', 'cilantro', 'g'),
  ('ground-ginger', 'Ground ginger', 'other', 'ground-ginger', 'g'),
  ('cornstarch', 'Cornstarch', 'pantry', 'cornstarch', 'g'),
  ('stir-fry-vegetables', 'Stir-fry vegetables', 'other', 'stir-fry-vegetables', 'g'),
  ('lasagne-sheets', 'Lasagne sheets', 'pantry', 'lasagne-sheets', 'count'),
  ('mustard', 'Mustard', 'other', 'mustard', 'g'),
  ('cornmeal', 'Cornmeal', 'pantry', 'cornmeal', 'g'),
  ('queso-fresco', 'Queso Fresco', 'other', 'queso-fresco', 'g'),
  ('corn-flour', 'Corn Flour', 'pantry', 'corn-flour', 'g'),
  ('beef', 'Beef', 'protein', 'beef', 'g'),
  ('oregano', 'Oregano', 'pantry', 'oregano', 'g'),
  ('paprika', 'Paprika', 'pantry', 'paprika', 'g'),
  ('cheese', 'Cheese', 'dairy', 'cheese', 'g'),
  ('extra-virgin-olive-oil', 'Extra virgin olive oil', 'pantry', 'extra-virgin-olive-oil', 'ml'),
  ('coconut', 'Coconut', 'other', 'coconut', 'g'),
  ('melted-butter', 'Melted Butter', 'dairy', 'melted-butter', 'g'),
  ('shortening', 'Shortening', 'other', 'shortening', 'g'),
  ('raisins', 'Raisins', 'other', 'raisins', 'g'),
  ('evaporated-milk', 'Evaporated Milk', 'pantry', 'evaporated-milk', 'ml'),
  ('almond-essence', 'Almond Essence', 'other', 'almond-essence', 'g'),
  ('sesame-seed-oil', 'Sesame Seed Oil', 'pantry', 'sesame-seed-oil', 'ml'),
  ('starch', 'Starch', 'pantry', 'starch', 'g'),
  ('ginger', 'Ginger', 'other', 'ginger', 'g'),
  ('bean-sprouts', 'Bean Sprouts', 'pantry', 'bean-sprouts', 'g'),
  ('bay-leaves', 'Bay Leaves', 'pantry', 'bay-leaves', 'count'),
  ('feta', 'Feta', 'other', 'feta', 'g'),
  ('apple-cider-vinegar', 'Apple Cider Vinegar', 'pantry', 'apple-cider-vinegar', 'ml'),
  ('farine', 'Farine', 'other', 'farine', 'g'),
  ('cassava-flour', 'Cassava Flour', 'pantry', 'cassava-flour', 'g'),
  ('mayonnaise', 'Mayonnaise', 'other', 'mayonnaise', 'g'),
  ('beets', 'Beets', 'other', 'beets', 'g'),
  ('chicken-legs', 'Chicken Legs', 'protein', 'chicken-legs', 'g'),
  ('orange-juice', 'Orange Juice', 'pantry', 'orange-juice', 'ml'),
  ('chicken-wings', 'Chicken Wings', 'protein', 'chicken-wings', 'g'),
  ('mint', 'Mint', 'pantry', 'mint', 'g'),
  ('cottage-cheese', 'Cottage Cheese', 'dairy', 'cottage-cheese', 'g'),
  ('chives', 'Chives', 'produce', 'chives', 'g'),
  ('lemon-juice', 'Lemon Juice', 'pantry', 'lemon-juice', 'ml'),
  ('fish-fillet', 'Fish fillet', 'protein', 'fish-fillet', 'g'),
  ('tempura-flour', 'Tempura Flour', 'pantry', 'tempura-flour', 'g'),
  ('soya-bean', 'Soya Bean', 'pantry', 'soya-bean', 'g'),
  ('rye-grain', 'Rye Grain', 'other', 'rye-grain', 'g'),
  ('dark-beer', 'Dark Beer', 'other', 'dark-beer', 'g'),
  ('buttermilk', 'Buttermilk', 'pantry', 'buttermilk', 'ml'),
  ('yeast', 'Yeast', 'other', 'yeast', 'g'),
  ('seeds', 'Seeds', 'pantry', 'seeds', 'g'),
  ('rye-flour', 'Rye Flour', 'pantry', 'rye-flour', 'g'),
  ('egg-plants', 'Egg Plants', 'other', 'egg-plants', 'g'),
  ('ground-pork', 'Ground Pork', 'protein', 'ground-pork', 'g'),
  ('rice-vinegar', 'Rice Vinegar', 'pantry', 'rice-vinegar', 'ml'),
  ('fish-stock', 'Fish Stock', 'pantry', 'fish-stock', 'ml'),
  ('creme-fraiche', 'Creme Fraiche', 'other', 'creme-fraiche', 'g'),
  ('shrimp', 'Shrimp', 'other', 'shrimp', 'g'),
  ('minced-pork', 'Minced Pork', 'protein', 'minced-pork', 'g'),
  ('salsa-lizano', 'Salsa Lizano', 'other', 'salsa-lizano', 'g'),
  ('macaroni', 'Macaroni', 'other', 'macaroni', 'g'),
  ('mustard-powder', 'Mustard Powder', 'pantry', 'mustard-powder', 'g'),
  ('cayenne-pepper', 'Cayenne pepper', 'other', 'cayenne-pepper', 'g'),
  ('whole-milk', 'Whole Milk', 'pantry', 'whole-milk', 'ml'),
  ('monterey-jack-cheese', 'Monterey Jack Cheese', 'dairy', 'monterey-jack-cheese', 'g'),
  ('colby-jack-cheese', 'Colby Jack Cheese', 'dairy', 'colby-jack-cheese', 'g'),
  ('grits', 'Grits', 'other', 'grits', 'g'),
  ('self-raising-flour', 'Self-raising Flour', 'pantry', 'self-raising-flour', 'g'),
  ('dried-mint', 'Dried Mint', 'pantry', 'dried-mint', 'g'),
  ('ground-mahleb', 'Ground Mahleb', 'other', 'ground-mahleb', 'g'),
  ('lamb-leg', 'Lamb Leg', 'protein', 'lamb-leg', 'g'),
  ('green-beans', 'Green Beans', 'pantry', 'green-beans', 'g'),
  ('white-wine-vinegar', 'White Wine Vinegar', 'pantry', 'white-wine-vinegar', 'ml'),
  ('mozzarella-balls', 'Mozzarella balls', 'other', 'mozzarella-balls', 'g'),
  ('baby-plum-tomatoes', 'Baby plum tomatoes', 'other', 'baby-plum-tomatoes', 'g'),
  ('fresh-basil', 'Fresh basil', 'pantry', 'fresh-basil', 'g'),
  ('farfalle', 'Farfalle', 'other', 'farfalle', 'g'),
  ('green-olives', 'Green Olives', 'other', 'green-olives', 'g'),
  ('mulukhiyah', 'Mulukhiyah', 'other', 'mulukhiyah', 'g'),
  ('chicken-thighs', 'Chicken Thighs', 'protein', 'chicken-thighs', 'g'),
  ('fish-sauce', 'Fish Sauce', 'pantry', 'fish-sauce', 'ml'),
  ('rice-noodles', 'Rice Noodles', 'pantry', 'rice-noodles', 'g'),
  ('lime', 'Lime', 'produce', 'lime', 'count'),
  ('red-chilli', 'Red Chilli', 'produce', 'red-chilli', 'count'),
  ('granulated-sugar', 'Granulated Sugar', 'pantry', 'granulated-sugar', 'g'),
  ('new-potatoes', 'New Potatoes', 'other', 'new-potatoes', 'g'),
  ('rye-bread', 'Rye Bread', 'other', 'rye-bread', 'g'),
  ('flank-steak', 'Flank Steak', 'other', 'flank-steak', 'g'),
  ('achiote-paste', 'Achiote Paste', 'other', 'achiote-paste', 'g'),
  ('sausages', 'Sausages', 'other', 'sausages', 'g'),
  ('full-fat-sour-cream', 'Full fat sour cream', 'pantry', 'full-fat-sour-cream', 'ml'),
  ('tomato-sauce', 'Tomato Sauce', 'pantry', 'tomato-sauce', 'ml'),
  ('ground-allspice', 'Ground Allspice', 'pantry', 'ground-allspice', 'g'),
  ('pine-nuts', 'Pine Nuts', 'other', 'pine-nuts', 'g'),
  ('lamb', 'Lamb', 'protein', 'lamb', 'g'),
  ('red-wine', 'Red Wine', 'pantry', 'red-wine', 'ml'),
  ('white-cornmeal', 'White Cornmeal', 'pantry', 'white-cornmeal', 'g'),
  ('turmeric', 'Turmeric', 'other', 'turmeric', 'g'),
  ('skirty-steak', 'Skirty Steak', 'other', 'skirty-steak', 'g'),
  ('tomato-ketchup', 'Tomato Ketchup', 'pantry', 'tomato-ketchup', 'ml')
on conflict (id) do nothing;

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053359'::uuid, null, 'Beef Mandi', 'themealdb', '53359', 'https://www.themealdb.com/meal/53359', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/1nalo51765188375.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053359'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'rice', 1000::numeric, 'g', '1 kg'),
  (2, 'broth', 1200::numeric, 'ml', '5 Cups'),
  (3, 'onion', 2::numeric, 'count', '2 medium'),
  (4, 'garlic', 5::numeric, 'count', '5 chopped cloves'),
  (5, 'green-chilli', 2::numeric, 'count', '2'),
  (6, 'tomato', 1::numeric, 'count', '1 small'),
  (7, 'salt', 15::numeric, 'g', '2 1/2 Tsp'),
  (8, 'oil', 45::numeric, 'ml', '3  tablespoons'),
  (9, 'turmeric-powder', 3.75::numeric, 'g', '1 ½ tsp'),
  (10, 'cardamom', 1.25::numeric, 'g', '1/2 tsp'),
  (11, 'cloves', 1.25::numeric, 'g', '1/2 tsp'),
  (12, 'bay-leaf', 1::numeric, 'count', '1/2 tsp')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053359'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053359'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053359'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Wash the beef and cut into large pieces. Season lightly with salt and turmeric.', null::integer),
  (2, 'Heat ghee/oil in a large pot. Add sliced onions and sauté until light golden.', null::integer),
  (3, 'Add garlic, green chilies, and tomato; cook until softened.', null::integer),
  (4, 'Add the mandi spice mix: coriander, cumin, black pepper, cinnamon, cardamom, cloves, and bay leaves.', null::integer),
  (5, 'Add beef pieces and stir on medium heat until the meat is well coated with spices.', null::integer),
  (6, 'Pour in water or beef stock. Cover and simmer until beef is tender (about 1.5–2 hours depending on cut).', null::integer),
  (7, 'Remove beef carefully and set aside. Strain and measure the broth.', null::integer),
  (8, 'Add washed, soaked basmati rice to the broth (usually 1 cup rice = 1.5–2 cups liquid). Adjust seasoning and bring to a boil.', null::integer),
  (9, 'Lower heat, cover, and cook the rice until fluffy.', null::integer),
  (10, 'Place the beef pieces over the rice and steam on low heat for 10 minutes so flavors combine.', 600::integer),
  (11, 'Optional: For smoky flavor, place a small hot charcoal on foil in the pot, add 1 tsp butter/oil, immediately cover for 5 minutes. Remove coal before serving.', 300::integer),
  (12, 'Fluff rice and serve beef mandi with salad or chutney.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053359'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053359'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052796'::uuid, null, 'Chicken Alfredo Primavera', 'themealdb', '52796', 'https://www.themealdb.com/meal/52796', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/syqypv1486981727.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052796'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'butter', 28.375::numeric, 'g', '2 tablespoons'),
  (2, 'oil', 45::numeric, 'ml', '3 tablespoons'),
  (3, 'chicken', 1125::numeric, 'g', '5 boneless'),
  (4, 'salt', 7::numeric, 'g', '1 teaspoon; pinch'),
  (5, 'squash', 1::numeric, 'count', '1 cut into 1/2-inch cubes'),
  (6, 'broccoli', 300::numeric, 'g', '1 Head chopped'),
  (7, 'mushrooms', 226.796::numeric, 'g', '8-ounce sliced'),
  (8, 'bell-pepper', 1::numeric, 'count', '1 red'),
  (9, 'onion', 1::numeric, 'count', '1 chopped'),
  (10, 'garlic', 3::numeric, 'count', '3 cloves'),
  (11, 'red-pepper-flakes', 1.25::numeric, 'g', '1/2 teaspoon'),
  (12, 'white-wine', 120::numeric, 'ml', '1/2 cup'),
  (13, 'milk', 120::numeric, 'ml', '1/2 cup'),
  (14, 'heavy-cream', 120::numeric, 'ml', '1/2 cup'),
  (15, 'parmesan', 100::numeric, 'g', '1 cup grated'),
  (16, 'pasta', 453.592::numeric, 'g', '16 ounces'),
  (17, 'black-pepper', 0.5::numeric, 'g', 'pinch'),
  (18, 'parsley', 10::numeric, 'g', 'chopped')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052796'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052796'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052796'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Heat 1 tablespoon of butter and 2 tablespoons of olive oil in a large skillet over medium-high heat.', null::integer),
  (2, 'Season both sides of each chicken breast with seasoned salt and a pinch of pepper.', null::integer),
  (3, 'Add the chicken to the skillet and cook for 5-7 minutes on each side, or until cooked through.', 420::integer),
  (4, 'While the chicken is cooking, bring a large pot of water to a boil.', null::integer),
  (5, 'Season the boiling water with a few generous pinches of kosher salt.', null::integer),
  (6, 'Add the pasta and give it a stir.', null::integer),
  (7, 'Cook, stirring occasionally, until al dente, about 12 minutes.', 720::integer),
  (8, 'Reserve 1/2 cup of  pasta water before draining the pasta.', null::integer),
  (9, 'Remove the chicken from the pan and transfer it to a cutting board; allow it to rest.', null::integer),
  (10, 'Turn the heat down to medium and dd the remaining 1 tablespoon of butter and olive oil to the same pan you used to cook the chicken.', null::integer),
  (11, 'Add the veggies (minus the garlic) and red pepper flakes to the pan and stir to coat with the oil and butter (refrain from seasoning with salt until the veggies are finished browning).', null::integer),
  (12, 'Cook, stirring often, until the veggies are tender, about 5 minutes.', 300::integer),
  (13, 'Add the garlic and a generous pinch of salt and pepper to the pan and cook for 1 minute.', 60::integer),
  (14, 'Deglaze the pan with the white wine.', null::integer),
  (15, 'Continue to cook until the wine has reduced by half, about 3 minutes.', 180::integer),
  (16, 'Stir in the milk, heavy cream, and reserved pasta water.', null::integer),
  (17, 'Bring the mixture to a gentle boil and allow to simmer and reduce for 2-3 minutes.', 180::integer),
  (18, 'Turn off the heat and add the Parmesan cheese and cooked pasta.', null::integer),
  (19, 'Season with salt and pepper to taste.', null::integer),
  (20, 'Garnish with Parmesan cheese and chopped parsley, if desired.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052796'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052796'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052765'::uuid, null, 'Chicken Enchilada Casserole', 'themealdb', '52765', 'https://www.themealdb.com/meal/52765', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/qtuwxu1468233098.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052765'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'enchilada-sauce', 414.029::numeric, 'ml', '14 oz jar'),
  (2, 'shredded-monterey-jack-cheese', 339::numeric, 'g', '3 Cups'),
  (3, 'tortillas', 6::numeric, 'count', '6'),
  (4, 'chicken', 450::numeric, 'g', '2')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052765'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052765'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052765'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Cut each chicken breast in about 3 pieces, so that it cooks faster and put it in a small pot. Pour Enchilada sauce over it and cook covered on low to medium heat until chicken is cooked through, about 20 minutes. No water is needed, the chicken will cook in the Enchilada sauce. Make sure you stir occasionally so that it doesn''t stick to the bottom.', 1200::integer),
  (2, 'Remove chicken from the pot and shred with two forks.', null::integer),
  (3, 'Preheat oven to 375 F degrees.', null::integer),
  (4, 'Start layering the casserole. Start with about ¼ cup of the leftover Enchilada sauce over the bottom of a baking dish. I used a longer baking dish, so that I can put 2 corn tortillas across. Place 2 tortillas on the bottom, top with ⅓ of the chicken and ⅓ of the remaining sauce. Sprinkle with ⅓ of the cheese and repeat starting with 2 more tortillas, then chicken, sauce, cheese. Repeat with last layer with the remaining ingredients, tortillas, chicken, sauce and cheese.', null::integer),
  (5, 'Bake for 20 to 30 minutes uncovered, until bubbly and cheese has melted and started to brown on top.', 1800::integer),
  (6, 'Serve warm.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052765'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052765'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052795'::uuid, null, 'Chicken Handi', 'themealdb', '52795', 'https://www.themealdb.com/meal/52795', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/wyxwsp1486979827.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052795'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'chicken', 1200::numeric, 'g', '1.2 kg'),
  (2, 'onion', 5::numeric, 'count', '5 thinly sliced'),
  (3, 'tomato', 2::numeric, 'count', '2 finely chopped'),
  (4, 'garlic', 8::numeric, 'count', '8 cloves chopped'),
  (5, 'ginger-paste', 7.5::numeric, 'g', '1 tbsp'),
  (6, 'oil', 60::numeric, 'ml', '¼ cup'),
  (7, 'cumin', 4.2::numeric, 'g', '2 tsp'),
  (8, 'coriander-seeds', 7.5::numeric, 'g', '3 tsp'),
  (9, 'turmeric-powder', 2.5::numeric, 'g', '1 tsp'),
  (10, 'chilli-powder', 2.5::numeric, 'g', '1 tsp'),
  (11, 'green-chilli', 2::numeric, 'count', '2'),
  (12, 'yogurt', 245::numeric, 'g', '1 cup'),
  (13, 'cream', 180::numeric, 'ml', '¾ cup'),
  (14, 'fenugreek', 7.5::numeric, 'g', '3 tsp Dried'),
  (15, 'garam-masala', 2.5::numeric, 'g', '1 tsp'),
  (16, 'salt', 1::numeric, 'g', 'To taste')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052795'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052795'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052795'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Take a large pot or wok, big enough to cook all the chicken, and heat the oil in it. Once the oil is hot, add sliced onion and fry them until deep golden brown. Then take them out on a plate and set aside.', null::integer),
  (2, 'To the same pot, add the chopped garlic and sauté for a minute. Then add the chopped tomatoes and cook until tomatoes turn soft. This would take about 5 minutes.', 300::integer),
  (3, 'Then return the fried onion to the pot and stir. Add ginger paste and sauté well.', null::integer),
  (4, 'Now add the cumin seeds, half of the coriander seeds and chopped green chillies. Give them a quick stir.', null::integer),
  (5, 'Next goes in the spices – turmeric powder and red chilli powder. Sauté the spices well for couple of minutes.', null::integer),
  (6, 'Add the chicken pieces to the wok, season it with salt to taste and cook the chicken covered on medium-low heat until the chicken is almost cooked through. This would take about 15 minutes. Slowly sautéing the chicken will enhance the flavor, so do not expedite this step by putting it on high heat.', 900::integer),
  (7, 'When the oil separates from the spices, add the beaten yogurt keeping the heat on lowest so that the yogurt doesn’t split. Sprinkle the remaining coriander seeds and add half of the dried fenugreek leaves. Mix well.', null::integer),
  (8, 'Finally add the cream and give a final mix to combine everything well.', null::integer),
  (9, 'Sprinkle the remaining kasuri methi and garam masala and serve the chicken handi hot with naan or rotis. Enjoy!', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052795'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052795'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053358'::uuid, null, 'Chicken Mandi', 'themealdb', '53358', 'https://www.themealdb.com/meal/53358', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/er4d081765186828.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053358'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'chicken', 225::numeric, 'g', '1'),
  (2, 'rice', 370::numeric, 'g', '2 cups'),
  (3, 'onion', 1::numeric, 'count', '1 large'),
  (4, 'garlic', 4::numeric, 'count', '4 cloves'),
  (5, 'green-chilli', 2::numeric, 'count', '2'),
  (6, 'salt', 9::numeric, 'g', '1 ½ tsp'),
  (7, 'oil', 45::numeric, 'ml', '3 tablespoons'),
  (8, 'turmeric-powder', 7.5::numeric, 'g', '1 tablespoon'),
  (9, 'coriander', 2.5::numeric, 'g', '1 teaspoon'),
  (10, 'cardamom', 3.75::numeric, 'g', '½ tbsp'),
  (11, 'cloves', 0.625::numeric, 'g', '¼ teaspoon'),
  (12, 'cinnamon', 1.3::numeric, 'g', '1/2 tsp'),
  (13, 'black-pepper', 2.3::numeric, 'g', '1 tsp'),
  (14, 'bay-leaf', 2::numeric, 'count', '2')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053358'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053358'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053358'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Clean and cut the chicken; marinate briefly with salt, turmeric and a little oil.', null::integer),
  (2, 'Rinse and soak basmati rice 20–30 minutes.', 1800::integer),
  (3, 'In a large pot, heat ghee/oil. Fry chopped onion until golden. Add minced garlic and green chillies and fry 1–2 min.', 120::integer),
  (4, 'Add whole spices (cardamom, cloves, cinnamon, bay leaves) and ground spices (coriander, cumin). Stir until fragrant.', null::integer),
  (5, 'Add chicken pieces, brown lightly and add enough water/chicken stock to cover. Simmer until chicken is nearly cooked.', null::integer),
  (6, 'Remove chicken; measure remaining liquid and add soaked rice. Bring to a boil, then reduce heat, cover and cook rice until almost done.', null::integer),
  (7, 'Return the chicken to the rice pot on top, cover tightly and steam on low for 10–15 min so flavors meld.', 900::integer),
  (8, '(Optional) For authentic smoky aroma: heat a small charcoal until red hot, place it on a small foil cup in the centre of the pot, add a tsp of butter/oil on the coal then cover immediately to trap smoke for 5–10 minutes. Remove coal.', 600::integer),
  (9, 'Garnish with fried onions, chopped coriander and serve with chutney or raita.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053358'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053358'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052998'::uuid, null, 'Corned Beef and Cabbage', 'themealdb', '52998', 'https://www.themealdb.com/meal/52998', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/xb97a81583266727.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052998'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'beef-brisket', 1360.776::numeric, 'g', '3 Lbs'),
  (2, 'potato', 10::numeric, 'count', '10'),
  (3, 'carrot', 5::numeric, 'count', '5'),
  (4, 'cabbage', 900::numeric, 'g', '1 head')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052998'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052998'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052998'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Place corned beef in large pot or Dutch oven and cover with water. Add the spice packet that came with the corned beef. Cover pot and bring to a boil, then reduce to a simmer. Simmer approximately 50 minutes per pound or until tender.', 3000::integer),
  (2, 'Add whole potatoes and peeled and cut carrots, and cook until the vegetables are almost tender. Add cabbage and cook for 15 more minutes. Remove meat and let rest 15 minutes.', 900::integer),
  (3, 'Place vegetables in a bowl and cover. Add as much broth (cooking liquid reserved in the Dutch oven or large pot) as you want. Slice meat across the grain.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052998'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052998'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052802'::uuid, null, 'Fish pie', 'themealdb', '52802', 'https://www.themealdb.com/meal/52802', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/ysxwuq1487323065.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052802'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'potato', 5::numeric, 'count', '900g'),
  (2, 'oil', 30::numeric, 'ml', '2 tbsp'),
  (3, 'milk', 600::numeric, 'ml', '600ml'),
  (4, 'white-fish-fillets', 800::numeric, 'g', '800g'),
  (5, 'flour', 7.5::numeric, 'g', '1 tbsp'),
  (6, 'nutmeg', 1::numeric, 'g', 'Grating'),
  (7, 'double-cream', 45::numeric, 'ml', '3 tbsp'),
  (8, 'jerusalem-artichokes', 200::numeric, 'g', '200g'),
  (9, 'leek', 1::numeric, 'count', '1 finely sliced'),
  (10, 'prawns', 200::numeric, 'g', '200g peeled raw'),
  (11, 'parsley', 10::numeric, 'g', 'Large handful'),
  (12, 'dill', 10::numeric, 'g', 'Handful'),
  (13, 'lemon', 2::numeric, 'count', 'Grated zest of 1; Juice of 1'),
  (14, 'gruy-re', 25::numeric, 'g', '25g grated')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052802'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052802'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052802'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Put the potatoes in a large pan of cold salted water and bring to the boil. Lower the heat, cover, then simmer gently for 15 minutes until tender. Drain, then return to the pan over a low heat for 30 seconds to drive off any excess water. Mash with 1 tbsp olive oil, then season.', 900::integer),
  (2, 'Meanwhile put the milk in a large sauté pan, add the fish and bring to the boil. Remove from the heat, cover and stand for 3 minutes. Remove the fish (reserving the milk) and pat dry with kitchen paper, then gently flake into an ovenproof dish, discarding the skin and any bones.', 180::integer),
  (3, 'Heat the remaining oil in a pan, stir in the flour and cook for 30 seconds. Gradually stir in 200-250ml of the reserved milk (discard the rest). Grate in nutmeg, season, then bubble until thick. Stir in the cream.', null::integer),
  (4, 'Preheat the oven to 190°C/fan170°C/gas 5. Grate the artichokes and add to the dish with the leek, prawns and herbs. Stir the lemon zest and juice into the sauce, then pour over. Mix gently with a wooden spoon.', null::integer),
  (5, 'Spoon the mash onto the fish mixture, then use a fork to make peaks, which will crisp and brown as it cooks. Sprinkle over the cheese, then bake for 35-40 minutes until golden and bubbling. Serve with wilted greens.', 2400::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052802'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052802'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052815'::uuid, null, 'French Lentils With Garlic and Thyme', 'themealdb', '52815', 'https://www.themealdb.com/meal/52815', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/vwwspt1487394060.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052815'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'oil', 45::numeric, 'ml', '3 tablespoons'),
  (2, 'onion', 1::numeric, 'count', '1'),
  (3, 'garlic', 2::numeric, 'count', '2 cloves'),
  (4, 'carrot', 1::numeric, 'count', '1'),
  (5, 'red-lentils', 427.5::numeric, 'g', '2 1/4 cups'),
  (6, 'thyme', 2.5::numeric, 'g', '1 teaspoon'),
  (7, 'bay-leaf', 3::numeric, 'count', '3'),
  (8, 'salt', 18::numeric, 'g', '1 tablespoon'),
  (9, 'celery', 2::numeric, 'count', '2 sticks')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052815'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052815'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052815'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Place a large saucepan over medium heat and add oil. When hot, add chopped vegetables and sauté until softened, 5 to 10 minutes.', 600::integer),
  (2, 'Add 6 cups water, lentils, thyme, bay leaves and salt. Bring to a boil, then reduce to a fast simmer.', null::integer),
  (3, 'Simmer lentils until they are tender and have absorbed most of the water, 20 to 25 minutes. If necessary, drain any excess water after lentils have cooked. Serve immediately, or allow them to cool and reheat later.', 1500::integer),
  (4, 'For a fuller taste, use some chicken stock and reduce the water by the same amount.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052815'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052815'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052764'::uuid, null, 'Garides Saganaki', 'themealdb', '52764', 'https://www.themealdb.com/meal/52764', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/wuvryu1468232995.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052764'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'raw-king-prawns', 500::numeric, 'g', '500g'),
  (2, 'oil', 45::numeric, 'ml', '3 tablespoons'),
  (3, 'onion', 1::numeric, 'count', '1'),
  (4, 'freshly-chopped-parsley', 1::numeric, 'g', 'pinch'),
  (5, 'white-wine', 250::numeric, 'ml', '250ml'),
  (6, 'crushed-tomatoes', 400::numeric, 'g', '1 (400g) tin'),
  (7, 'garlic', 0.5::numeric, 'count', '1/2 teaspoon'),
  (8, 'cubed-feta-cheese', 200::numeric, 'g', '1 (200g) pack')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052764'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052764'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052764'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Place the prawns in a pot and add enough water to cover. Boil for 5 minutes. Drain, reserving the liquid, and set aside.', 300::integer),
  (2, 'Heat 2 tablespoons of oil in a saucepan. Add the onion; cook and stir until soft. Mix in the parsley, wine, tomatoes, garlic and remaining olive oil. Simmer, stirring occasionally, for about 30 minutes, or until the sauce is thickened.', 1800::integer),
  (3, 'While the sauce is simmering, the prawns should become cool enough to handle. First remove the legs by pinching them, and then pull off the shells, leaving the head and tail on.', null::integer),
  (4, 'When the sauce has thickened, stir in the prawns. Bring to a simmer again if the sauce has cooled with the prawns, and cook for about 5 minutes. Add the feta and remove from the heat. Let stand until the cheese starts to melt. Serve warm with slices of crusty bread.', 300::integer),
  (5, 'Though completely untraditional, you can add a few tablespoons of stock or passata to this recipe to make a delicious pasta sauce. Toss with pasta after adding the feta, and serve.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052764'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052764'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052773'::uuid, null, 'Honey Teriyaki Salmon', 'themealdb', '52773', 'https://www.themealdb.com/meal/52773', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/xxyupu1468262513.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052773'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'salmon', 453.592::numeric, 'g', '1 lb'),
  (2, 'oil', 15::numeric, 'ml', '1 tablespoon'),
  (3, 'soy-sauce', 30::numeric, 'ml', '2 tablespoons'),
  (4, 'sake', 30::numeric, 'ml', '2 tablespoons'),
  (5, 'sesame-seed', 30::numeric, 'g', '4 tablespoons')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052773'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052773'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052773'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Mix all the ingredients in the Honey Teriyaki Glaze together. Whisk to blend well. Combine the salmon and the Glaze together.', null::integer),
  (2, 'Heat up a skillet on medium-low heat. Add the oil, Pan-fry the salmon on both sides until it’s completely cooked inside and the glaze thickens.', null::integer),
  (3, 'Garnish with sesame and serve immediately.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052773'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052773'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052769'::uuid, null, 'Kapsalon', 'themealdb', '52769', 'https://www.themealdb.com/meal/52769', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/sxysrt1468240488.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052769'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'fries', 250::numeric, 'g', '250 Grams'),
  (2, 'doner-meat', 500::numeric, 'g', '500 Grams'),
  (3, 'garlic-sauce', 15::numeric, 'ml', 'Topping'),
  (4, 'hotsauce', 15::numeric, 'ml', 'Topping'),
  (5, 'lettuce', 1::numeric, 'count', '1 Bulb'),
  (6, 'tomato', 1::numeric, 'count', '1'),
  (7, 'cucumber', 3::numeric, 'count', '3rd'),
  (8, 'gouda-cheese', 100::numeric, 'g', '100 Grams')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052769'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052769'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052769'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Cut the meat into strips. Heat oil in a pan and fry the strips for 6 minutes until it''s ready.', 360::integer),
  (2, 'Bake the fries until golden brown in a deep fryrer. When ready transfer to a backing dish. Make sure the fries are spread over the whole dish.', null::integer),
  (3, 'Cover the fries with a new layer of meat and spread evenly.', null::integer),
  (4, 'Add a layer of cheese over the meat. You can also use grated cheese. When done put in the oven for a few minutes until the cheese is melted.', null::integer),
  (5, 'Chop the lettuce, tomato and cucumber in small pieces and mix together. for a basic salad. As extra you can add olives jalapenos and a red union.', null::integer),
  (6, 'Dived the salad over the dish and Serve with garlicsauce and hot sauce', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052769'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052769'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052987'::uuid, null, 'Lasagna Sandwiches', 'themealdb', '52987', 'https://www.themealdb.com/meal/52987', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/xr0n4r1576788363.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052987'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'sour-cream', 60::numeric, 'ml', '1/4 cup'),
  (2, 'onion', 0.125::numeric, 'count', '2 tbs'),
  (3, 'dried-oregano', 3.75::numeric, 'g', '1/2 tbs'),
  (4, 'salt', 1.5::numeric, 'g', '1/4 tsp'),
  (5, 'bread', 8::numeric, 'count', '8 slices'),
  (6, 'bacon', 160::numeric, 'g', '8 slices'),
  (7, 'tomato', 8::numeric, 'count', '8 slices'),
  (8, 'mozzarella', 80::numeric, 'g', '4 slices'),
  (9, 'butter', 35.4688::numeric, 'g', '2 1/2 Tbs')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052987'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052987'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052987'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'In a small bowl, combine the first four ingredients; spread on four slices of bread. Layer with bacon, tomato and cheese; top with remaining bread.', null::integer),
  (2, 'In a large skillet or griddle, melt 2 tablespoons butter. Toast sandwiches until lightly browned on both sides and cheese is melted, adding butter if necessary.', null::integer),
  (3, 'Nutrition Facts', null::integer),
  (4, 'sandwich: 445 calories, 24g fat (12g saturated fat), 66mg cholesterol, 1094mg sodium, 35g carbohydrate (3g sugars, 2g fiber), 21g protein.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052987'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052987'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052774'::uuid, null, 'Pad See Ew', 'themealdb', '52774', 'https://www.themealdb.com/meal/52774', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/uuuspp1468263334.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052774'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'pasta', 180::numeric, 'g', '6oz/180g'),
  (2, 'soy-sauce', 40::numeric, 'ml', '2 tbsp; 2 tsp'),
  (3, 'oyster-sauce', 30::numeric, 'ml', '2 tbsp'),
  (4, 'vinegar', 10::numeric, 'ml', '2 tsp'),
  (5, 'sugar', 5::numeric, 'g', '2 tsp'),
  (6, 'oil', 30::numeric, 'ml', '2 tbsp'),
  (7, 'garlic', 2::numeric, 'count', '2 cloves'),
  (8, 'chicken', 140::numeric, 'g', '1 cup'),
  (9, 'eggs', 1::numeric, 'count', '1'),
  (10, 'broccoli', 360::numeric, 'g', '4 cups')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052774'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052774'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052774'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Mix Sauce in small bowl.', null::integer),
  (2, 'Mince garlic into wok with oil. Place over high heat, when hot, add chicken and Chinese broccoli stems, cook until chicken is light golden.', null::integer),
  (3, 'Push to the side of the wok, crack egg in and scramble. Don''t worry if it sticks to the bottom of the wok - it will char and which adds authentic flavour.', null::integer),
  (4, 'Add noodles, Chinese broccoli leaves and sauce. Gently mix together until the noodles are stained dark and leaves are wilted. Serve immediately!', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052774'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052774'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053383'::uuid, null, 'Ramen Noodles with Boiled Egg', 'themealdb', '53383', 'https://www.themealdb.com/meal/53383', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/ip5xtp1769779958.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053383'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'pasta', 85::numeric, 'g', '1 Packet'),
  (2, 'eggs', 1::numeric, 'count', '1 large'),
  (3, 'soy-sauce', 15::numeric, 'ml', '1 tbsp'),
  (4, 'chilli-sauce', 2.5::numeric, 'ml', '1/2 tsp'),
  (5, 'spring-onions', 1::numeric, 'count', '1 tbls'),
  (6, 'salt', 3::numeric, 'g', '1/2 tsp'),
  (7, 'black-pepper', 3.45::numeric, 'g', '1/2 tbs')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053383'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053383'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053383'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Boil: Bring water to a boil, gently add eggs, and cook for exactly 6½ to 7 minutes.', 420::integer),
  (2, 'Ice Bath: Immediately transfer the eggs to a bowl of ice water for 3–5 minutes to stop cooking.', 300::integer),
  (3, 'Marinate (Optional but recommended): Peel the eggs and marinate in a mix of 2 tbsp soy sauce, 2 tbsp mirin, 1 tsp sugar, and 4 tbsp water for at least 4 hours (or overnight).', null::integer),
  (4, 'Serve: Slice in half, letting the yolk flow into the broth', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053383'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053383'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052994'::uuid, null, 'Skillet Apple Pork Chops with Roasted Sweet Potatoes & Zucchini', 'themealdb', '52994', 'https://www.themealdb.com/meal/52994', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/h3ijwo1581013377.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052994'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'potato', 2::numeric, 'count', '2'),
  (2, 'apple', 1::numeric, 'count', '1'),
  (3, 'garlic', 2::numeric, 'count', '2 cloves'),
  (4, 'lemon', 1::numeric, 'count', '1'),
  (5, 'pork', 450::numeric, 'g', '2'),
  (6, 'zucchini', 1::numeric, 'count', '1'),
  (7, 'broth', 240::numeric, 'ml', '1'),
  (8, 'oil', 15::numeric, 'ml', '1 tbsp'),
  (9, 'sugar', 3.75::numeric, 'g', '1 1/2 tsp'),
  (10, 'butter', 28.375::numeric, 'g', '2 tbsp')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052994'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052994'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052994'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Adjust racks to top and middle positions and preheat oven to 450 degrees. Wash and dry all produce. Dice sweet potatoes into 1/2-inch pieces. Toss on a baking sheet with a drizzle of oil, salt, and pepper. Roast on top rack for 12 minutes (we''ll roast the zucchini then).', 720::integer),
  (2, 'Meanwhile, halve and core apple; thinly slice into half-moons. Peel and finely chop garlic. Quarter lemon. Trim and halve zucchini lengthwise; cut crosswise into 1/2-inch-thick half-moons. Toss on a second baking sheet with a drizzle of oil and a pinch of salt and pepper. Set aside.', null::integer),
  (3, 'Pat pork dry with paper towels and season all over with salt and pepper. Heat a drizzle of oil in a large pan over medium-high heat. Add pork and cook until browned and cooked through, 4-5 minutes per side. Turn off heat; transfer to a plate.', 300::integer),
  (4, 'Once sweet potatoes have roasted 12 minutes, transfer baking sheet with zucchini to middle rack and continue roasting until both veggies are browned and softened, 12-15 minutes more.', 720::integer),
  (5, 'Meanwhile, melt 1 TBSP butter (2 TBSP for 4 servings) in pan used for pork over medium-high heat. Add apple and season with salt and pepper. Cook, scraping up any browned bits from bottom of pan, until apple is slightly softened, 2-3 minutes. Add garlic; cook until fragrant, 30 seconds. Add 1/z cup water (3/4 cup for 4), stock concentrate, and 11/2 tsp sugar (3 tsp for 4). Cook, stirring, until sauce has thickened and apple is very tender, 3-5 minutes. Season with salt and pepper.', 180::integer),
  (6, 'Remove pan with apple from heat; stir in 1 TBSP butter (2 TBSP for 4 servings) and a squeeze of lemon juice. Divide pork, zucchini, and sweet potatoes between plates. Top pork with glazed apple sauce. Top zucchini with a squeeze of lemon juice.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052994'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052994'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052992'::uuid, null, 'Soy-Glazed Meatloaves with Wasabi Mashed Potatoes & Roasted Carrots', 'themealdb', '52992', 'https://www.themealdb.com/meal/52992', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/o2wb6p1581005243.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052992'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'potato', 5::numeric, 'count', '5'),
  (2, 'carrot', 6::numeric, 'count', '12 ounces'),
  (3, 'scallions', 1::numeric, 'count', '1'),
  (4, 'garlic', 2::numeric, 'count', '2 cloves'),
  (5, 'bread', 1::numeric, 'count', '1 Slice'),
  (6, 'garlic-powder', 2.5::numeric, 'g', '1'),
  (7, 'soy-sauce', 30::numeric, 'ml', '2'),
  (8, 'ground-beef', 225::numeric, 'g', '1'),
  (9, 'oil', 5::numeric, 'ml', '1 tsp'),
  (10, 'sugar', 5::numeric, 'g', '2 tsp'),
  (11, 'butter', 28.375::numeric, 'g', '2 tbsp')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052992'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052992'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052992'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Preheat oven to 425 degrees. Wash and dry all produce. Dice potatoes into 1/2-inch pieces. Trim, peel, and cut carrots on a diagonal into 1/2-inch-thick pieces. Trim and thinly slice scallions, separating whites from greens; finely chop whites. Peel and finely chop garlic.', null::integer),
  (2, 'In a medium bowl, soak bread with 2 TBSP water (4 TBSP for 4 servings); break up with your hands until pasty. Stir in beef, sriracha, scallion whites, half the garlic, salt (we used 3/4 tsp kosher salt; 11/2 tsp for 4), and pepper. Form into two 1-inch-tall loaves (four loaves for 4). Place on one side of a baking sheet. Toss carrots on empty side of same sheet with a drizzle of oil, salt, and pepper. (For 4, spread meatloaves out across whole sheet and add carrots to a second sheet.) Bake for 20 minutes (we''ll glaze the meatloaves then).', 1200::integer),
  (3, 'Meanwhile, place potatoes in a medium pot with enough salted water to cover by 2 inches. Bring to a boil and cook until very', null::integer),
  (4, 'tender, 12-15 minutes. Reserve 1/2 cup potato cooking liquid, then drain. While potatoes cook, in a small bowl, combine soy sauce, garlic powder, 1/4 cup ketchup (1/2 cup for 4 servings), and 2 tsp sugar (4 tsp for 4).', 900::integer),
  (5, 'Once meatloaves and carrots have baked 20 minutes, remove from oven. Spoon half the ketchup glaze over meatloaves (save', 1200::integer),
  (6, 'the rest for serving); return to oven until carrots are browned and tender, meatloaves are cooked through, and glaze is tacky, 4-5 minutes more.', 300::integer),
  (7, 'Meanwhile, melt 2 TBSP butter (4 TBSP for 4 servings) in pot used for potatoes over medium heat. Add remaining garlic and cook', null::integer),
  (8, 'until fragrant, 30 seconds. Add potatoes and 1/4 tsp wasabi. Mash, adding splashes of reserved potato cooking liquid as necessary until smooth. Season with salt and pepper. (If you like things spicy, stir in more wasabi!)', null::integer),
  (9, 'Divide meatloaves, mashed potatoes, and roasted carrots between plates. Sprinkle with scallion greens and serve with remaining ketchup glaze on the side for dipping.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052992'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052992'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052770'::uuid, null, 'Spaghetti Bolognese', 'themealdb', '52770', 'https://www.themealdb.com/meal/52770', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/sutysw1468247559.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052770'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'onion', 2::numeric, 'count', '2'),
  (2, 'oil', 15::numeric, 'ml', '1tbsp'),
  (3, 'garlic', 1::numeric, 'count', '1 clove'),
  (4, 'lean-minced-beef', 500::numeric, 'g', '500g'),
  (5, 'mushrooms', 90::numeric, 'g', '90g'),
  (6, 'dried-oregano', 2.5::numeric, 'g', '1tsp'),
  (7, 'crushed-tomatoes', 407.5::numeric, 'g', '400g can; 1tbsp'),
  (8, 'broth', 300::numeric, 'ml', '300ml'),
  (9, 'worcestershire-sauce', 15::numeric, 'ml', '1tbsp'),
  (10, 'pasta', 350::numeric, 'g', '350g'),
  (11, 'parmesan', 10::numeric, 'g', 'Topping')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052770'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052770'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052770'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Put the onion and oil in a large pan and fry over a fairly high heat for 3-4 mins. Add the garlic and mince and fry until they both brown. Add the mushrooms and herbs, and cook for another couple of mins.', 240::integer),
  (2, 'Stir in the tomatoes, beef stock, tomato ketchup or purée, Worcestershire sauce and seasoning. Bring to the boil, then reduce the heat, cover and simmer, stirring occasionally, for 30 mins.', 1800::integer),
  (3, 'Meanwhile, cook the spaghetti in a large pan of boiling, salted water, according to packet instructions. Drain well, run hot water through it, put it back in the pan and add a dash of olive oil, if you like, then stir in the meat sauce. Serve in hot bowls and hand round Parmesan cheese, for sprinkling on top.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052770'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052770'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052771'::uuid, null, 'Spicy Arrabiata Penne', 'themealdb', '52771', 'https://www.themealdb.com/meal/52771', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/ustsqw1468250014.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052771'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'pasta', 453.592::numeric, 'g', '1 pound'),
  (2, 'oil', 60::numeric, 'ml', '1/4 cup'),
  (3, 'garlic', 3::numeric, 'count', '3 cloves'),
  (4, 'crushed-tomatoes', 400::numeric, 'g', '1 tin'),
  (5, 'red-chilli-flakes', 1.25::numeric, 'g', '1/2 teaspoon'),
  (6, 'italian-seasoning', 1.25::numeric, 'g', '1/2 teaspoon'),
  (7, 'basil', 3::numeric, 'g', '6 leaves'),
  (8, 'parmesan', 10::numeric, 'g', 'sprinkling')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052771'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052771'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052771'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Bring a large pot of water to a boil. Add kosher salt to the boiling water, then add the pasta. Cook according to the package instructions, about 9 minutes.', 540::integer),
  (2, 'In a large skillet over medium-high heat, add the olive oil and heat until the oil starts to shimmer. Add the garlic and cook, stirring, until fragrant, 1 to 2 minutes. Add the chopped tomatoes, red chile flakes, Italian seasoning and salt and pepper to taste. Bring to a boil and cook for 5 minutes. Remove from the heat and add the chopped basil.', 120::integer),
  (3, 'Drain the pasta and add it to the sauce. Garnish with Parmigiano-Reggiano flakes and more basil and serve warm.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052771'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052771'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053067'::uuid, null, 'Stuffed Bell Peppers with Quinoa and Black Beans', 'themealdb', '53067', 'https://www.themealdb.com/meal/53067', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/b66myb1683207208.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053067'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'bell-pepper', 4::numeric, 'count', '4 whole'),
  (2, 'oil', 15::numeric, 'ml', '1 tablespoon'),
  (3, 'onion', 1::numeric, 'count', '1 small finely diced'),
  (4, 'garlic', 2::numeric, 'count', '2 cloves minced'),
  (5, 'quinoa', 170::numeric, 'g', '1 cups'),
  (6, 'black-beans', 400::numeric, 'g', '1 can'),
  (7, 'corn', 165::numeric, 'g', '1 cup'),
  (8, 'crushed-tomatoes', 400::numeric, 'g', '1 can'),
  (9, 'cumin', 2.1::numeric, 'g', '1 teaspoon'),
  (10, 'chili-powder', 1.25::numeric, 'g', '½ tsp'),
  (11, 'smoked-paprika', 1.25::numeric, 'g', '½ tsp'),
  (12, 'salt', 1::numeric, 'g', 'To taste'),
  (13, 'black-pepper', 0.5::numeric, 'g', 'To taste'),
  (14, 'shredded-mexican-cheese', 169.5::numeric, 'g', '1 1/2 cup'),
  (15, 'cilantro', 10::numeric, 'g', 'Chopped')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053067'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053067'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053067'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Preheat your oven to 375°F (190°C). Lightly grease a 9x13-inch baking dish or a similar-sized casserole dish.', null::integer),
  (2, 'Place the bell pepper halves in the prepared baking dish, cut side up. Bake for 15-20 minutes, or until slightly softened.', 1200::integer),
  (3, 'While the bell peppers are baking, prepare the filling. In a large skillet, heat the olive oil over medium heat. Add the chopped onion, and cook for 3-4 minutes, until softened. Add the garlic, and cook for another 1 minute, until fragrant.', 240::integer),
  (4, 'Stir in the cooked quinoa, black beans, corn, diced tomatoes, ground cumin, chili powder, smoked paprika, salt, and pepper. Cook for 5-7 minutes, until heated through. Remove the skillet from heat, and stir in 1 cup of the shredded cheese, if using.', 420::integer),
  (5, 'Remove the bell peppers from the oven, and carefully stuff each pepper half with the quinoa and black bean mixture. Top the stuffed peppers with the remaining 1/2 cup of shredded cheese, if using.', null::integer),
  (6, 'Return the stuffed peppers to the oven, and bake for another 15-20 minutes, until the cheese is melted and the peppers are tender.', 1200::integer),
  (7, 'Remove from the oven, and allow the stuffed peppers to cool for 5 minutes before serving. Garnish with fresh chopped cilantro.', 300::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053067'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053067'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052772'::uuid, null, 'Teriyaki Chicken Casserole', 'themealdb', '52772', 'https://www.themealdb.com/meal/52772', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052772'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'soy-sauce', 180::numeric, 'ml', '3/4 cup'),
  (2, 'sugar', 50::numeric, 'g', '1/4 cup'),
  (3, 'ground-ginger', 1.25::numeric, 'g', '1/2 teaspoon'),
  (4, 'garlic', 0.5::numeric, 'count', '1/2 teaspoon'),
  (5, 'cornstarch', 30::numeric, 'g', '4 Tablespoons'),
  (6, 'chicken', 450::numeric, 'g', '2'),
  (7, 'stir-fry-vegetables', 28.3495::numeric, 'g', '1 (12 oz.)'),
  (8, 'rice', 555::numeric, 'g', '3 cups')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052772'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052772'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052772'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Preheat oven to 350° F. Spray a 9x13-inch baking pan with non-stick spray.', null::integer),
  (2, 'Combine soy sauce, ½ cup water, brown sugar, ginger and garlic in a small saucepan and cover. Bring to a boil over medium heat. Remove lid and cook for one minute once boiling.', null::integer),
  (3, 'Meanwhile, stir together the corn starch and 2 tablespoons of water in a separate dish until smooth. Once sauce is boiling, add mixture to the saucepan and stir to combine. Cook until the sauce starts to thicken then remove from heat.', null::integer),
  (4, 'Place the chicken breasts in the prepared pan. Pour one cup of the sauce over top of chicken. Place chicken in oven and bake 35 minutes or until cooked through. Remove from oven and shred chicken in the dish using two forks.', 2100::integer),
  (5, '*Meanwhile, steam or cook the vegetables according to package directions.', null::integer),
  (6, 'Add the cooked vegetables and rice to the casserole dish with the chicken. Add most of the remaining sauce, reserving a bit to drizzle over the top when serving. Gently toss everything together in the casserole dish until combined. Return to oven and cook 15 minutes. Remove from oven and let stand 5 minutes before serving. Drizzle each serving with remaining sauce. Enjoy!', 900::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052772'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052772'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052775'::uuid, null, 'Vegan Lasagna', 'themealdb', '52775', 'https://www.themealdb.com/meal/52775', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/rvxxuy1468312893.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052775'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'red-lentils', 190::numeric, 'g', '1 cups'),
  (2, 'carrot', 1::numeric, 'count', '1'),
  (3, 'onion', 1::numeric, 'count', '1'),
  (4, 'zucchini', 1::numeric, 'count', '1 small'),
  (5, 'coriander', 1::numeric, 'g', 'sprinking'),
  (6, 'spinach', 150::numeric, 'g', '150g'),
  (7, 'lasagne-sheets', 10::numeric, 'count', '10'),
  (8, 'butter', 35::numeric, 'g', '35g'),
  (9, 'flour', 30::numeric, 'g', '4 tablespoons'),
  (10, 'milk', 300::numeric, 'ml', '300ml'),
  (11, 'mustard', 3.75::numeric, 'g', '1.5 teaspoons'),
  (12, 'vinegar', 5::numeric, 'ml', '1 teaspoon')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052775'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052775'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052775'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Preheat oven to 180 degrees celcius.', null::integer),
  (2, 'Boil vegetables for 5-7 minutes, until soft. Add lentils and bring to a gentle simmer, adding a stock cube if desired. Continue cooking and stirring until the lentils are soft, which should take about 20 minutes.', 420::integer),
  (3, 'Blanch spinach leaves for a few minutes in a pan, before removing and setting aside.', null::integer),
  (4, 'Top up the pan with water and cook the lasagne sheets. When cooked, drain and set aside.', null::integer),
  (5, 'To make the sauce, melt the butter and add the flour, then gradually add the soya milk along with the mustard and the vinegar. Cook and stir until smooth and then assemble the lasagne as desired in a baking dish.', null::integer),
  (6, 'Bake in the preheated oven for about 25 minutes.', 1500::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052775'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052775'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053529'::uuid, null, 'Almojábanas (Colombian Cheese Bread)', 'themealdb', '53529', 'https://www.themealdb.com/meal/53529', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/ymk7gt1783803106.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053529'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'cornmeal', 150::numeric, 'g', '1 1/4 cup'),
  (2, 'queso-fresco', 360::numeric, 'g', '3 Cups'),
  (3, 'mozzarella', 113::numeric, 'g', '1 cup'),
  (4, 'butter', 28.375::numeric, 'g', '2 tablespoons'),
  (5, 'baking-powder', 4::numeric, 'g', '1 tsp'),
  (6, 'salt', 1.5::numeric, 'g', '1/4 tsp'),
  (7, 'eggs', 2::numeric, 'count', '2'),
  (8, 'milk', 60::numeric, 'ml', '4 tablespoons')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053529'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053529'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053529'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Preheat the oven to 400° F.', null::integer),
  (2, 'Mix the masarepa and cheese in a food processor.', null::integer),
  (3, 'Add the remaining ingredients and mix well.', null::integer),
  (4, 'Divide into 8 equal-size portions and shape into a ball.', null::integer),
  (5, 'Place on a greased baking sheet and bake for about 25 to 30 minutes, or until they are golden. Serve warm.', 1800::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053529'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053529'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053439'::uuid, null, 'Arepa', 'themealdb', '53439', 'https://www.themealdb.com/meal/53439', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/ejht7k1780092390.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053439'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'salt', 6::numeric, 'g', '1 tsp'),
  (2, 'corn-flour', 120::numeric, 'g', '1 cup')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053439'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053439'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053439'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Put the corn flour in a bowl and add the salted water little by little, mixing with the flour until all the water has been used and the flour has become a dough. Let it rest for five minutes. Now, shape the dough into round rolls about 3 inches in diameter and 1/2 inch thick. In a lightly greased skillet, slowly cook the arepas until a crust forms on each side. Now place them into a casserole and bake in the oven at 350 degrees for approximately 20 minutes, until the arepas sound hollow when tapped.', 1200::integer),
  (2, 'To enhance taste: instead of using just water, use chicken or beef broth.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053439'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053439'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053329'::uuid, null, 'Arepa pelua', 'themealdb', '53329', 'https://www.themealdb.com/meal/53329', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/jgl9qq1764437635.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053329'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'beef', 500::numeric, 'g', '500g'),
  (2, 'onion', 1::numeric, 'count', '1'),
  (3, 'bell-pepper', 1::numeric, 'count', '1'),
  (4, 'garlic', 2::numeric, 'count', '2 cloves'),
  (5, 'cumin', 2.1::numeric, 'g', '1 tsp'),
  (6, 'oregano', 2.5::numeric, 'g', '1 tsp'),
  (7, 'paprika', 2.5::numeric, 'g', '1 tsp'),
  (8, 'broth', 240::numeric, 'ml', '1 L'),
  (9, 'salt', 1::numeric, 'g', 'Pinch'),
  (10, 'cheese', 200::numeric, 'g', '200g'),
  (11, 'extra-virgin-olive-oil', 15::numeric, 'ml', 'Pinch')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053329'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053329'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053329'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Cook the meat: Place the flank steak in a pot with broth or water and salt. Cook over low heat for about 2 hours, until tender and easy to shred.', null::integer),
  (2, 'Shred the meat: Once cooked, drain and shred the meat using two forks.', null::integer),
  (3, 'Prepare the vegetables: Sauté chopped onion, bell pepper, and garlic in a little oil. Add cumin, oregano, paprika, and salt. Stir in the meat and cook for a few minutes until the flavors are well combined.', null::integer),
  (4, 'Make the dough: In a bowl, mix the cornmeal with warm water and salt until a soft dough forms. Let it rest for 5 minutes.', 300::integer),
  (5, 'Form the arepas: Divide the dough into 6 portions, shape into balls, and flatten into thick discs.', null::integer),
  (6, 'Cook: Cook the arepas on a griddle or skillet over medium heat for 2–3 minutes on each side until golden. You can then bake them for a few minutes if you prefer them crispier.', 180::integer),
  (7, 'Fill: Slice the arepas open on one side, fill with the hot shredded beef, and top with grated cheese.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053329'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053329'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053460'::uuid, null, 'Bajan Sweet Bread', 'themealdb', '53460', 'https://www.themealdb.com/meal/53460', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/5vhbzt1782239221.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053460'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'coconut', 300::numeric, 'g', '2 1/2 cups'),
  (2, 'melted-butter', 56.5::numeric, 'g', '1/2 cup'),
  (3, 'flour', 480::numeric, 'g', '4 cups'),
  (4, 'shortening', 7.5::numeric, 'g', '1 tablespoon'),
  (5, 'baking-powder', 12::numeric, 'g', '1 tablespoon'),
  (6, 'salt', 6::numeric, 'g', '1 tsp'),
  (7, 'sugar', 150::numeric, 'g', '3/4 cup'),
  (8, 'raisins', 120::numeric, 'g', '1 cup'),
  (9, 'eggs', 1::numeric, 'count', '1 beaten'),
  (10, 'evaporated-milk', 300::numeric, 'ml', '1 1/4 cup'),
  (11, 'almond-essence', 2.5::numeric, 'g', '1 tsp')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053460'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053460'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053460'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Add all the flour, baking powder, and salt to a large mixing bowl.', null::integer),
  (2, 'Melt the butter in a saucepan.', null::integer),
  (3, 'Mix the coconut and most of the sugar in another bowl – leave some back to cover the loaves later, raisins, egg, milk, almond essence, vanilla essence, and melted butter.', null::integer),
  (4, 'Mix well until you have a creamy paste.', null::integer),
  (5, 'Add this to the bowl with the flour, baking powder, and salt. Mix until you form a stiff dough.', null::integer),
  (6, 'Now divide the mixture between the baking tins.', null::integer),
  (7, 'Now boil the water.', null::integer),
  (8, 'Mix two tablespoons of sugar with some hot water and brush the top of each loaf.', null::integer),
  (9, 'Bake in the center of the oven for 1 hour.', null::integer),
  (10, 'Leave to cool in tins before serving; slice and serve with a fresh pot of tea.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053460'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053460'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052952'::uuid, null, 'Beef Lo Mein', 'themealdb', '52952', 'https://www.themealdb.com/meal/52952', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/1529444830.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052952'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'beef', 226.796::numeric, 'g', '1/2 lb'),
  (2, 'salt', 1::numeric, 'g', 'pinch'),
  (3, 'black-pepper', 0.5::numeric, 'g', 'pinch'),
  (4, 'sesame-seed-oil', 10::numeric, 'ml', '2 tsp'),
  (5, 'eggs', 0.5::numeric, 'count', '1/2'),
  (6, 'starch', 22.5::numeric, 'g', '3 tbs'),
  (7, 'oil', 75::numeric, 'ml', '5 tbs'),
  (8, 'pasta', 113.398::numeric, 'g', '1/4 lb'),
  (9, 'onion', 0.5::numeric, 'count', '1/2 cup'),
  (10, 'garlic', 1::numeric, 'count', '1 tsp'),
  (11, 'ginger', 2.5::numeric, 'g', '1 tsp'),
  (12, 'bean-sprouts', 120::numeric, 'g', '1 cup'),
  (13, 'mushrooms', 70::numeric, 'g', '1 cup'),
  (14, 'oyster-sauce', 15::numeric, 'ml', '1 tbs'),
  (15, 'sugar', 2.5::numeric, 'g', '1 tsp'),
  (16, 'soy-sauce', 5::numeric, 'ml', '1 tsp')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052952'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052952'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052952'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, '- MARINATING THE BEEF', null::integer),
  (2, 'In a bowl, add the beef, salt, 1 pinch white pepper, 1 Teaspoon sesame seed oil, 1/2 egg, corn starch,1 Tablespoon of oil and mix together.', null::integer),
  (3, '- BOILING THE THE NOODLES', null::integer),
  (4, 'In a 6 qt pot add your noodles to boiling water until the noodles are submerged and boil on high heat for 10 seconds. After your noodles is done boiling strain and cool with cold water.', null::integer),
  (5, '- STIR FRY', null::integer),
  (6, 'Add 2 Tablespoons of oil, beef and cook on high heat untill beef is medium cooked.', null::integer),
  (7, 'Set the cooked beef aside', null::integer),
  (8, 'In a wok add 2 Tablespoon of oil, onions, minced garlic, minced ginger, bean sprouts, mushrooms, peapods and 1.5 cups of water or until the vegetables are submerged in water.', null::integer),
  (9, 'Add the noodles to wok', null::integer),
  (10, 'To make the sauce, add oyster sauce, 1 pinch white pepper, 1 teaspoon sesame seed oil, sugar, and 1 Teaspoon of soy sauce.', null::integer),
  (11, 'Next add the beef to wok and stir-fry', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052952'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052952'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053068'::uuid, null, 'Beef Mechado', 'themealdb', '53068', 'https://www.themealdb.com/meal/53068', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/cgl60b1683206581.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053068'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'garlic', 3::numeric, 'count', '3 cloves'),
  (2, 'onion', 1::numeric, 'count', '1 sliced'),
  (3, 'beef', 907.184::numeric, 'g', '2 Lbs'),
  (4, 'crushed-tomatoes', 226.796::numeric, 'g', '8 ounces'),
  (5, 'oil', 45::numeric, 'ml', '3 tbs'),
  (6, 'lemon', 1::numeric, 'count', '1 Slice'),
  (7, 'potato', 1::numeric, 'count', '1 large'),
  (8, 'soy-sauce', 60::numeric, 'ml', '1/4 cup'),
  (9, 'black-pepper', 1.15::numeric, 'g', '1/2 tsp'),
  (10, 'bay-leaves', 2::numeric, 'count', '2'),
  (11, 'salt', 1::numeric, 'g', 'To taste')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053068'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053068'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053068'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Make the beef tenderloin marinade by combining soy sauce, vinegar, ginger, garlic, sesame oil, olive oil, sugar, salt, and ground black pepper in a large bowl. Mix well.', null::integer),
  (2, 'Add the cubed beef tenderloin to the bowl with the beef tenderloin marinade. Gently toss to coat the beef. Let it stay for 1 hour.', null::integer),
  (3, 'Using a metal or bamboo skewer, assemble the beef kebob by skewering the vegetables and marinated beef tenderloin.', null::integer),
  (4, 'Heat-up the grill and start grilling the beef kebobs for 3 minutes per side. This will give you a medium beef that is juicy and tender on the inside. Add more time if you want your beef well done, but it will be less tender.', 180::integer),
  (5, 'Transfer to a serving plate. Serve with Saffron rice.', null::integer),
  (6, 'Share and enjoy!', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053068'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053068'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053069'::uuid, null, 'Bistek', 'themealdb', '53069', 'https://www.themealdb.com/meal/53069', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/4pqimk1683207418.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053069'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'beef', 453.592::numeric, 'g', '1 lb'),
  (2, 'soy-sauce', 75::numeric, 'ml', '5 tablespoons'),
  (3, 'lemon', 1::numeric, 'count', '1'),
  (4, 'garlic', 3::numeric, 'count', '3 cloves'),
  (5, 'onion', 3::numeric, 'count', '3 parts'),
  (6, 'oil', 60::numeric, 'ml', '4 tbs'),
  (7, 'salt', 1::numeric, 'g', '1 pinch')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053069'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053069'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053069'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Marinate beef in soy sauce, lemon (or calamansi), and ground black pepper for at least 1 hour. Note: marinate overnight for best result', null::integer),
  (2, 'Heat the cooking oil in a pan then pan-fry half of the onions until the texture becomes soft. Set aside', null::integer),
  (3, 'Drain the marinade from the beef. Set it aside. Pan-fry the beef on the same pan where the onions were fried for 1 minute per side. Remove from the pan. Set aside', 60::integer),
  (4, 'Add more oil if needed. Saute garlic and remaining raw onions until onion softens.', null::integer),
  (5, 'Pour the remaining marinade and water. Bring to a boil.', null::integer),
  (6, 'Add beef. Cover the pan and simmer until the meat is tender. Note: Add water as needed.', null::integer),
  (7, 'Season with ground black pepper and salt as needed. Top with pan-fried onions.', null::integer),
  (8, 'Transfer to a serving plate. Serve hot. Share and Enjoy!', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053069'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053069'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053438'::uuid, null, 'Bolita di Keshi', 'themealdb', '53438', 'https://www.themealdb.com/meal/53438', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/skzd0x1780091674.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053438'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'cheddar', 453.592::numeric, 'g', '1 lb'),
  (2, 'feta', 453.592::numeric, 'g', '1 lb'),
  (3, 'eggs', 1::numeric, 'count', '1 beaten'),
  (4, 'cornstarch', 37.5::numeric, 'g', '5 tablespoons')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053438'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053438'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053438'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Grate finely and toss together.', null::integer),
  (2, 'lb. sharp yellow cheese (cheddar or oude boerenkaas)', null::integer),
  (3, 'lb. keshi di buriko (or any white cheese such as fromage blanc, queso blanco, ricotto, feta etc.)', null::integer),
  (4, 'Stir in:', null::integer),
  (5, 'eggs, beaten', null::integer),
  (6, 'Tbs. Cornstarch', null::integer),
  (7, 'Shape the mixture into small balls. These may be kept indefinitely in the freezer. Drop the balls into deep, hot fat and fry until golden. Serve piping hot on toothpicks.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053438'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053438'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053488'::uuid, null, 'Cabbage with Ground Beef', 'themealdb', '53488', 'https://www.themealdb.com/meal/53488', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/brmxra1782681940.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053488'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'oil', 30::numeric, 'ml', '2 tablespoons'),
  (2, 'ground-beef', 453.592::numeric, 'g', '1 lb'),
  (3, 'onion', 1::numeric, 'count', '1 small'),
  (4, 'carrot', 2::numeric, 'count', '2 medium'),
  (5, 'bell-pepper', 1::numeric, 'count', '1 medium'),
  (6, 'crushed-tomatoes', 7.5::numeric, 'g', '1 tablespoon'),
  (7, 'garlic', 2::numeric, 'count', '2 cloves'),
  (8, 'salt', 9::numeric, 'g', '1/2 tbs'),
  (9, 'black-pepper', 3.45::numeric, 'g', '1/2 tbs'),
  (10, 'smoked-paprika', 2.5::numeric, 'g', '1 tsp'),
  (11, 'cumin', 0.525::numeric, 'g', '1/4 tsp'),
  (12, 'cabbage', 450::numeric, 'g', '1/2'),
  (13, 'apple-cider-vinegar', 5::numeric, 'ml', '1 tsp'),
  (14, 'parsley', 15::numeric, 'g', '2 tbs chopped')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053488'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053488'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053488'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Heat a large skillet or braiser over medium heat on the stovetop. Add the olive oil.', null::integer),
  (2, 'A braiser with cooked ground beef', null::integer),
  (3, 'Cook the Meat:', null::integer),
  (4, 'Add the ground meat to the pan. Use a potato masher or wooden spoon to break it into small pieces. Cook for 3–4 minutes until browned.', 240::integer),
  (5, 'Add Vegetables and Seasoning:', null::integer),
  (6, 'Stir in the onion, carrots, red pepper, garlic, and tomato paste. Season with salt, black pepper, smoked paprika, ground cumin, and Italian seasoning (if using). Cook for 2–3 minutes, stirring frequently.', 180::integer),
  (7, 'A braiser with cooked ground beef, carrots, onions, peppers, garlic and seasoning.', null::integer),
  (8, 'Add Cabbage and Liquid:', null::integer),
  (9, 'Add the chopped cabbage, apple cider vinegar or lemon juice (if using), and water. Stir well to combine. Reduce the heat to medium-low, cover, and cook for 30 minutes. Stir occasionally to prevent the cabbage from sticking to the bottom of the pan.', 1800::integer),
  (10, 'A pot with cooked ground beef, vegetables and cabbage on a stove top', null::integer),
  (11, 'Check for Doneness:', null::integer),
  (12, 'Uncover and check the texture of the cabbage. If necessary, increase the heat to medium-high and cook for an additional 5–7 minutes to evaporate excess liquid and finish cooking.', 420::integer),
  (13, 'A braiser with cooked ground meat and cabbage dish on a stove top', null::integer),
  (14, 'Garnish and Serve:', null::integer),
  (15, 'Sprinkle with chopped parsley or fresh herbs before serving.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053488'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053488'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053564'::uuid, null, 'Cassava bread', 'themealdb', '53564', 'https://www.themealdb.com/meal/53564', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/fnfnhi1784671116.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053564'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'farine', 360::numeric, 'g', '3 Cups'),
  (2, 'cassava-flour', 120::numeric, 'g', '1 cup'),
  (3, 'salt', 1::numeric, 'g', 'Pinch')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053564'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053564'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053564'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Mix dry ingredients in a bowl', null::integer),
  (2, 'Add water and mix well', null::integer),
  (3, 'When mixture has achieved a doughy like consistency, roll into little balls', null::integer),
  (4, 'Roll balls with the palm of your hands, and flatten slightly like s disk', null::integer),
  (5, 'In a plate, cover balls with the rest of the farine to create a very course texture', null::integer),
  (6, 'Place on a hot heavy cast iron griddle pressing down to flatten with and roast on both sides until lightly brown', null::integer),
  (7, 'Remove and serve or add your special accompaniment', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053564'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053564'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053507'::uuid, null, 'Cayman Style Potato Salad', 'themealdb', '53507', 'https://www.themealdb.com/meal/53507', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/q21suk1782772956.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053507'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'potato', 10::numeric, 'count', '10'),
  (2, 'bell-pepper', 0.75::numeric, 'count', '1/2; 1/4'),
  (3, 'onion', 0.5::numeric, 'count', '1/2'),
  (4, 'mayonnaise', 120::numeric, 'g', '1 cup'),
  (5, 'mustard', 30::numeric, 'g', '1/4 cup'),
  (6, 'sugar', 7.5::numeric, 'g', '1 tablespoon'),
  (7, 'black-pepper', 0.575::numeric, 'g', '1/4 tsp'),
  (8, 'beets', 400::numeric, 'g', '1 Can'),
  (9, 'peas', 400::numeric, 'g', '1 Can'),
  (10, 'eggs', 3::numeric, 'count', '3')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053507'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053507'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053507'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Peel and cut potatoes in cubes, boil in salted water until tender.', null::integer),
  (2, 'Chop peppers and onion and set aside.', null::integer),
  (3, 'Mix together mayonnaise, mustard, sugar and black pepper and set aside.', null::integer),
  (4, 'Drain potatoes once tender and place in large mixing bowl.', null::integer),
  (5, 'Add remaining ingredients and mix well.', null::integer),
  (6, 'The salad may be served warm, but is normally served after it has been refrigerated for 2 to 3 hours.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053507'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053507'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052969'::uuid, null, 'Chakchouka', 'themealdb', '52969', 'https://www.themealdb.com/meal/52969', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/gpz67p1560458984.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052969'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'tomato', 4::numeric, 'count', '4'),
  (2, 'oil', 30::numeric, 'ml', '2 tbs'),
  (3, 'onion', 1::numeric, 'count', '1 Diced'),
  (4, 'bell-pepper', 2::numeric, 'count', '1 sliced; 1 sliced'),
  (5, 'garlic', 3::numeric, 'count', '3 Cloves Crushed'),
  (6, 'cumin', 2.1::numeric, 'g', '1 tsp'),
  (7, 'paprika', 2.5::numeric, 'g', '1 tsp'),
  (8, 'salt', 4.5::numeric, 'g', '3/4 teaspoon'),
  (9, 'chili-powder', 1.25::numeric, 'g', '1/2 teaspoon'),
  (10, 'eggs', 4::numeric, 'count', '4')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052969'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052969'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052969'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'In a large cast iron skillet or sauté pan with a lid, heat oil over medium high heat.', null::integer),
  (2, 'Add the onion and sauté for 2-3 minutes, until softened.', 180::integer),
  (3, 'Add the peppers and garlic, and sauté for an additional 3-5 minutes.', 300::integer),
  (4, 'Add the tomatoes, cumin, paprika, salt, and chili powder.', null::integer),
  (5, 'Mix well and bring the mixture to a simmer.', null::integer),
  (6, 'Reduce the heat to medium low and continue to simmer, uncovered, 10-15 minutes until the mixture has thickened to your desired consistency. (Taste the sauce at this point and adjust for salt and spice, as desired.) Using the back of a spoon, make four craters in the mixture, large enough to hold an egg.', 900::integer),
  (7, 'Crack one egg into each of the craters.', null::integer),
  (8, 'Cover the skillet and simmer for 5-7 minutes, until the eggs have set.', 420::integer),
  (9, 'Serve immediately with crusty bread or pita.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052969'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052969'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053531'::uuid, null, 'Chicken in Orange Sauce Recipe (Pollo a la Naranja)', 'themealdb', '53531', 'https://www.themealdb.com/meal/53531', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/uuns781783804024.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053531'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'chicken-legs', 800::numeric, 'g', '4'),
  (2, 'oil', 30::numeric, 'ml', '2 tablespoons'),
  (3, 'butter', 28.375::numeric, 'g', '2 tablespoons'),
  (4, 'onion', 0.5::numeric, 'count', '1/2 cup'),
  (5, 'bell-pepper', 1::numeric, 'count', '1'),
  (6, 'garlic', 3::numeric, 'count', '3 cloves Chopped'),
  (7, 'salt', 6::numeric, 'g', '1 tsp'),
  (8, 'black-pepper', 1.15::numeric, 'g', '1/2 tsp'),
  (9, 'broth', 240::numeric, 'ml', '1 cup'),
  (10, 'orange-juice', 120::numeric, 'ml', '1/2 cup'),
  (11, 'sugar', 22.5::numeric, 'g', '3  tablespoons'),
  (12, 'cilantro', 30::numeric, 'g', '1/4 cup')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053531'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053531'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053531'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Place the olive oil and butter in a large sauce pan over medium heat. Add the chopped onions, red bell pepper and garlic. Cook for about 3 minutes, stirring often until the vegetables are soft.', 180::integer),
  (2, 'Add the chicken legs and season with salt and pepper. Cook for about 1 minute on each side.', 60::integer),
  (3, 'Add the chicken broth, orange juice and cook for about 2 minutes scraping the bottom of the pan with a wooden spoon. Add the brown sugar and cover the pot. Reduce the heat to medium and cook for about 45 minutes or until chicken is cooked.', 120::integer),
  (4, 'Spoon the sauce over the chicken and serve over white rice. Garnish with fresh cilantro.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053531'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053531'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053565'::uuid, null, 'Chicken Lollipop', 'themealdb', '53565', 'https://www.themealdb.com/meal/53565', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/nz0lg71784671684.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053565'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'chicken-wings', 907.184::numeric, 'g', '2 Lbs'),
  (2, 'black-pepper', 6.9::numeric, 'g', '1 tablespoon'),
  (3, 'paprika', 7.5::numeric, 'g', '1 tablespoon'),
  (4, 'garlic', 3::numeric, 'count', '1 tablespoon'),
  (5, 'salt', 18::numeric, 'g', '1 tablespoon'),
  (6, 'cornstarch', 30::numeric, 'g', '4 tablespoons')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053565'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053565'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053565'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Wash chicken with lemon', null::integer),
  (2, 'Drain and season chicken', null::integer),
  (3, 'Using shears, cut through the meat at the tip of the drumettes', null::integer),
  (4, 'Add all seasoning ingredients to the drumettes', null::integer),
  (5, 'Pour oil into a deep fryer, or saucepan to the level of about 5 inches so that the chicken will be submerged', null::integer),
  (6, 'Fry until medium brown, add your favorite sauce (I used honey garlic barbecue sauce) to place in the oven', null::integer),
  (7, 'Or fry until golden brown if you''re not putting it in the oven', null::integer),
  (8, 'Using a silicon brush add sauce to chicken and place in the oven', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053565'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053565'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052977'::uuid, null, 'Corba', 'themealdb', '52977', 'https://www.themealdb.com/meal/52977', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/58oia61564916529.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052977'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'red-lentils', 190::numeric, 'g', '1 cup'),
  (2, 'onion', 1::numeric, 'count', '1 large'),
  (3, 'carrot', 1::numeric, 'count', '1 large'),
  (4, 'crushed-tomatoes', 7.5::numeric, 'g', '1 tbs'),
  (5, 'cumin', 4.2::numeric, 'g', '2 tsp'),
  (6, 'paprika', 2.5::numeric, 'g', '1 tsp'),
  (7, 'mint', 1.25::numeric, 'g', '1/2 tsp'),
  (8, 'thyme', 1.25::numeric, 'g', '1/2 tsp'),
  (9, 'black-pepper', 0.575::numeric, 'g', '1/4 tsp'),
  (10, 'red-pepper-flakes', 0.625::numeric, 'g', '1/4 tsp'),
  (11, 'broth', 960::numeric, 'ml', '4 cups'),
  (12, 'salt', 1::numeric, 'g', 'Pinch')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052977'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052977'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052977'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Pick through your lentils for any foreign debris, rinse them 2 or 3 times, drain, and set aside.  Fair warning, this will probably turn your lentils into a solid block that you’ll have to break up later', null::integer),
  (2, 'In a large pot over medium-high heat, sauté the olive oil and the onion with a pinch of salt for about 3 minutes, then add the carrots and cook for another 3 minutes.', 180::integer),
  (3, 'Add the tomato paste and stir it around for around 1 minute. Now add the cumin, paprika, mint, thyme, black pepper, and red pepper as quickly as you can and stir for 10 seconds to bloom the spices. Congratulate yourself on how amazing your house now smells.', 60::integer),
  (4, 'Immediately add the lentils, water, broth, and salt. Bring the soup to a (gentle) boil.', null::integer),
  (5, 'After it has come to a boil, reduce heat to medium-low, cover the pot halfway, and cook for 15-20 minutes or until the lentils have fallen apart and the carrots are completely cooked.', 1200::integer),
  (6, 'After the soup has cooked and the lentils are tender, blend the soup either in a blender or simply use a hand blender to reach the consistency you desire. Taste for seasoning and add more salt if necessary.', null::integer),
  (7, 'Serve with crushed-up crackers, torn up bread, or something else to add some extra thickness.  You could also use a traditional thickener (like cornstarch or flour), but I prefer to add crackers for some texture and saltiness.  Makes great leftovers, stays good in the fridge for about a week.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052977'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052977'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053490'::uuid, null, 'Cottage Cheese And Feta Stuffed Peppers', 'themealdb', '53490', 'https://www.themealdb.com/meal/53490', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/w0rsga1782683912.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053490'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'bell-pepper', 4::numeric, 'count', '4'),
  (2, 'feta', 100::numeric, 'g', '100g'),
  (3, 'cottage-cheese', 200::numeric, 'g', '200g'),
  (4, 'chives', 7.5::numeric, 'g', '1 tablespoon chopped'),
  (5, 'parsley', 7.5::numeric, 'g', '1 tablespoon chopped'),
  (6, 'salt', 1.5::numeric, 'g', '1/4 tsp'),
  (7, 'lemon-juice', 15::numeric, 'ml', '1 tablespoon')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053490'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053490'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053490'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Cut the peppers lengthwise and remove the seeds.', null::integer),
  (2, 'In a bowl combine 3.5 oz (100 grams) Feta cheese, 7 oz (200 grams) cottage cheese, 1 tbsp chopped chives (optional), 1 tbsp chopped parsley (optional), 1/4 tsp salt (more or less to taste) and 1 tbsp lemon juice.', null::integer),
  (3, 'Fill the peppers with the mixture. Top with chopped chives and parsley.', null::integer),
  (4, 'Serve.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053490'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053490'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053419'::uuid, null, 'Crispy fried fish with ginger and fermented soybeans (trey chien chuon)', 'themealdb', '53419', 'https://www.themealdb.com/meal/53419', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/9q1ci41779735714.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053419'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'ginger', 240::numeric, 'g', '2 cups'),
  (2, 'fish-fillet', 453.592::numeric, 'g', '1 lb'),
  (3, 'tempura-flour', 15::numeric, 'g', '2 tablespoons'),
  (4, 'oil', 480::numeric, 'ml', '2 cups'),
  (5, 'garlic', 4::numeric, 'count', '4 cloves'),
  (6, 'soya-bean', 800::numeric, 'g', '800g'),
  (7, 'sugar', 3.75::numeric, 'g', '1/2 tbs'),
  (8, 'spring-onions', 3::numeric, 'count', '3')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053419'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053419'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053419'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Fry the ginger in plenty of oil until golden and slightly crispy. Set aside for later.', null::integer),
  (2, 'Cut the fish into strips. Dredge the fish in a very thin layer of tempura flour.', null::integer),
  (3, 'Fry the fish in plenty of oil until golden brown and crispy. You can use the same oil as you were using to fry the ginger.', null::integer),
  (4, 'Crush the garlic and chop it into small pieces. Chop the spring onion.', null::integer),
  (5, 'Drain the fermented soybeans using a colander. If you are using salted beans (soybeans in a very salty brine), you need to wash the beans in water before you add them to the dish.', null::integer),
  (6, 'Add a tablespoon of oil to a deep pan or a large pot, and sauté the garlic until slightly golden.', null::integer),
  (7, 'Add the soybeans and stir fry for a few minutes. If the soybeans are very salty, add ¼- ½ tablespoon sugar to balance the flavor.', null::integer),
  (8, 'Add water and fry for a minute.', null::integer),
  (9, 'Just before serving, stir in the fried ginger, the spring onion, and the crispy fish. Serve with steamed rice.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053419'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053419'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053556'::uuid, null, 'Danish Rye Bread', 'themealdb', '53556', 'https://www.themealdb.com/meal/53556', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/hem6gk1784664868.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053556'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'rye-grain', 200::numeric, 'g', '200g'),
  (2, 'dark-beer', 90::numeric, 'g', '3/4 cup'),
  (3, 'buttermilk', 180::numeric, 'ml', '3/4 cup'),
  (4, 'yeast', 10::numeric, 'g', '10g'),
  (5, 'salt', 6::numeric, 'g', '1 tsp'),
  (6, 'seeds', 130::numeric, 'g', '130g'),
  (7, 'flour', 90::numeric, 'g', '3/4 cup'),
  (8, 'rye-flour', 300::numeric, 'g', '2 1/2 cups')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053556'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053556'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053556'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Combine rye grain and water in a saucepan and bring to a boil. Cover and simmer for 2 to 3 minutes.', 180::integer),
  (2, 'Transfer the boiled rye grain to a mixing bowl and combine with beer, buttermilk and salt.', null::integer),
  (3, 'Dissolve the fresh yeast in this mixture and then add the seeds.', null::integer),
  (4, 'Add all-purpose flour and rye flour, and knead for about 10 minutes. You can also use a kitchen mixer to knead the dough.', 600::integer),
  (5, 'Transfer the dough to an oiled loaf pan (2.5 l) and smooth out with a spatula.', null::integer),
  (6, 'Poke holes in the surface with a fork and cover loaf pan with plastic wrap. Let the dough rise for 1½ hours at room temperature, or for 24 hours in the refrigerator.', null::integer),
  (7, 'Pre-heat oven to 200°C / 392℉ (175°C / 347℉ on fan setting) and bake bread on the bottom rack for about 75 minutes. Test to make sure dry in centre, or if using an oven thermometer, set it to turn off when centre reaches 98°C / 208℉', 4500::integer),
  (8, 'Allow the bread to cool completely before slicing.', null::integer),
  (9, 'TIP', null::integer),
  (10, 'If you refrigerate the dough while rising, let it stand at room temperature for 1 hour before baking.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053556'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053556'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053567'::uuid, null, 'Dominican Bakes', 'themealdb', '53567', 'https://www.themealdb.com/meal/53567', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/cbfy1c1784672521.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053567'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'flour', 480::numeric, 'g', '4 cups'),
  (2, 'baking-powder', 12::numeric, 'g', '1 tablespoon'),
  (3, 'salt', 18::numeric, 'g', '1 tablespoon'),
  (4, 'sugar', 3.75::numeric, 'g', '1/2 tbs'),
  (5, 'milk', 480::numeric, 'ml', '2 cups'),
  (6, 'butter', 21.2813::numeric, 'g', '1 ½ tbsp'),
  (7, 'oil', 480::numeric, 'ml', '2 cups')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053567'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053567'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053567'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Combine dry ingredients and mix (flour, salt, and baking powder)', null::integer),
  (2, 'Add lightly melted butter mix.', null::integer),
  (3, 'Gradually add lukewarm milk.', null::integer),
  (4, 'Gently knead the dough with hands.', null::integer),
  (5, 'The dough should not be firm but with a sticky consistency.', null::integer),
  (6, 'Separate into small portions in the shapes of balls based on the desired size.', null::integer),
  (7, 'Let the balls rest for 15 – 20 minutes covered with a towel or saran wrap.', 1200::integer),
  (8, 'Flatten dough using hands, using your thumb to press dough in', null::integer),
  (9, 'Deep fry in a saucepan (I use a saucepan because the frying pan is too wide, and I''ll need to use too much oil to deep fry). Use medium heat.', null::integer),
  (10, 'Turn over on the other side when dough strarts getting brown, then turn over to brown the other side', null::integer),
  (11, 'Enjoy with your favorite side', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053567'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053567'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053073'::uuid, null, 'Eggplant Adobo', 'themealdb', '53073', 'https://www.themealdb.com/meal/53073', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/y7h0lq1683208991.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053073'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'egg-plants', 453.592::numeric, 'g', '1 lb'),
  (2, 'sugar', 15::numeric, 'g', '2 tbs'),
  (3, 'salt', 6::numeric, 'g', '1 tsp'),
  (4, 'black-pepper', 2.3::numeric, 'g', '1 tsp'),
  (5, 'garlic', 1::numeric, 'count', '1 whole'),
  (6, 'oil', 45::numeric, 'ml', '3 tbs'),
  (7, 'ground-pork', 113.398::numeric, 'g', '4 oz'),
  (8, 'rice-vinegar', 45::numeric, 'ml', '3 tbs'),
  (9, 'soy-sauce', 30::numeric, 'ml', '2 tbs'),
  (10, 'bay-leaf', 2::numeric, 'count', '2')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053073'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053073'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053073'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Slice 1 lb. small Japanese or Italian eggplant (about 3) into quarters lengthwise, then cut crosswise into 2"-wide pieces. Place in a medium bowl. Add 1 Tbsp. sugar, 1 tsp. Diamond Crystal or ½ tsp. Morton kosher salt, and ½ tsp. freshly ground black pepper. Toss to evenly coat eggplant and let sit at room temperature at least 20 minutes and up to 2 hours.', 1200::integer),
  (2, 'Peel and thinly slice 8 garlic cloves. Add 3 Tbsp. vegetable oil and half of garlic to a medium Dutch oven or other heavy pot. Cook over medium-high heat, stirring constantly with a wooden spoon, until light golden and crisp, about 5 minutes. Using a slotted spoon, transfer garlic chips to a plate; season lightly with salt.', 300::integer),
  (3, 'Place 4 oz. ground pork in same pot and break up into small pieces with wooden spoon. Season with ¼ tsp. Diamond Crystal or Morton kosher salt and cook, undisturbed, until deeply browned underneath, about 5 minutes. Using a slotted spoon, transfer to another plate, leaving fat behind in the pot.', 300::integer),
  (4, 'Place eggplant on a clean kitchen towel and blot away any moisture the salt has drawn out.', null::integer),
  (5, 'Working in batches and adding more oil if needed, cook eggplant in the same pot until lightly browned, about 3 minutes per side. Transfer to a plate with pork.', 180::integer),
  (6, 'Pour 1½ cups of water into the pot and scrape up browned bits from the bottom with a wooden spoon. Add remaining garlic, 3 Tbsp. coconut vinegar or unseasoned rice vinegar, 2 Tbsp. soy sauce, 2 bay leaves, 1 tsp. freshly ground black pepper, and remaining 1 Tbsp. sugar. Bring to a simmer, then return pork and eggplant to pot. Reduce heat to medium-low, partially cover, and simmer until eggplant is tender and silky and sauce is reduced by half, 20–25 minutes. Taste and season with more salt and pepper and add a little more sugar if needed.', 1500::integer),
  (7, 'Top with garlic chips and serve with cooked white rice.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053073'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053073'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053030'::uuid, null, 'Feteer Meshaltet', 'themealdb', '53030', 'https://www.themealdb.com/meal/53030', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/9f4z6v1598734293.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053030'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'flour', 480::numeric, 'g', '4 cups'),
  (2, 'salt', 1.5::numeric, 'g', '1/4 tsp'),
  (3, 'butter', 227::numeric, 'g', '1 cup'),
  (4, 'oil', 60::numeric, 'ml', '1/4 cup')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053030'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053030'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053030'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Mix the flour and salt then pour one cup of water and start kneading.', null::integer),
  (2, 'If you feel the dough is still not coming together or too dry, gradually add the remaining water until you get a dough that is very elastic so that when you pull it and it won’t be torn.', null::integer),
  (3, 'Let the dough rest for just 10 minutes then divide the dough into 6-8 balls depending on the size you want for your feteer.', 600::integer),
  (4, 'Warm up the butter/ghee or oil you are using and pour into a deep bowl.', null::integer),
  (5, 'Immerse the dough balls into the warm butter. Let it rest for 15 to 20 minutes.', 1200::integer),
  (6, 'Preheat oven to 550F.', null::integer),
  (7, 'Stretch the first ball with your hands on a clean countertop. Stretch it as thin as you can, the goal here is to see your countertop through the dough.', null::integer),
  (8, 'Fold the dough over itself to form a square brushing in between folds with the butter mixture.', null::integer),
  (9, 'Set aside and start making the next ball.', null::integer),
  (10, 'Stretch the second one thin as we have done for the first ball.', null::integer),
  (11, 'Place the previous one on the middle seam side down. Fold the outer one over brushing with more butter mixture as you fold. Set aside.', null::integer),
  (12, 'Keep doing this for the third and fourth balls. Now we have one ready, place on a 10 inch baking/pie dish seam side down and brush the top with more butter.', null::integer),
  (13, 'Repeat for the remaining 4 balls to make a second one. With your hands lightly press the folded feteer to spread it on the baking dish.', null::integer),
  (14, 'Place in preheated oven for 10 minutes when the feteer starts puffing turn on the broiler to brown the top.', 600::integer),
  (15, 'When it is done add little butter on top and cover so it won’t get dry.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053030'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053030'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053122'::uuid, null, 'Fiskesuppe (Creamy Norwegian Fish Soup)', 'themealdb', '53122', 'https://www.themealdb.com/meal/53122', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/raqjbj1762773035.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053122'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'fish-fillet', 453.592::numeric, 'g', '1 lb'),
  (2, 'garlic', 1::numeric, 'count', '1 clove'),
  (3, 'potato', 2::numeric, 'count', '2 medium'),
  (4, 'carrot', 2::numeric, 'count', '2'),
  (5, 'leek', 1::numeric, 'count', '1'),
  (6, 'butter', 42.5625::numeric, 'g', '3  tablespoons'),
  (7, 'flour', 37.5::numeric, 'g', '5 tablespoons'),
  (8, 'fish-stock', 960::numeric, 'ml', '4 cups'),
  (9, 'milk', 240::numeric, 'ml', '1 cup'),
  (10, 'creme-fraiche', 150::numeric, 'g', '1 1/4 cup'),
  (11, 'shrimp', 120::numeric, 'g', '1 cup'),
  (12, 'chives', 7.5::numeric, 'g', '1 tablespoon')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053122'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053122'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053122'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, '▢', null::integer),
  (2, 'Cut the fish fillets in cubes or strips. Crush or chop the garlic. Rinse the vegetables and cut into thin strips.', null::integer),
  (3, '▢', null::integer),
  (4, 'Heat the butter in a pot and add the garlic. Once the garlic starts to turn golden add the flour, whisking well.', null::integer),
  (5, '▢', null::integer),
  (6, 'Add the fish stock and continue to whisk until there are no lumps.', null::integer),
  (7, '▢', null::integer),
  (8, 'Add the vegetables and milk and bring to a boil. Cook for about 10 minutes.', 600::integer),
  (9, '▢', null::integer),
  (10, 'Add the crème fraîche (or sour cream). Bring the soup back to a simmer and once the soup begins to bubble again turn off the heat. Keep the soup on the burner and add the fish. Let the fish cook in the hot soup for 5 minutes. If using shrimp, add right before serving.', 300::integer),
  (11, '▢', null::integer),
  (12, 'Sprinkle with chives (or dill or parsley) before serving.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053122'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053122'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053553'::uuid, null, 'Frikadeller - Danish Meatballs', 'themealdb', '53553', 'https://www.themealdb.com/meal/53553', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/bnhfa71784662834.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053553'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'onion', 1::numeric, 'count', '1 large'),
  (2, 'garlic', 1::numeric, 'count', '1 clove'),
  (3, 'minced-pork', 500::numeric, 'g', '500g'),
  (4, 'flour', 7.5::numeric, 'g', '1 tablespoon'),
  (5, 'oats', 7.5::numeric, 'g', '1 tablespoon'),
  (6, 'milk', 120::numeric, 'ml', '1/2 cup'),
  (7, 'eggs', 1::numeric, 'count', '1'),
  (8, 'salt', 18::numeric, 'g', '1 tablespoon'),
  (9, 'black-pepper', 2.3::numeric, 'g', '1 tsp'),
  (10, 'butter', 28.375::numeric, 'g', '2 tablespoons')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053553'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053553'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053553'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Finely chop onion and garlic.', null::integer),
  (2, 'Stir salt into minced meat. Add the dry ingredients, then onion and garlic, then the egg. and lastly the milk. Stir the meat mixture until it is firm. Refrigerate for at least 30 minutes. You can also make the mixture one day in advance and refrigerate.', 1800::integer),
  (3, 'Heat a pan over medium heat. Add butter to the pan and use a spoon to form frikadeller (meatballs) in your preferred size. We recommend using about 2 tablespoons of mixture per frikadelle.', null::integer),
  (4, 'Fry until they develop a nice browned crust on both sides and are cooked all the way through.', null::integer),
  (5, 'Serve hot with a classic potato salad on the side.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053553'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053553'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053541'::uuid, null, 'Gallo pinto', 'themealdb', '53541', 'https://www.themealdb.com/meal/53541', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/ytogg31784397116.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053541'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'black-beans', 113.3333::numeric, 'g', '2/3 Cup'),
  (2, 'rice', 231.25::numeric, 'g', '1 1/4 cup'),
  (3, 'onion', 0.125::numeric, 'count', '2 tablespoons'),
  (4, 'black-pepper', 14.375::numeric, 'g', '2 tablespoons; 1/4 tsp'),
  (5, 'cilantro', 15::numeric, 'g', '2 tablespoons'),
  (6, 'salsa-lizano', 1.25::numeric, 'g', '1/2 tsp'),
  (7, 'salt', 3::numeric, 'g', '1/2 tsp'),
  (8, 'cumin', 1.05::numeric, 'g', '1/2 tsp')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053541'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053541'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053541'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Heat up a pan over medium high heat, add olive oil and let it get hot. Add onions, peppers, cilantro, garlic, cumin, salt and pepper, cook for 3 to 5 min until onion is translucent.', 300::integer),
  (2, 'Mix in the beans, stir and reduce heat to medium, add the Lizano sauce, stir and cook for 5 more minutes.', null::integer),
  (3, 'Add the rice, stir and cooked for a few more minutes, to incorporate all the flavors in the rice. The time to cook it I will depend of how you like your gallo pinto, some people like it a little wet and some other like it a little toasted or dry.', null::integer),
  (4, 'I prefer it not too dry, so I cook it for about 5 to 7 min.', 420::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053541'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053541'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052829'::uuid, null, 'Grilled Mac and Cheese Sandwich', 'themealdb', '52829', 'https://www.themealdb.com/meal/52829', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/xutquv1505330523.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052829'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'macaroni', 8::numeric, 'g', '8 ounces (230 grams)'),
  (2, 'flour', 40::numeric, 'g', '1/3 cup'),
  (3, 'mustard-powder', 1.875::numeric, 'g', '3/4 teaspoon'),
  (4, 'garlic-powder', 3.75::numeric, 'g', '1/2 teaspoon; 1 teaspoon'),
  (5, 'salt', 3::numeric, 'g', '1/2 teaspoon'),
  (6, 'black-pepper', 1.15::numeric, 'g', '1/2 teaspoon'),
  (7, 'cayenne-pepper', 0.3125::numeric, 'g', '1/8 teaspoon'),
  (8, 'butter', 14::numeric, 'g', '6 tablespoons (85 grams); 4 tablespoons (55 grams); 4 tablespoons (55 grams)'),
  (9, 'whole-milk', 360::numeric, 'ml', '1 1/2 cups (360 milliliters)'),
  (10, 'heavy-cream', 240::numeric, 'ml', '1 cup (240 milliliters)'),
  (11, 'monterey-jack-cheese', 1::numeric, 'g', '1 pound (455 grams)'),
  (12, 'bread', 16::numeric, 'count', '16 slices square'),
  (13, 'cheddar', 160::numeric, 'g', '8 slices mild'),
  (14, 'colby-jack-cheese', 160::numeric, 'g', '8 slices')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052829'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052829'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052829'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Make the mac and cheese', null::integer),
  (2, 'Bring a medium saucepan of generously salted water (you want it to taste like seawater) to a boil. Add the pasta and cook, stirring occasionally, until al dente, 8 to 10 minutes, or according to the package directions. The pasta should be tender but still chewy.', 600::integer),
  (3, 'While the pasta is cooking, in a small bowl, whisk together the flour, mustard powder, garlic powder, salt, black pepper, and cayenne pepper.', null::integer),
  (4, 'Drain the pasta in a colander. Place the empty pasta pan (no need to wash it) over low heat and add the butter. When the butter has melted, whisk in the flour mixture and continue to cook, whisking frequently, until the mixture is beginning to brown and has a pleasant, nutty aroma, about 1 minute. Watch carefully so it does not scorch on the bottom of the pan.', 60::integer),
  (5, 'Slowly whisk the milk and cream into the flour mixture until everything is really well combined. Cook, whisking constantly, until the sauce is heated through and just begins to thicken, about 2 minutes. Remove from the heat. Gradually add the cheese while stirring constantly with a wooden spoon or silicone spatula and keep stirring until the cheese has melted into the sauce. Then stir in the drained cooked pasta.', 120::integer),
  (6, 'Line a 9-by-13-inch (23-by-33-centimeter) rimmed baking sheet with parchment paper or aluminum foil. Coat the paper or foil with nonstick cooking spray or slick it with butter. Pour the warm mac and cheese onto the prepared baking sheet and spread it evenly with a spatula. Coat another piece of parchment paper with cooking spray or butter and place it, oiled or buttered side down, directly on the surface of the mac and cheese. Refrigerate until cool and firm, about 1 hour.', null::integer),
  (7, 'Make the grilled cheese', null::integer),
  (8, 'Heat a large cast-iron or nonstick skillet over medium-low heat.', null::integer),
  (9, 'In a small bowl, stir together the 4 tablespoons (55 grams) butter and garlic powder until well blended.', null::integer),
  (10, 'Remove the mac and cheese from the refrigerator and peel off the top layer of parchment paper. Carefully cut into 8 equal pieces. Each piece will make 1 grilled mac and cheese sandwich. (You can stash each individual portion in a double layer of resealable plastic bags and refrigerate for up to 3 days or freeze it for up to 1 month.)', null::integer),
  (11, 'Spread 3/4 teaspoon garlic butter on one side of each bread slice. Place half of the slices, buttered-side down, on a clean cutting board. Top each with one slice of Cheddar, then 1 piece of the mac and cheese. (Transfer from the baking sheet by scooting your hand or a spatula under each piece of mac and cheese and then flipping it over onto a sandwich.) Place 1 slice of Jack on top of each. Finish with the remaining bread slices, buttered-side up.', null::integer),
  (12, 'Using a wide spatula, place as many sandwiches in the pan as will fit without crowding it. Cover and cook until the bottoms are nicely browned, about 4 minutes. Turn and cook until the second sides are browned, the cheese is melted, and the mac and cheese is heated through, about 4 minutes more.', 240::integer),
  (13, 'Repeat with the remaining ingredients. Cut the sandwiches in half, if desired, and serve.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052829'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052829'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053450'::uuid, null, 'Grits', 'themealdb', '53450', 'https://www.themealdb.com/meal/53450', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/bfok4w1780242078.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053450'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'grits', 30::numeric, 'g', '1/4 cup'),
  (2, 'salt', 6::numeric, 'g', '1 tsp')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053450'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053450'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053450'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Bring water with salt to a boil then add grits; reduce heat and cover. occasionally stirring. Cook approximately 15 minutes or until grits have desired consistency. Cool then serve', 900::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053450'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053450'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052967'::uuid, null, 'Home-made Mandazi', 'themealdb', '52967', 'https://www.themealdb.com/meal/52967', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/thazgm1555350962.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052967'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'self-raising-flour', 750::numeric, 'g', '750g'),
  (2, 'sugar', 45::numeric, 'g', '6 tablespoons'),
  (3, 'eggs', 2::numeric, 'count', '2'),
  (4, 'milk', 240::numeric, 'ml', '1 cup')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052967'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052967'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052967'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'This is one recipe a lot of people have requested and I have tried to make it as simple as possible and I hope it will work for you. Make sure you use the right flour which is basically one with raising agents. Adjust the amount of sugar to your taste and try using different flavours to have variety whenever you have them.', null::integer),
  (2, 'You can use Coconut milk instead of regular milk, you can also add desiccated coconut to the dry flour or other spices like powdered cloves or cinnamon.', null::integer),
  (3, 'For “healthy looking” mandazis do not roll the dough too thin before frying and use the procedure I have indicated above.', null::integer),
  (4, 'Mix the flour,cinnamon and sugar in a suitable bowl.', null::integer),
  (5, 'In a separate bowl whisk the egg into the milk', null::integer),
  (6, 'Make a well at the centre of the flour and add the milk and egg mixture and slowly mix to form a dough.', null::integer),
  (7, 'Knead the dough for 3-4 minutes or until it stops sticking to the sides of the bowl and you have a smooth surface.', 240::integer),
  (8, 'Cover the dough with a damp cloth  and allow to rest for 15 minutes.', 900::integer),
  (9, 'Roll the dough on a lightly floured surface into a 1cm thick piece.', null::integer),
  (10, 'Using a sharp small knife, cut the dough into the desired size setting aside ready for deep frying.', null::integer),
  (11, 'Heat your oil in a suitable pot and gently dip the mandazi pieces to cook until light brown on the first side then turn to cook on the second side.', null::integer),
  (12, 'Serve them warm or cold', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052967'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052967'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053436'::uuid, null, 'Jajek', 'themealdb', '53436', 'https://www.themealdb.com/meal/53436', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/8x0vgs1780090328.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053436'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'yogurt', 490::numeric, 'g', '2 cups'),
  (2, 'garlic', 1::numeric, 'count', '1 clove peeled crushed'),
  (3, 'salt', 3::numeric, 'g', '1/2 tsp'),
  (4, 'dried-mint', 2.5::numeric, 'g', '1 tsp'),
  (5, 'cucumber', 1::numeric, 'count', '1')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053436'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053436'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053436'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Place yogurt, water, garlic and salt in food processor and process for a few seconds. Transfer to a bowl and mix with mint and cucumber.  Best served chilled for a few hours.', null::integer),
  (2, 'When serving, add a few ice cubes to add additional refreshment!  Makes about four servings.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053436'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053436'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053353'::uuid, null, 'Jamaican Boiled Dumplings', 'themealdb', '53353', 'https://www.themealdb.com/meal/53353', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/tsdbcq1764795636.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053353'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'salt', 15::numeric, 'g', '1/2 tbs; 1 tsp'),
  (2, 'flour', 240::numeric, 'g', '2 cups')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053353'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053353'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053353'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'In a large pot, bring water and salt to a boil to boil the dumplings.', null::integer),
  (2, 'In a large mixing bowl, combine the all-purpose flour and salt, stirring to distribute the salt evenly throughout the flour. Gradually add water to the flour mixture, mixing with your hands until a dough forms.', null::integer),
  (3, 'Divide the dough into equal-sized pieces, rolling each into a smooth ball. Flatten each ball slightly with the palm of your hand to form a round, circular dumpling. It should look like a thick disk.', null::integer),
  (4, 'Carefully drop the dumplings into the boiling water, one at a time, ensuring that they don''t stick together. You can use a wooden spoon to stir the dumplings in the water.', null::integer),
  (5, 'Boil the dumplings for 15-20 minutes, or until they are cooked through and have risen to the surface of the water. Stir occasionally to prevent sticking.', 1200::integer),
  (6, 'Use a slotted spoon to remove the cooked dumplings from the pot, allowing any excess water to drain.', null::integer),
  (7, 'Serve with your favorite recipes.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053353'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053353'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053356'::uuid, null, 'Jamaican Fried Dumplings', 'themealdb', '53356', 'https://www.themealdb.com/meal/53356', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/dd7t4d1764877271.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053356'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'flour', 240::numeric, 'g', '2 cups'),
  (2, 'baking-powder', 8::numeric, 'g', '2 tsp'),
  (3, 'salt', 6::numeric, 'g', '1 tsp'),
  (4, 'milk', 180::numeric, 'ml', '3/4 cup'),
  (5, 'oil', 360::numeric, 'ml', '1 1/2 cup')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053356'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053356'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053356'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Add flour, baking powder, and salt in a large bowl and stir to combine. Pour in the milk and stir until combined. Then roll the mixture into a ball and lightly knead until it comes together.', null::integer),
  (2, 'Break off about 10 pieces of dough and form them into balls. Set them aside.', null::integer),
  (3, 'In a 10-inch skillet, heat enough oil over medium heat to fry the dumplings, until the oil is about 350 degrees.', null::integer),
  (4, 'Once the dumplings are browned on one side, flip them and cook until both sides are browned, about 2-3 minutes each.', 180::integer),
  (5, 'Once done, remove the dumplings from the oil and place them on paper towels or a cooling rack to drain off any excess oil.', null::integer),
  (6, 'Serve and enjoy.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053356'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053356'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053434'::uuid, null, 'Koulenje', 'themealdb', '53434', 'https://www.themealdb.com/meal/53434', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/xajyjk1780091885.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053434'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'flour', 720::numeric, 'g', '6 cups'),
  (2, 'eggs', 7::numeric, 'count', '6 large; 1'),
  (3, 'baking-powder', 30::numeric, 'g', '2 1/2 Tbs'),
  (4, 'melted-butter', 113::numeric, 'g', '1 cup'),
  (5, 'salt', 18::numeric, 'g', '1 tablespoon'),
  (6, 'milk', 240::numeric, 'ml', '1 cup'),
  (7, 'sugar', 200::numeric, 'g', '1 cup'),
  (8, 'ground-mahleb', 7.5::numeric, 'g', '1 tablespoon')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053434'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053434'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053434'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Sift flour, baking powder, salt, and sugar together. In a separate bowl, beat 6 eggs, then blend in the butter and milk.', null::integer),
  (2, 'Sprinkle one tablespoon of sev dzandig (black seeds) and all the mahleb on top of the dry ingredients. Make a hole in the center of the dry ingredients and pour the wet ingredients in all at once, mixing with a few strokes until the dough can be turned out onto a floured board. Add more flour if necessary; it shouldn''t be too sticky.', null::integer),
  (3, 'Knead the mixture gently, just a few times, and then roll it out until it is ½" thick. Cut it into diamond shapes, circles, or long strips which can be rolled and braided into loaves. Prick each piece several times with a fork.', null::integer),
  (4, 'Beat the seventh egg with additional sev dzandig (black seeds) added. Brush each piece of koulenje with this glaze and place on cookie sheet covered with baking parchment.', null::integer),
  (5, 'Bake at 400° for 12-15 minutes until slightly golden. Cool on a rack. These are best eaten warm. You can reheat them by wrapping in foil.', 900::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053434'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053434'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052978'::uuid, null, 'Kumpir', 'themealdb', '52978', 'https://www.themealdb.com/meal/52978', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/mlchx21564916997.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052978'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'potato', 2::numeric, 'count', '2 large'),
  (2, 'butter', 28.375::numeric, 'g', '2 tbs'),
  (3, 'cheese', 150::numeric, 'g', '150g'),
  (4, 'onion', 1::numeric, 'count', '1 large'),
  (5, 'bell-pepper', 1::numeric, 'count', '1 large'),
  (6, 'red-chilli-flakes', 1::numeric, 'g', 'Pinch')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052978'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052978'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052978'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'If you order kumpir in Turkey, the standard filling is first, lots of butter mashed into the potato, followed by cheese. There’s then a row of other toppings that you can just point at to your heart’s content – sweetcorn, olives, salami, coleslaw, Russian salad, allsorts – and you walk away with an over-stuffed potato because you got ever-excited by the choices on offer.', null::integer),
  (2, 'Grate (roughly – you can use as much as you like) 150g of cheese.', null::integer),
  (3, 'Finely chop one onion and one sweet red pepper.', null::integer),
  (4, 'Put these ingredients into a large bowl with a good sprinkling of salt and pepper, chilli flakes (optional).', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052978'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052978'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053437'::uuid, null, 'Leg of Lamb Armenian-Style', 'themealdb', '53437', 'https://www.themealdb.com/meal/53437', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/vy6k391780090969.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053437'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'lamb-leg', 200::numeric, 'g', '1'),
  (2, 'garlic', 2::numeric, 'count', '1 Bulb; 1 Bulb'),
  (3, 'parsley', 180::numeric, 'g', '1 1/2 cup'),
  (4, 'onion', 1::numeric, 'count', '1 cup'),
  (5, 'black-pepper', 6.9::numeric, 'g', '1 tablespoon'),
  (6, 'vinegar', 240::numeric, 'ml', '1 cup'),
  (7, 'oil', 120::numeric, 'ml', '1/2 cup'),
  (8, 'mint', 30::numeric, 'g', '1/4 cup'),
  (9, 'salt', 1::numeric, 'g', 'To taste')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053437'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053437'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053437'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Place all of the above ingredients into your roaster pan at least two days before you want to eat.  Stir occasionally throughout the days to distribute marinade evenly. Bake at a 350-degree oven for 1 hour to 1 1/2 hours or until meat is not red when sliced.', null::integer),
  (2, 'You can also make these on skewers if you wish to go through the process of spearing the meat with other veggies to grill. Freezes well.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053437'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053437'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053467'::uuid, null, 'Liegeoise Salad', 'themealdb', '53467', 'https://www.themealdb.com/meal/53467', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/ji3mho1782499823.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053467'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'potato', 2::numeric, 'count', '350g'),
  (2, 'green-beans', 200::numeric, 'g', '200g'),
  (3, 'eggs', 2::numeric, 'count', '2'),
  (4, 'bacon', 125::numeric, 'g', '125g'),
  (5, 'onion', 0.125::numeric, 'count', '2 tbs chopped'),
  (6, 'oil', 45::numeric, 'ml', '3  tablespoons'),
  (7, 'white-wine-vinegar', 30::numeric, 'ml', '2 tablespoons'),
  (8, 'mustard', 2.5::numeric, 'g', '1 tsp'),
  (9, 'parsley', 15::numeric, 'g', '2 tablespoons'),
  (10, 'black-pepper', 0.5::numeric, 'g', 'Pinch'),
  (11, 'salt', 1::numeric, 'g', 'Pinch')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053467'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053467'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053467'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Scrub the potatoes well but don''t peel them. Cut them into bite-size pieces. Add them to a large pan water and a pinch of salt. Bring it to a good boil. Cook the potatoes until tender and then remove them using a slotted spoon. Keep the potatoes at room temperature.', null::integer),
  (2, 'Trim and clean the green beans. Add them to the pan of hot water you boiled the potatoes in. Cook the green beans until nearly tender (keep them crunchy). Strain and refresh them immediately under cold running tap water to stop the cooking process.', null::integer),
  (3, 'Add the bacon to a large non-stick pan and place it over medium heat. Cook the bacon for a couple of minutes until cooked through. Then take the pan off the heat and let the bacon cool down a little.', null::integer),
  (4, 'Combine the olive oil, vinegar and mustard. Transfer the cooked potatoes, green beans, bacon, chopped onion, parsley and vinaigrette. Season with pepper and salt.', null::integer),
  (5, 'Stir well. Check the seasoning and add extra vinegar, pepper or salt to taste. Transfer the salad to a large serving bowl or 2 deep plates and garnish with the boiled eggs. Serve lukewarm.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053467'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053467'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053472'::uuid, null, 'Madombi: Dumplings from Botswana', 'themealdb', '53472', 'https://www.themealdb.com/meal/53472', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/bjeq6g1782505296.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053472'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'sugar', 5::numeric, 'g', '2 tsp'),
  (2, 'yeast', 6.25::numeric, 'g', '2 1/2 Tsp'),
  (3, 'flour', 360::numeric, 'g', '3 Cups'),
  (4, 'salt', 9::numeric, 'g', '1 1/2 tsp')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053472'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053472'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053472'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'This recipe requires a stew to steam the dumplings on top of, at abour 180℃ or 350℉, give or take (it doesn''t have to be specific, but can''t be very high or very love heat). You will add the dumplings in during the last thirty minutes of your stew''s cooking time, They need to steam covered, so the stew should be in a lidded pot that is oven-proof.', null::integer),
  (2, 'Mix the dumpling dough', null::integer),
  (3, 'In a measuring cup, combine the warm water, sugar, and yeast. Leave until foamy, about 5 minutes.', 300::integer),
  (4, 'To a stand mixer bowl, or a large bowl if mixing by hand, add the flour and salt. Stream in the water-yeast mixture while kneading.', null::integer),
  (5, 'Knead for several minutes after the dough comes together, until a smooth ball of dough forms.', null::integer),
  (6, 'Leave the dumpling dough to rise', null::integer),
  (7, 'Place the ball of dough in an oiled dough, cover, and leave to rise until doubled, about 1 hour.', null::integer),
  (8, 'Shape the dumplings', null::integer),
  (9, 'Divide the risen ball of dough into 10 equal portions for large dumplings, or 12-14 portions for smaller dumplings.', null::integer),
  (10, 'Shape each portion of dough into a smooth, round ball.', null::integer),
  (11, 'Steam the dumplings', null::integer),
  (12, 'In the last thirty minutes of cooking a stew, place the shaped dumplings right atop the stew. Push them down gently into the stew. Cover tightly and return to the oven for 25-30 minutes. The dumplings are done when they''re risen and light golden.', 1800::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053472'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053472'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000052777'::uuid, null, 'Mediterranean Pasta Salad', 'themealdb', '52777', 'https://www.themealdb.com/meal/52777', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/wvqpwt1468339226.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000052777'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'mozzarella-balls', 200::numeric, 'g', '200 g'),
  (2, 'baby-plum-tomatoes', 250::numeric, 'g', '250 g'),
  (3, 'fresh-basil', 2.5::numeric, 'g', '1  bunch'),
  (4, 'farfalle', 350::numeric, 'g', '350 g'),
  (5, 'extra-virgin-olive-oil', 45::numeric, 'ml', '3  tablespoons'),
  (6, 'green-olives', 40::numeric, 'g', '40 g'),
  (7, 'tuna', 200::numeric, 'g', '200 g'),
  (8, 'salt', 1::numeric, 'g', 'to taste'),
  (9, 'black-pepper', 0.5::numeric, 'g', 'to taste')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052777'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000052777'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000052777'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Bring a large saucepan of salted water to the boil', null::integer),
  (2, 'Add the pasta, stir once and cook for about 10 minutes or as directed on the packet.', 600::integer),
  (3, 'Meanwhile, wash the tomatoes and cut into quarters. Slice the olives. Wash the basil.', null::integer),
  (4, 'Put the tomatoes into a salad bowl and tear the basil leaves over them. Add a tablespoon of olive oil and mix.', null::integer),
  (5, 'When the pasta is ready, drain into a colander and run cold water over it to cool it quickly.', null::integer),
  (6, 'Toss the pasta into the salad bowl with the tomatoes and basil.', null::integer),
  (7, 'Add the sliced olives, drained mozzarella balls, and chunks of tuna. Mix well and let the salad rest for at least half an hour to allow the flavours to mingle.', null::integer),
  (8, 'Sprinkle the pasta with a generous grind of black pepper and drizzle with the remaining olive oil just before serving.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000052777'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000052777'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053029'::uuid, null, 'Mulukhiyah', 'themealdb', '53029', 'https://www.themealdb.com/meal/53029', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/x372ug1598733932.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053029'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'mulukhiyah', 800::numeric, 'g', '800g'),
  (2, 'onion', 1::numeric, 'count', '1 chopped'),
  (3, 'beef', 300::numeric, 'g', '300g'),
  (4, 'salt', 6::numeric, 'g', '1 tsp'),
  (5, 'garlic', 1::numeric, 'count', '1'),
  (6, 'oil', 120::numeric, 'ml', '1/2 cup')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053029'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053029'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053029'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Saute the onions in the 3-4 tablespoons olive oil', null::integer),
  (2, 'Add the beef cubes or the chicken cutlets, sear for 3-4 min on each side', 240::integer),
  (3, 'Add 1 liter of water or just enough to cover the meat', null::integer),
  (4, 'Cook over medium heat until the meat is done (I usually do this in the pressure cooker and press them for 5 min)', 300::integer),
  (5, 'Add the frozen mulukhyia and stir until it thaws completely and then comes to a boil', null::integer),
  (6, 'In another pan add the 1/4 to 1/2 cup of olive oil and the cloves of garlic and cook over medium low heat until you can smell the garlic (don’t brown it, it will become bitter)', null::integer),
  (7, 'Add the oil and garlic to the mulukhyia and lower the heat and simmer for 5-10 minutes', 600::integer),
  (8, 'Add salt to taste', null::integer),
  (9, 'Serve with a generous amount of lemon juice.', null::integer),
  (10, 'You can serve it with some short grain rice or some pita bread', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053029'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053029'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053497'::uuid, null, 'Nom Banh Chok – Cambodian Noodle Soup', 'themealdb', '53497', 'https://www.themealdb.com/meal/53497', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/6g9gif1782688663.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053497'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'chicken-thighs', 453.592::numeric, 'g', '1lb'),
  (2, 'garlic', 4::numeric, 'count', '4 Cloves Crushed'),
  (3, 'oil', 30::numeric, 'ml', '2 tablespoons'),
  (4, 'fish-sauce', 15::numeric, 'ml', '1 tablespoon'),
  (5, 'salt', 6::numeric, 'g', '1 tsp'),
  (6, 'sugar', 2.5::numeric, 'g', '1 tsp'),
  (7, 'rice-noodles', 226.796::numeric, 'g', '8 oz'),
  (8, 'bean-sprouts', 240::numeric, 'g', '2 cups'),
  (9, 'mint', 120::numeric, 'g', '1 cup'),
  (10, 'lime', 1::numeric, 'count', '1'),
  (11, 'red-chilli', 1::numeric, 'count', '1')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053497'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053497'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053497'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Heat the vegetable oil in a large pot over medium heat until it shimmers, about 2 minutes.', 120::integer),
  (2, 'Add the minced garlic and sauté until fragrant and lightly golden, about 1 minute, stirring constantly to prevent burning.', 60::integer),
  (3, 'Add the chicken pieces and cook until they turn opaque on all sides, about 5 minutes, stirring occasionally.', 300::integer),
  (4, 'Pour in the 8 cups of water and bring to a boil over high heat, which should take about 8 minutes.', 480::integer),
  (5, 'Reduce the heat to low, stir in the fish sauce, salt, and sugar, and simmer uncovered for 20 minutes to develop the flavors.', 1200::integer),
  (6, 'While the broth simmers, cook the rice noodles according to package instructions until al dente, then drain and rinse under cold water to stop the cooking.', null::integer),
  (7, 'Divide the cooked noodles evenly among four bowls.', null::integer),
  (8, 'Ladle the hot broth and chicken over the noodles in each bowl.', null::integer),
  (9, 'Top each bowl with bean sprouts, chopped mint leaves, and optional red chili slices.', null::integer),
  (10, 'Serve immediately with lime wedges on the side for squeezing over the soup.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053497'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053497'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053121'::uuid, null, 'Norwegian Potato Lefse', 'themealdb', '53121', 'https://www.themealdb.com/meal/53121', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/hxcuj01762772827.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053121'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'potato', 8::numeric, 'count', '3 Lbs'),
  (2, 'salt', 6::numeric, 'g', '1 teaspoon'),
  (3, 'sugar', 2.5::numeric, 'g', '1 teaspoon'),
  (4, 'melted-butter', 28.25::numeric, 'g', '1/4 cup'),
  (5, 'heavy-cream', 75::numeric, 'ml', '1/4 cup; 1 tablespoon'),
  (6, 'flour', 240::numeric, 'g', '1 1/2 cups; 1/2 cup'),
  (7, 'butter', 198.625::numeric, 'g', '14 tablespoons'),
  (8, 'granulated-sugar', 90::numeric, 'g', '3/4 cup')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053121'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053121'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053121'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Boil the potatoes. Peel the potatoes while still warm and run them through a potato ricer twice.', null::integer),
  (2, '▢', null::integer),
  (3, 'Let the potatoes cool in an uncovered bowl in the fridge.', null::integer),
  (4, '▢', null::integer),
  (5, 'Stir the salt, sugar, melted butter, and cream into the riced potatoes.', null::integer),
  (6, '▢', null::integer),
  (7, 'Slowly add the flour and knead by hand until you get a good consistency. Don''t add more flour than necessary! Roll the dough into a long sausage and divide into about 7 or 8 pieces if using an 18 inch griddle. If using a smaller griddle or frying pan, divide the dough into 10 – 12 pieces.', null::integer),
  (8, '▢', null::integer),
  (9, 'Roll each piece into a ball and then press into a flat circle, using the edges of your hands to form the dough into a nice circle shape without any cracks. This is important, otherwise you won''t get round lefser.', null::integer),
  (10, '▢', null::integer),
  (11, 'Heat up your griddle on medium/high heat.', null::integer),
  (12, '▢', null::integer),
  (13, 'Flour your rolling surface and roll the lefse dough into a large circle slightly smaller than your griddle or frying pan. Begin rolling with a smooth rolling pin, then switch to a corrugated rolling pin as the lefse gets thinner. Don''t use too much flour, as then the edges can become hard.', null::integer),
  (14, '▢', null::integer),
  (15, 'Roll the lefse onto your lefse stick and then gently unroll it onto your griddle. After a minute or two check the underside of the lefse for brown spots and then use the lefse stick to flip the lefse and cook on the other side.', null::integer),
  (16, '▢', null::integer),
  (17, 'Use the lefse stick to remove the lefse from the griddle and place it in a folded damp sheet or tablecloth.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053121'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053121'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053554'::uuid, null, 'Open-faced Sandwich With Potato', 'themealdb', '53554', 'https://www.themealdb.com/meal/53554', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/wooxjq1784663522.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053554'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'new-potatoes', 500::numeric, 'g', '500g'),
  (2, 'bacon', 80::numeric, 'g', '4 slices'),
  (3, 'mayonnaise', 30::numeric, 'g', '4 tablespoons'),
  (4, 'chives', 10::numeric, 'g', 'Handful'),
  (5, 'rye-bread', 160::numeric, 'g', '8 slices'),
  (6, 'onion', 2::numeric, 'count', '2'),
  (7, 'flour', 60::numeric, 'g', '1/2 cup'),
  (8, 'oil', 300::numeric, 'ml', '1 1/4 cup'),
  (9, 'salt', 1::numeric, 'g', 'Pinch')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053554'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053554'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053554'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Scrub the potatoes clean and place in a small saucepan with water and 1 tablespoon of salt. Bring to a boil and simmer the potatoes for about 10 minutes. Turn off the heat and let the potatoes stand in the water for 5 minutes. Drain the potatoes and allow to cool slightly. Remember that potatoes come in various sizes, so the cooking time may vary – if they do not easily glide off of a fork when speared and lifted out of the water, they are not done yet.', 600::integer),
  (2, 'Fry bacon slices and transfer to a dish lined with paper towels.', null::integer),
  (3, 'Peel the red onion and slice in thin rings.', null::integer),
  (4, 'Transfer the flour to a bowl and toss the onions in the flour. Remove onions and shake off excess flour.', null::integer),
  (5, 'Heat the oil in a saucepan over medium heat. You can test whether the oil is hot enough by adding a small piece of onion to the saucepan. If the oil bubbles around the onion, the oil is ready.', null::integer),
  (6, 'Transfer as many onion rings to the saucepan as can fit in one layer. Do not add too many onion rings at once.', null::integer),
  (7, 'Fry the onions for a couple of minutes until they are golden brown. Transfer onions to a dish lined with paper towels and sprinkle with salt. Repeat the process until all onions are fried.', null::integer),
  (8, 'Butter a slice of dark rye bread and arrange round potato slices (or, if the potatoes are very small, halved potatoes) on top. Top your open potato sandwich with a good mayonnaise, crispy fried onions, fried bacon and sliced chives.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053554'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053554'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053471'::uuid, null, 'Phaphatha Flatbreads', 'themealdb', '53471', 'https://www.themealdb.com/meal/53471', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/um1phx1782504510.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053471'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'flour', 500::numeric, 'g', '500g'),
  (2, 'baking-powder', 12::numeric, 'g', '1 tablespoon'),
  (3, 'salt', 9::numeric, 'g', '1 1/2 tsp'),
  (4, 'sugar', 5::numeric, 'g', '2 tsp'),
  (5, 'milk', 240::numeric, 'ml', '1 cup')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053471'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053471'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053471'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'In a stand mixer bowl, combine the dry ingredients: flour, baking powder, salt, and sugar.', null::integer),
  (2, 'With the dough hook on low, drizzle in the milk.', null::integer),
  (3, 'Continue to knead until a small ball of dough is formed.', null::integer),
  (4, 'Remove the dough from the bowl, oil the bowl lightly, and return the ball of dough to the bowl. Cover and set aside to rest for 15-30 minutes.', 1800::integer),
  (5, 'Divide the ball of dough into 12 portions, in roughly even lumps.', null::integer),
  (6, 'Heat a small amount of oil in a large, flat skillet. Flatten a ball of dough with your palm and work it into a slightly larger round with the back of your hand, leaving it a thick round about 10cm (4") in diameter. Place in the hot skillet. Repeat with as many rounds as will fit in your skillet.', null::integer),
  (7, 'After 3-4 minutes, once the bottom is slightly browned in spots, flip and cook for another 1-2 minutes on the second side.', 240::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053471'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053471'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053539'::uuid, null, 'Picadillo de Vainicas (Green Beans Picadillo)', 'themealdb', '53539', 'https://www.themealdb.com/meal/53539', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/2ncui81784396094.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053539'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'green-beans', 453.592::numeric, 'g', '1 lb'),
  (2, 'flank-steak', 240::numeric, 'g', '2 cups'),
  (3, 'onion', 0.5::numeric, 'count', '1/2 cup'),
  (4, 'black-pepper', 4.65::numeric, 'g', '1/2 cup; 1/2 tsp'),
  (5, 'garlic', 3::numeric, 'count', '3 cloves'),
  (6, 'thyme', 2.5::numeric, 'g', '1 tsp'),
  (7, 'salt', 6::numeric, 'g', '1 tsp')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053539'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053539'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053539'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'In a medium-size pot over medium heat add some olive oil, onions, pepper, and garlic and cook until onion is translucent.', null::integer),
  (2, 'In the meantime, finely chopped the green beans.', null::integer),
  (3, 'Add to the pot, the shredded meat, green beans, thyme, salt and pepper, and mix well. Add the water, cover and cook for 15 minutes, uncover and cook for 5 more minutes or until the green beans are soft.', 900::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053539'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053539'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053540'::uuid, null, 'Pollo en Salsa', 'themealdb', '53540', 'https://www.themealdb.com/meal/53540', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/4o13oe1784396585.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053540'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'chicken-thighs', 800::numeric, 'g', '4'),
  (2, 'oregano', 2.5::numeric, 'g', '1 tsp'),
  (3, 'cumin', 2.1::numeric, 'g', '1 tsp'),
  (4, 'salt', 6::numeric, 'g', '1 tsp'),
  (5, 'black-pepper', 2.3::numeric, 'g', '1 tsp'),
  (6, 'achiote-paste', 3.75::numeric, 'g', '1 1/2 tsp'),
  (7, 'garlic', 4::numeric, 'count', '4 Cloves Crushed'),
  (8, 'onion', 1::numeric, 'count', '1 medium'),
  (9, 'tomato', 1::numeric, 'count', '1 large'),
  (10, 'bell-pepper', 0.5::numeric, 'count', '1/2'),
  (11, 'broth', 480::numeric, 'ml', '2 cups')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053540'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053540'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053540'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Chopped pepper, onion and tomato and set aside. Turn on Instant Pot in sauteed setting for 8 minutes. Add a little bit of olive oil and add, onion, garlic, tomato, bell pepper, cumin, oregano salt and pepper and sauteed for 4 minutes.', 480::integer),
  (2, '​', null::integer),
  (3, 'Add the chicken and cook for 2 minutes on each side often, mixing often. Add the chicken stock , cover and set the pressure cooker on high for 20 minutes. When done release the pressure and if need it, add a little bit more salt. I like to serve it with some of the juice over rice and beans.', 120::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053540'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053540'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053081'::uuid, null, 'Potato Salad (Olivier Salad)', 'themealdb', '53081', 'https://www.themealdb.com/meal/53081', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/ebvuir1699013665.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053081'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'potato', 4::numeric, 'count', '4'),
  (2, 'carrot', 3::numeric, 'count', '3'),
  (3, 'salt', 18::numeric, 'g', '1 tbs'),
  (4, 'white-wine-vinegar', 7.5::numeric, 'ml', '1/2 tbs'),
  (5, 'eggs', 4::numeric, 'count', '4'),
  (6, 'sausages', 198.4465::numeric, 'g', '7 oz'),
  (7, 'dill', 113.398::numeric, 'g', '4 oz'),
  (8, 'peas', 400::numeric, 'g', '1 can'),
  (9, 'onion', 4::numeric, 'count', '4'),
  (10, 'mayonnaise', 120::numeric, 'g', '1 cup')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053081'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053081'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053081'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Cut the potatoes and carrots into small uniform cubes.', null::integer),
  (2, 'Place them in a large pot and fill with water.', null::integer),
  (3, 'Add salt and vinegar. Bring it to a boil over medium high heat, and then reduce the heat to medium and continue to cook until the potatoes are cooked through, about 15 minutes. Drain the potatoes and let it cool to room temperature.', 900::integer),
  (4, 'Meanwhile, cut the sausage and pickles into small cubes, and chop the green onions.', null::integer),
  (5, 'Cut the hard-boiled eggs into small cubes as well.', null::integer),
  (6, 'If using fresh dill, chop them as well.', null::integer),
  (7, 'In a large bowl, combine potatoes, carrots, sausage, pickles, peas and green onions.', null::integer),
  (8, 'Add mayo and dill and mix until well combined.', null::integer),
  (9, 'Salt and pepper to taste. Cover with a plastic wrap and refrigerate for at least 1 hour before serving.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053081'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053081'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053118'::uuid, null, 'Rømmegrøt – Norwegian Sour Cream Porridge', 'themealdb', '53118', 'https://www.themealdb.com/meal/53118', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/hyk47c1762772689.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053118'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'full-fat-sour-cream', 480::numeric, 'ml', '2 cups'),
  (2, 'flour', 90::numeric, 'g', '3/4 cup'),
  (3, 'milk', 480::numeric, 'ml', '2 cups'),
  (4, 'salt', 6::numeric, 'g', '1 tsp'),
  (5, 'sugar', 1::numeric, 'g', 'Sprinkling'),
  (6, 'cinnamon', 1::numeric, 'g', 'Sprinkling'),
  (7, 'butter', 1::numeric, 'g', 'To taste')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053118'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053118'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053118'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, '▢', null::integer),
  (2, 'Cook the sour cream in a covered saucepan on medium heat for about 5 minutes.', 300::integer),
  (3, '▢', null::integer),
  (4, 'Turn down the heat and add half of the flour and stir well with a whisk. Once the flour is fully incorporated, let the mixture continue to cook, stirring occasionally, until fat starts to release. Use a spoon to gather as much of the fat as you can in a small bowl, saving for later. (Don''t worry if you can''t get any fat – in that case you can add butter later.)', null::integer),
  (5, '▢', null::integer),
  (6, 'Whisk in the rest of the flour and then slowly add the milk, whisking constantly to avoid lumps. Let the porridge continue to cook on low heat for 5 minutes and then add salt.', 300::integer),
  (7, '▢', null::integer),
  (8, 'Serve with sugar, cinnamon, and the fat from the porridge. If you''re using lower fat sour cream you can top the rømmegrøt with some butter instead.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053118'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053118'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053470'::uuid, null, 'Seswaa', 'themealdb', '53470', 'https://www.themealdb.com/meal/53470', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/p7eid81782503889.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053470'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'beef', 1000::numeric, 'g', '1 kg'),
  (2, 'onion', 1::numeric, 'count', '1'),
  (3, 'bay-leaf', 3::numeric, 'count', '3'),
  (4, 'salt', 1::numeric, 'g', 'To taste'),
  (5, 'black-pepper', 0.5::numeric, 'g', 'Sprinkling')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053470'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053470'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053470'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Pre heat the oven to 160 degrees Celsius. Cut the meat into large chunks then brown in a dish suitable for slow cooking in the oven such as a cast iron casserole dish.', null::integer),
  (2, 'Add the whole peeled onion, salt, cracked black pepper, water and bay leaves. Bring to the boil then cover and place into the oven for 4 hours.', null::integer),
  (3, 'After 4 hours, remove from oven and place onto the stove burner in order to cook off most of the remaining liquid. Use a wooden spoon to pound or mash up the meat, the meat should fall apart quite easily. and will appear shredded. You may brown the meat further if desired.', null::integer),
  (4, 'Check seasoning then serve with polenta or the more traditional thick cornmeal porridge known as pap or sadza, and a side of green vegetables.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053470'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053470'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053435'::uuid, null, 'Stuffed Grape Leaves', 'themealdb', '53435', 'https://www.themealdb.com/meal/53435', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/oga0ax1780089591.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053435'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'rice', 185::numeric, 'g', '1 cup'),
  (2, 'broth', 480::numeric, 'ml', '2 cups'),
  (3, 'tomato-sauce', 240::numeric, 'ml', '1 cup'),
  (4, 'oil', 60::numeric, 'ml', '1/4 cup'),
  (5, 'ground-allspice', 0.625::numeric, 'g', '1/4 tsp'),
  (6, 'cinnamon', 1.3::numeric, 'g', '1/2 tsp'),
  (7, 'onion', 1::numeric, 'count', '1 chopped'),
  (8, 'raisins', 60::numeric, 'g', '1/2 cup'),
  (9, 'dill', 60::numeric, 'g', '1/2 cup'),
  (10, 'pine-nuts', 67.5::numeric, 'g', '1/2 cup'),
  (11, 'lemon', 1::numeric, 'count', 'Juice of 1'),
  (12, 'salt', 1::numeric, 'g', 'To taste'),
  (13, 'black-pepper', 0.5::numeric, 'g', 'To taste')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053435'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053435'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053435'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Wash rice in cold water until water runs clear.', null::integer),
  (2, 'Sauté onions in olive oil until tender.', null::integer),
  (3, 'Add spices and stir until fragrant.', null::integer),
  (4, 'Add remaining ingredients.', null::integer),
  (5, 'Bring to a gentle boil, then simmer for 30 minutes until all stock is absorbed and rice is tender.', 1800::integer),
  (6, 'Serve as a side dish or filling for dolmas.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053435'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053435'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053404'::uuid, null, 'Tavë Kosi Baked Lamb and Yogurt', 'themealdb', '53404', 'https://www.themealdb.com/meal/53404', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/a1mi7t1779643816.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053404'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'lamb', 600::numeric, 'g', '600g'),
  (2, 'butter', 70::numeric, 'g', '20g; 50g'),
  (3, 'oil', 30::numeric, 'ml', '2 tablespoons'),
  (4, 'rice', 70::numeric, 'g', '70g'),
  (5, 'oregano', 5::numeric, 'g', '2 tsp'),
  (6, 'garlic', 2::numeric, 'count', '2 cloves chopped'),
  (7, 'salt', 2::numeric, 'g', 'Pinch; Pinch'),
  (8, 'black-pepper', 1::numeric, 'g', 'Pinch; Pinch'),
  (9, 'flour', 15::numeric, 'g', '2 tablespoons'),
  (10, 'yogurt', 750::numeric, 'g', '750g'),
  (11, 'eggs', 6::numeric, 'count', '6')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053404'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053404'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053404'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Baking the Lamb', null::integer),
  (2, 'In a large pan (with a lid) melt the butter and olive oil together then add the diced lamb. Brown the lamb on a medium heat, this will take around 5 minutes.', 300::integer),
  (3, 'Add the garlic, oregano, 300ml of water and season with salt and pepper. Mix well before covering with the lid. Leave to simmer for 50 minutes mixing a couple of times ensuring the lamb doesn’t start to burn.', 3000::integer),
  (4, 'The juices should have nearly all boiled away so another 150ml of water should be added along with the rice. Mix altogether, bring to the boil, place the lid on and leave for just 10 minutes. It’s advised to check at around 8 minutes – you want the liquid to be evaporated with just moist coating of oily water left over the lamb and rice.', 600::integer),
  (5, 'Place the lamb and rice into a casserole dish, the mixture should fully cover the base and have at least 2 inches spare for the yogurt. Alternatively you can split into four ceramic bowls.', null::integer),
  (6, 'Making a Roux', null::integer),
  (7, 'In a small saucepan melt the butter over a medium heat and then add two tablespoons of flour while continuously stirring for two minutes (add a little extra flour if needed). The roux should not be thick but not too runny, the colour will darken slightly. Pour the roux into a bowl and keep to one side.', null::integer),
  (8, 'Making the Yogurt Mixture', null::integer),
  (9, 'In a mixing bowl add the yogurt, eggs and season with salt and pepper. Mix together then add the roux continuing to mix fast for a minute to ensure the roux and yogurt are thoroughly combined.', null::integer),
  (10, 'Pour the yogurt mixture over the baked lamb and rice and sprinkle on a little oregano.', null::integer),
  (11, 'Cooking', null::integer),
  (12, 'Place on the bottom shelf of the oven on 180 degrees for 35 minutes then move it up to the middle for a further 10 minutes. The Tavë kosi is ready when the yogurt has risen up high and a golden crust formed.', 2100::integer),
  (13, 'Leave to cool for 5 – 10 minutes before serving.', 600::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053404'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053404'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053057'::uuid, null, 'Traditional Croatian Goulash', 'themealdb', '53057', 'https://www.themealdb.com/meal/53057', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/n1hcou1628770088.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053057'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'beef', 500::numeric, 'g', '500g'),
  (2, 'onion', 2::numeric, 'count', '2 chopped'),
  (3, 'carrot', 2::numeric, 'count', '2 chopped'),
  (4, 'garlic', 2::numeric, 'count', '2 cloves'),
  (5, 'bay-leaf', 2::numeric, 'count', '2'),
  (6, 'red-wine', 200::numeric, 'ml', '200ml'),
  (7, 'mustard', 22.5::numeric, 'g', '3 tbs'),
  (8, 'salt', 18::numeric, 'g', '1tbsp'),
  (9, 'black-pepper', 1.15::numeric, 'g', '1/2 tsp'),
  (10, 'paprika', 1.25::numeric, 'g', '1/2 tsp'),
  (11, 'oil', 30::numeric, 'ml', '2 tbs')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053057'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053057'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053057'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Clean the meat from the veins if there are some and cut it into smaller pieces, 3 × 3 cm. Marinate the meat in the mustard and spices and let it sit in the refrigerator for one hour', null::integer),
  (2, 'Heat one tablespoon of pork fat or vegetable oil in a pot and fry the meat on all sides until it gets browned. Once the meat is cooked, transfer it to a plate and add another tablespoon of fat to the pot', null::integer),
  (3, 'Cut the onions very fine, peel the carrots and shred it using a grater. Cook the onions and carrots over low heat for 15 minutes. You can salt the vegetables a little to make them soften faster', 900::integer),
  (4, 'Once the vegetables have browned and become slightly mushy, add the meat and bay leaves and garlic. Pour over with wine and simmer for 10-15 minutes to allow the alcohol to evaporate. Now is the right time to add 2/3 the amount of liquid', 900::integer),
  (5, 'Cover the pot and cook over low heat for an hour, stirring occasionally. After the first hour, pour over the rest of the water or stock and cook for another 30-45 minutes', 2700::integer),
  (6, 'Allow the stew to cool slightly and serve it with a sprinkle of chopped parsley and few slices of fresh hot pepper if you like to spice it up a bit', null::integer),
  (7, 'Slice ​​some fresh bread, season the salad and simply enjoying these wonderful flavors', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053057'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053057'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053114'::uuid, null, 'Ugali – Kenyan cornmeal', 'themealdb', '53114', 'https://www.themealdb.com/meal/53114', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/smoa3h1762341142.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053114'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'white-cornmeal', 180::numeric, 'g', '1 1/2 cups')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053114'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053114'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053114'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Bring the water to a boil in a medium saucepan.', null::integer),
  (2, 'Reduce the heat to low, and stirring constantly with a whisk, slowly add the cornmeal to the boiling water. The ugali will begin to thicken quite quickly.', null::integer),
  (3, 'Continue cooking on low heat, stirring constantly with a sturdy wooden spoon, until the ugali begins to pull away from the sides of the pan, hold together, and takes on the aroma of roasted corn. Turn it out immediately onto a serving plate. If you would like, using a spoon or spatula, quickly shape it into a thick disk or round.', null::integer),
  (4, 'The ugali will continue to firm as it cools and will be thick enough to cut with a knife (similar to firm polenta).', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053114'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053114'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053325'::uuid, null, 'Venezuelan Arepas', 'themealdb', '53325', 'https://www.themealdb.com/meal/53325', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/3hcy191764376285.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053325'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'cornmeal', 240::numeric, 'g', '2 cups'),
  (2, 'salt', 6::numeric, 'g', '1 tsp'),
  (3, 'oil', 15::numeric, 'ml', '1 tablespoon')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053325'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053325'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053325'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Preheat oven to 410° F.', null::integer),
  (2, 'Pour the water into a large bowl. Make sure it is room temperature.', null::integer),
  (3, 'Add the salt. Blend well with a mixer, fork or spatula to make sure it dissolves well.', null::integer),
  (4, 'While you continue to beat the mixture, slowly add the corn meal—a little bit at a time.', null::integer),
  (5, 'Once all the flour is added, keep mixing until the corn meal, water and salt are thoroughly blended and dissolved.', null::integer),
  (6, 'Set aside the masa in its bowl. Let it rest for 5 minutes so that the flour is thoroughly hydrated. This type of corn flour does not have any gluten, so it doesn’t need to be kneaded. The masa should be smooth, firm yet malleable.', 300::integer),
  (7, 'While waiting for the 5 minutes’ rest, heat your budare (or comal, griddle, cast-iron pan or non-stick pan) over medium heat. Coat with a little bit of the oil.', 300::integer),
  (8, 'Fill a small bowl with water to wet your hands to make the arepas.', null::integer),
  (9, 'Take about 2 Tbsp of the masa in your damp hands. The masa should fit easily in your palm so that it is easy to shape into a small ball.', null::integer),
  (10, 'Cross your hands, so that one is on top of the other, with the masa ball between them. Rotate your right hand in a circle, so that you are at the same time both pressing the masa into a flat disc and keeping its round shape.', null::integer),
  (11, 'arepa making', null::integer),
  (12, 'The last step in shaping your arepa is to quickly pass and lightly press the masa disc from one hand to the other until it is about ¾ of an inch thick and 4 inches wide. Smooth the edges with your fingertips (quickly dip them into the water bowl first) so that they stay as round as possible and without cracks.', null::integer),
  (13, 'arepa making', null::integer),
  (14, 'Place your arepas in batches on the preheated surface of your budare griddle or nonstick pan. Let each side turn golden, about 4 to 5 minutes per side. Check them often so that they don’t burn.', 300::integer),
  (15, 'Once they are nicely browned on both sides, place the arepas on a baking sheet in your preheated oven for 10 minutes. They should be somewhat puffy, so that if you tap an arepa lightly on top, it will sound like you are tapping an empty box.', 600::integer),
  (16, 'Serve arepas hot, whether you stuff with them with your choice of fillings or serve solo to accompany your favorite Venezuelan guiso or stew.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053325'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053325'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053327'::uuid, null, 'Venezuelan Coconut Chicken', 'themealdb', '53327', 'https://www.themealdb.com/meal/53327', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/z2sw3o1764378271.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053327'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'chicken', 450::numeric, 'g', '2'),
  (2, 'onion', 2::numeric, 'count', '2 chopped'),
  (3, 'garlic', 1::numeric, 'count', '1 clove peeled crushed'),
  (4, 'bay-leaves', 4::numeric, 'count', '4'),
  (5, 'black-pepper', 0.5::numeric, 'g', 'Pinch'),
  (6, 'turmeric', 1::numeric, 'g', 'Pinch'),
  (7, 'cumin', 1::numeric, 'g', 'Pinch'),
  (8, 'salt', 1::numeric, 'g', 'Pinch'),
  (9, 'sugar', 7.5::numeric, 'g', '1 tablespoon'),
  (10, 'tomato', 3::numeric, 'count', '3'),
  (11, 'ginger-paste', 7.5::numeric, 'g', '1 tablespoon'),
  (12, 'oil', 80::numeric, 'ml', '1/3 cup'),
  (13, 'coconut-milk', 400::numeric, 'ml', '1 Can')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053327'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053327'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053327'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Cut the chicken up into bite size pieces. Peel and cut the onions, mince the garlic.', null::integer),
  (2, 'Assemble the rest of the ingredients and you are ready to start cooking.', null::integer),
  (3, 'Make the Dish', null::integer),
  (4, 'Heat up a fry pan over medium heat. Add the oil and when hot, sauté the onion until translucent. Remove from pan and transfer to a blender or food processor.', null::integer),
  (5, 'Add tomatoes, garlic, turmeric, cumin, sugar, ginger paste, coconut milk, water and blend smooth.', null::integer),
  (6, 'In the same pan you cooked the onion, add the chicken and brown all sides. This should take about 3 minutes.', 180::integer),
  (7, 'Add the blender ingredients and bay leaves to the pan, bring to a simmer and cook until the chicken is white inside and the liquid is creamy. (15 to 20 minutes)', 1200::integer),
  (8, 'Remove the bay leaves and serve with white rice.', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053327'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053327'::uuid);

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution, image_url)
values ('b0000000-0000-4000-8000-000000053328'::uuid, null, 'Venezuelan Shredded Beef', 'themealdb', '53328', 'https://www.themealdb.com/meal/53328', 'Recipe data and imagery: TheMealDB (https://www.themealdb.com/)', 'https://www.themealdb.com/images/media/meals/mq27gf1764436795.jpg')
on conflict (source, source_id) do nothing;
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit, raw_measure)
select 'b0000000-0000-4000-8000-000000053328'::uuid, v.position, v.ingredient_id, v.quantity, v.unit::public.quantity_unit, v.raw_measure
from (values
  (1, 'skirty-steak', 907.184::numeric, 'g', '2 Lbs'),
  (2, 'garlic', 2::numeric, 'count', '2 cloves minced'),
  (3, 'onion', 2::numeric, 'count', '1 chopped; 1 sliced'),
  (4, 'bell-pepper', 1::numeric, 'count', '1 sliced'),
  (5, 'tomato', 3::numeric, 'count', '3 sliced thinly'),
  (6, 'broth', 960::numeric, 'ml', '4 cups'),
  (7, 'worcestershire-sauce', 10::numeric, 'ml', '2 tsp'),
  (8, 'crushed-tomatoes', 7.5::numeric, 'g', '1 tablespoon'),
  (9, 'cumin', 2.1::numeric, 'g', '1 tsp'),
  (10, 'tomato-ketchup', 60::numeric, 'ml', '1/4 cup'),
  (11, 'salt', 1::numeric, 'g', 'To taste'),
  (12, 'black-pepper', 0.5::numeric, 'g', 'To taste'),
  (13, 'oil', 15::numeric, 'ml', '1 tablespoon')
) as v(position, ingredient_id, quantity, unit, raw_measure)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053328'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_ingredients where recipe_id = 'b0000000-0000-4000-8000-000000053328'::uuid);
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select 'b0000000-0000-4000-8000-000000053328'::uuid, v.position, v.instruction, v.timer_seconds
from (values
  (1, 'Season beef with salt, pepper and minced garlic', null::integer),
  (2, 'Chop 1 onion in 4 big wedges', null::integer),
  (3, 'Place in the beef pressure cooker with the 4 wedges of onion and the stock', null::integer),
  (4, 'Pressure cook for 20 minutes', 1200::integer),
  (5, 'Release the pressure and open the lid', null::integer),
  (6, 'Remove the beef and SAVE 2 cups of stock in another container', null::integer),
  (7, 'With 2 forks, shred the beef. Beef should be tender enough to so easily. If not, cook for another 10 minutes', 600::integer),
  (8, 'Press the saute button of the Instant pot. Add the olive oil', null::integer),
  (9, 'When the machine beeps, add the sliced onion, pepper and tomatoes. Cook until tender', null::integer),
  (10, 'Add the shredded beef back in the pot and mix', null::integer),
  (11, 'Pour in 1 1/2 cups of the saved stock, the Worcestershire sauce, tomato paste, ketchup and cumin. Mix', null::integer),
  (12, 'If sauce seems to dry, add a tad more of stock', null::integer),
  (13, 'Season with salt and pepper', null::integer),
  (14, 'Serve!', null::integer)
) as v(position, instruction, timer_seconds)
where exists (select 1 from public.recipes where id = 'b0000000-0000-4000-8000-000000053328'::uuid and source = 'themealdb')
  and not exists (select 1 from public.recipe_steps where recipe_id = 'b0000000-0000-4000-8000-000000053328'::uuid);

-- Backfill catalog tags, starter dish tags, and pairings.

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'apple';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'creamy']::text[]
where id = 'avocado';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 5,
  flavor_savory = 0,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'banana';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 2,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'bell-pepper';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 4,
  flavor_savory = 0,
  flavor_salty = 0,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'blueberries';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'broccoli';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'cabbage';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 3,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'carrot';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'cucumber';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 1,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'garlic';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 0,
  flavor_salty = 0,
  flavor_sour = 5,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'lemon';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 5,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'mushrooms';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'onion';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'potato';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'spinach';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'sweet-potato';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 2,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'tomato';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'zucchini';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'butter';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian']::text[]
where id = 'cheddar';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 2,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'milk';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'mozzarella';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 5,
  kitchen_tags = array['vegetarian']::text[]
where id = 'parmesan';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'yogurt';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein']::text[]
where id = 'black-beans';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['high-protein']::text[]
where id = 'chicken';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein']::text[]
where id = 'chickpeas';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein']::text[]
where id = 'eggs';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein']::text[]
where id = 'red-lentils';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein']::text[]
where id = 'tofu';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'tuna';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 0,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'baking-powder';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 3,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'black-pepper';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'bread';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'broth';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 3,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 1,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cinnamon';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 2,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'creamy']::text[]
where id = 'coconut-milk';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 2,
  flavor_savory = 2,
  flavor_salty = 1,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'crushed-tomatoes';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 2,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cumin';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 3,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'curry-powder';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'flour';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 5,
  flavor_savory = 0,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian']::text[]
where id = 'honey';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'oats';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'oil';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'pasta';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'creamy']::text[]
where id = 'peanut-butter';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'rice';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 3,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'salsa';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 0,
  flavor_salty = 5,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'salt';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 5,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'soy-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 5,
  flavor_savory = 0,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'sugar';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'tortillas';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 0,
  flavor_salty = 0,
  flavor_sour = 5,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'vinegar';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 3,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'corn';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 2,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'peas';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'green-chilli';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'turmeric-powder';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cardamom';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cloves';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'bay-leaf';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'squash';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'red-pepper-flakes';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'white-wine';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'heavy-cream';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'parsley';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'enchilada-sauce';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'shredded-monterey-jack-cheese';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'ginger-paste';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'coriander-seeds';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'chilli-powder';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'cream';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'fenugreek';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'garam-masala';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'coriander';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'beef-brisket';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'white-fish-fillets';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'nutmeg';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'double-cream';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'jerusalem-artichokes';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'leek';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'prawns';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'dill';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'gruy-re';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'thyme';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'celery';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'raw-king-prawns';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'freshly-chopped-parsley';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'cubed-feta-cheese';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'salmon';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'sake';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'sesame-seed';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'fries';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'doner-meat';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'garlic-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'hotsauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'lettuce';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'gouda-cheese';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'sour-cream';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'dried-oregano';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'bacon';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'oyster-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'chilli-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'spring-onions';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'pork';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'scallions';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'garlic-powder';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'ground-beef';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'lean-minced-beef';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'worcestershire-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'red-chilli-flakes';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'italian-seasoning';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'basil';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'quinoa';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'chili-powder';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'smoked-paprika';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'shredded-mexican-cheese';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cilantro';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'ground-ginger';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cornstarch';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'stir-fry-vegetables';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'lasagne-sheets';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'mustard';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cornmeal';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'queso-fresco';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'corn-flour';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'beef';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'oregano';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'paprika';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'cheese';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'extra-virgin-olive-oil';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'coconut';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'melted-butter';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'shortening';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'raisins';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'evaporated-milk';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'almond-essence';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'sesame-seed-oil';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'starch';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'ginger';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'bean-sprouts';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'bay-leaves';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'feta';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'apple-cider-vinegar';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'farine';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'cassava-flour';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'mayonnaise';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'beets';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'chicken-legs';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'orange-juice';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'chicken-wings';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'mint';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'cottage-cheese';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'chives';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'lemon-juice';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'fish-fillet';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'tempura-flour';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'soya-bean';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'rye-grain';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'dark-beer';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'buttermilk';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'yeast';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'seeds';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'rye-flour';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'egg-plants';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'ground-pork';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'rice-vinegar';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'fish-stock';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'creme-fraiche';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'shrimp';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'minced-pork';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'salsa-lizano';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'macaroni';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'mustard-powder';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'cayenne-pepper';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'whole-milk';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'monterey-jack-cheese';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'colby-jack-cheese';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'grits';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'self-raising-flour';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'dried-mint';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'ground-mahleb';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'lamb-leg';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'green-beans';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'white-wine-vinegar';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'mozzarella-balls';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'baby-plum-tomatoes';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'fresh-basil';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'farfalle';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'green-olives';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'mulukhiyah';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'chicken-thighs';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'fish-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'rice-noodles';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'lime';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'red-chilli';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 4,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'granulated-sugar';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'new-potatoes';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'rye-bread';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'flank-steak';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 4,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'achiote-paste';

update public.ingredients set
  cost_tier = 2,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'sausages';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'creamy']::text[]
where id = 'full-fat-sour-cream';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 4,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'tomato-sauce';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'ground-allspice';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'pine-nuts';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'lamb';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'red-wine';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'white-cornmeal';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'turmeric';

update public.ingredients set
  cost_tier = 3,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'skirty-steak';

update public.ingredients set
  cost_tier = 1,
  flavor_sweet = 0,
  flavor_savory = 2,
  flavor_salty = 0,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'tomato-ketchup';

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 10,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000001'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein', 'crispy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000002'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000003'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000004'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 4,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'vegan', 'cozy']::text[]
where id = 'f0000000-0000-4000-8000-000000000005'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 4,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian']::text[]
where id = 'f0000000-0000-4000-8000-000000000006'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'quick',
  minutes = 10,
  flavor_sweet = 4,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'crunchy']::text[]
where id = 'f0000000-0000-4000-8000-000000000007'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 5,
  flavor_sweet = 4,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'high-protein', 'creamy']::text[]
where id = 'f0000000-0000-4000-8000-000000000008'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 3,
  flavor_savory = 2,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000009'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 3,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian']::text[]
where id = 'f0000000-0000-4000-8000-000000000010'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000011'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 5,
  kitchen_tags = array['vegetarian', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000012'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 10,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000013'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'quick',
  minutes = 10,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 3,
  flavor_spicy = 1,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'creamy', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000014'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'quick',
  minutes = 10,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 1,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000015'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 1,
  flavor_spicy = 2,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000016'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 35,
  flavor_sweet = 3,
  flavor_savory = 2,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 2,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'f0000000-0000-4000-8000-000000000017'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000018'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 1,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 2,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000019'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 1,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 1,
  flavor_umami = 3,
  kitchen_tags = array['high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000020'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 20,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian']::text[]
where id = 'f0000000-0000-4000-8000-000000000021'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000022'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'creamy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000023'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 20,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan', 'crunchy']::text[]
where id = 'f0000000-0000-4000-8000-000000000024'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000025'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000026'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 40,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000027'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 2,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000028'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000029'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 40,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian', 'one-pot', 'cozy']::text[]
where id = 'f0000000-0000-4000-8000-000000000030'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 0,
  flavor_savory = 4,
  flavor_salty = 3,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['high-protein', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000031'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 3,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'cozy', 'one-pot', 'soupy']::text[]
where id = 'f0000000-0000-4000-8000-000000000032'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 1,
  flavor_sour = 2,
  flavor_spicy = 1,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'soupy', 'cozy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000033'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 35,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'soupy', 'cozy', 'creamy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000034'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 20,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'soupy', 'cozy', 'crispy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000035'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'high-protein', 'soupy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000036'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 35,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 2,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'soupy', 'cozy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000037'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 1,
  flavor_sour = 0,
  flavor_spicy = 3,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'cozy', 'one-pot', 'soupy']::text[]
where id = 'f0000000-0000-4000-8000-000000000038'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 45,
  flavor_sweet = 1,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 3,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['high-protein']::text[]
where id = 'f0000000-0000-4000-8000-000000000039'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000040'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 2,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein', 'cozy']::text[]
where id = 'f0000000-0000-4000-8000-000000000041'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 1,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'high-protein', 'crispy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000042'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'standard',
  minutes = 20,
  flavor_sweet = 1,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'crunchy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000043'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 1,
  flavor_savory = 4,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 3,
  kitchen_tags = array['vegetarian', 'high-protein', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000044'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 3,
  flavor_savory = 1,
  flavor_salty = 1,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'crunchy']::text[]
where id = 'f0000000-0000-4000-8000-000000000045'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 1,
  flavor_savory = 2,
  flavor_salty = 2,
  flavor_sour = 2,
  flavor_spicy = 0,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'crunchy']::text[]
where id = 'f0000000-0000-4000-8000-000000000046'::uuid;

update public.recipes set
  cost_tier = 2,
  effort = 'quick',
  minutes = 15,
  flavor_sweet = 2,
  flavor_savory = 2,
  flavor_salty = 1,
  flavor_sour = 3,
  flavor_spicy = 1,
  flavor_umami = 2,
  kitchen_tags = array['vegetarian', 'vegan', 'high-protein', 'creamy']::text[]
where id = 'f0000000-0000-4000-8000-000000000047'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 30,
  flavor_sweet = 0,
  flavor_savory = 3,
  flavor_salty = 2,
  flavor_sour = 1,
  flavor_spicy = 0,
  flavor_umami = 1,
  kitchen_tags = array['vegetarian', 'crispy']::text[]
where id = 'f0000000-0000-4000-8000-000000000048'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 25,
  flavor_sweet = 2,
  flavor_savory = 3,
  flavor_salty = 3,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 4,
  kitchen_tags = array['vegetarian', 'vegan']::text[]
where id = 'f0000000-0000-4000-8000-000000000049'::uuid;

update public.recipes set
  cost_tier = 1,
  effort = 'standard',
  minutes = 40,
  flavor_sweet = 4,
  flavor_savory = 1,
  flavor_salty = 0,
  flavor_sour = 0,
  flavor_spicy = 0,
  flavor_umami = 0,
  kitchen_tags = array['vegetarian', 'cozy', 'creamy', 'one-pot']::text[]
where id = 'f0000000-0000-4000-8000-000000000050'::uuid;

insert into public.ingredient_links (ingredient_id, related_id, kind)
select v.ingredient_id, v.related_id, v.kind
from (
  values
    ('apple', 'oats', 'synergy'),
    ('oats', 'apple', 'synergy'),
    ('apple', 'cinnamon', 'synergy'),
    ('cinnamon', 'apple', 'synergy'),
    ('apple', 'cabbage', 'synergy'),
    ('cabbage', 'apple', 'synergy'),
    ('apple', 'banana', 'substitute'),
    ('avocado', 'lemon', 'synergy'),
    ('lemon', 'avocado', 'synergy'),
    ('avocado', 'bread', 'synergy'),
    ('bread', 'avocado', 'synergy'),
    ('avocado', 'salt', 'synergy'),
    ('salt', 'avocado', 'synergy'),
    ('avocado', 'yogurt', 'substitute'),
    ('banana', 'oats', 'synergy'),
    ('oats', 'banana', 'synergy'),
    ('banana', 'peanut-butter', 'synergy'),
    ('peanut-butter', 'banana', 'synergy'),
    ('banana', 'yogurt', 'synergy'),
    ('yogurt', 'banana', 'synergy'),
    ('banana', 'apple', 'substitute'),
    ('bell-pepper', 'onion', 'synergy'),
    ('onion', 'bell-pepper', 'synergy'),
    ('bell-pepper', 'chicken', 'synergy'),
    ('chicken', 'bell-pepper', 'synergy'),
    ('bell-pepper', 'tortillas', 'synergy'),
    ('tortillas', 'bell-pepper', 'synergy'),
    ('bell-pepper', 'zucchini', 'substitute'),
    ('blueberries', 'yogurt', 'synergy'),
    ('yogurt', 'blueberries', 'synergy'),
    ('blueberries', 'oats', 'synergy'),
    ('oats', 'blueberries', 'synergy'),
    ('blueberries', 'honey', 'synergy'),
    ('honey', 'blueberries', 'synergy'),
    ('blueberries', 'banana', 'substitute'),
    ('broccoli', 'garlic', 'synergy'),
    ('garlic', 'broccoli', 'synergy'),
    ('broccoli', 'cheddar', 'synergy'),
    ('cheddar', 'broccoli', 'synergy'),
    ('broccoli', 'chicken', 'synergy'),
    ('chicken', 'broccoli', 'synergy'),
    ('broccoli', 'spinach', 'substitute'),
    ('cabbage', 'carrot', 'synergy'),
    ('carrot', 'cabbage', 'synergy'),
    ('cabbage', 'vinegar', 'synergy'),
    ('vinegar', 'cabbage', 'synergy'),
    ('cabbage', 'apple', 'synergy'),
    ('apple', 'cabbage', 'synergy'),
    ('cabbage', 'spinach', 'substitute'),
    ('carrot', 'cabbage', 'synergy'),
    ('cabbage', 'carrot', 'synergy'),
    ('carrot', 'cumin', 'synergy'),
    ('cumin', 'carrot', 'synergy'),
    ('carrot', 'honey', 'synergy'),
    ('honey', 'carrot', 'synergy'),
    ('carrot', 'sweet-potato', 'substitute'),
    ('cucumber', 'yogurt', 'synergy'),
    ('yogurt', 'cucumber', 'synergy'),
    ('cucumber', 'tomato', 'synergy'),
    ('tomato', 'cucumber', 'synergy'),
    ('cucumber', 'vinegar', 'synergy'),
    ('vinegar', 'cucumber', 'synergy'),
    ('cucumber', 'cabbage', 'substitute'),
    ('garlic', 'tomato', 'synergy'),
    ('tomato', 'garlic', 'synergy'),
    ('garlic', 'onion', 'synergy'),
    ('onion', 'garlic', 'synergy'),
    ('garlic', 'butter', 'synergy'),
    ('butter', 'garlic', 'synergy'),
    ('garlic', 'onion', 'substitute'),
    ('lemon', 'avocado', 'synergy'),
    ('avocado', 'lemon', 'synergy'),
    ('lemon', 'chicken', 'synergy'),
    ('chicken', 'lemon', 'synergy'),
    ('lemon', 'yogurt', 'synergy'),
    ('yogurt', 'lemon', 'synergy'),
    ('lemon', 'vinegar', 'substitute'),
    ('mushrooms', 'garlic', 'synergy'),
    ('garlic', 'mushrooms', 'synergy'),
    ('mushrooms', 'butter', 'synergy'),
    ('butter', 'mushrooms', 'synergy'),
    ('mushrooms', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'mushrooms', 'synergy'),
    ('mushrooms', 'tofu', 'substitute'),
    ('onion', 'garlic', 'synergy'),
    ('garlic', 'onion', 'synergy'),
    ('onion', 'bell-pepper', 'synergy'),
    ('bell-pepper', 'onion', 'synergy'),
    ('onion', 'potato', 'synergy'),
    ('potato', 'onion', 'synergy'),
    ('onion', 'garlic', 'substitute'),
    ('potato', 'onion', 'synergy'),
    ('onion', 'potato', 'synergy'),
    ('potato', 'cheddar', 'synergy'),
    ('cheddar', 'potato', 'synergy'),
    ('potato', 'eggs', 'synergy'),
    ('eggs', 'potato', 'synergy'),
    ('potato', 'sweet-potato', 'substitute'),
    ('spinach', 'eggs', 'synergy'),
    ('eggs', 'spinach', 'synergy'),
    ('spinach', 'garlic', 'synergy'),
    ('garlic', 'spinach', 'synergy'),
    ('spinach', 'chickpeas', 'synergy'),
    ('chickpeas', 'spinach', 'synergy'),
    ('spinach', 'cabbage', 'substitute'),
    ('sweet-potato', 'cumin', 'synergy'),
    ('cumin', 'sweet-potato', 'synergy'),
    ('sweet-potato', 'black-beans', 'synergy'),
    ('black-beans', 'sweet-potato', 'synergy'),
    ('sweet-potato', 'salsa', 'synergy'),
    ('salsa', 'sweet-potato', 'synergy'),
    ('sweet-potato', 'potato', 'substitute'),
    ('tomato', 'garlic', 'synergy'),
    ('garlic', 'tomato', 'synergy'),
    ('tomato', 'basil', 'synergy'),
    ('basil', 'tomato', 'synergy'),
    ('tomato', 'mozzarella', 'synergy'),
    ('mozzarella', 'tomato', 'synergy'),
    ('tomato', 'crushed-tomatoes', 'substitute'),
    ('zucchini', 'garlic', 'synergy'),
    ('garlic', 'zucchini', 'synergy'),
    ('zucchini', 'eggs', 'synergy'),
    ('eggs', 'zucchini', 'synergy'),
    ('zucchini', 'parmesan', 'synergy'),
    ('parmesan', 'zucchini', 'synergy'),
    ('zucchini', 'bell-pepper', 'substitute'),
    ('butter', 'bread', 'synergy'),
    ('bread', 'butter', 'synergy'),
    ('butter', 'garlic', 'synergy'),
    ('garlic', 'butter', 'synergy'),
    ('butter', 'eggs', 'synergy'),
    ('eggs', 'butter', 'synergy'),
    ('butter', 'oil', 'substitute'),
    ('cheddar', 'bread', 'synergy'),
    ('bread', 'cheddar', 'synergy'),
    ('cheddar', 'tomato', 'synergy'),
    ('tomato', 'cheddar', 'synergy'),
    ('cheddar', 'potato', 'synergy'),
    ('potato', 'cheddar', 'synergy'),
    ('cheddar', 'mozzarella', 'substitute'),
    ('milk', 'oats', 'synergy'),
    ('oats', 'milk', 'synergy'),
    ('milk', 'eggs', 'synergy'),
    ('eggs', 'milk', 'synergy'),
    ('milk', 'butter', 'synergy'),
    ('butter', 'milk', 'synergy'),
    ('milk', 'coconut-milk', 'substitute'),
    ('mozzarella', 'tomato', 'synergy'),
    ('tomato', 'mozzarella', 'synergy'),
    ('mozzarella', 'basil', 'synergy'),
    ('basil', 'mozzarella', 'synergy'),
    ('mozzarella', 'tortillas', 'synergy'),
    ('tortillas', 'mozzarella', 'synergy'),
    ('mozzarella', 'cheddar', 'substitute'),
    ('parmesan', 'pasta', 'synergy'),
    ('pasta', 'parmesan', 'synergy'),
    ('parmesan', 'butter', 'synergy'),
    ('butter', 'parmesan', 'synergy'),
    ('parmesan', 'lemon', 'synergy'),
    ('lemon', 'parmesan', 'synergy'),
    ('parmesan', 'cheddar', 'substitute'),
    ('yogurt', 'honey', 'synergy'),
    ('honey', 'yogurt', 'synergy'),
    ('yogurt', 'cucumber', 'synergy'),
    ('cucumber', 'yogurt', 'synergy'),
    ('yogurt', 'chickpeas', 'synergy'),
    ('chickpeas', 'yogurt', 'synergy'),
    ('yogurt', 'sour-cream', 'substitute'),
    ('black-beans', 'rice', 'synergy'),
    ('rice', 'black-beans', 'synergy'),
    ('black-beans', 'cumin', 'synergy'),
    ('cumin', 'black-beans', 'synergy'),
    ('black-beans', 'salsa', 'synergy'),
    ('salsa', 'black-beans', 'synergy'),
    ('black-beans', 'chickpeas', 'substitute'),
    ('chicken', 'broccoli', 'synergy'),
    ('broccoli', 'chicken', 'synergy'),
    ('chicken', 'garlic', 'synergy'),
    ('garlic', 'chicken', 'synergy'),
    ('chicken', 'lemon', 'synergy'),
    ('lemon', 'chicken', 'synergy'),
    ('chicken', 'tofu', 'substitute'),
    ('chickpeas', 'cumin', 'synergy'),
    ('cumin', 'chickpeas', 'synergy'),
    ('chickpeas', 'lemon', 'synergy'),
    ('lemon', 'chickpeas', 'synergy'),
    ('chickpeas', 'spinach', 'synergy'),
    ('spinach', 'chickpeas', 'synergy'),
    ('chickpeas', 'black-beans', 'substitute'),
    ('eggs', 'spinach', 'synergy'),
    ('spinach', 'eggs', 'synergy'),
    ('eggs', 'cheddar', 'synergy'),
    ('cheddar', 'eggs', 'synergy'),
    ('eggs', 'bread', 'synergy'),
    ('bread', 'eggs', 'synergy'),
    ('eggs', 'tofu', 'substitute'),
    ('red-lentils', 'cumin', 'synergy'),
    ('cumin', 'red-lentils', 'synergy'),
    ('red-lentils', 'coconut-milk', 'synergy'),
    ('coconut-milk', 'red-lentils', 'synergy'),
    ('red-lentils', 'carrot', 'synergy'),
    ('carrot', 'red-lentils', 'synergy'),
    ('red-lentils', 'chickpeas', 'substitute'),
    ('tofu', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'tofu', 'synergy'),
    ('tofu', 'rice', 'synergy'),
    ('rice', 'tofu', 'synergy'),
    ('tofu', 'garlic', 'synergy'),
    ('garlic', 'tofu', 'synergy'),
    ('tofu', 'chicken', 'substitute'),
    ('tuna', 'yogurt', 'synergy'),
    ('yogurt', 'tuna', 'synergy'),
    ('tuna', 'cucumber', 'synergy'),
    ('cucumber', 'tuna', 'synergy'),
    ('tuna', 'pasta', 'synergy'),
    ('pasta', 'tuna', 'synergy'),
    ('tuna', 'chickpeas', 'substitute'),
    ('baking-powder', 'flour', 'synergy'),
    ('flour', 'baking-powder', 'synergy'),
    ('baking-powder', 'milk', 'synergy'),
    ('milk', 'baking-powder', 'synergy'),
    ('black-pepper', 'salt', 'synergy'),
    ('salt', 'black-pepper', 'synergy'),
    ('black-pepper', 'eggs', 'synergy'),
    ('eggs', 'black-pepper', 'synergy'),
    ('black-pepper', 'cumin', 'substitute'),
    ('bread', 'butter', 'synergy'),
    ('butter', 'bread', 'synergy'),
    ('bread', 'eggs', 'synergy'),
    ('eggs', 'bread', 'synergy'),
    ('bread', 'avocado', 'synergy'),
    ('avocado', 'bread', 'synergy'),
    ('bread', 'tortillas', 'substitute'),
    ('broth', 'rice', 'synergy'),
    ('rice', 'broth', 'synergy'),
    ('broth', 'onion', 'synergy'),
    ('onion', 'broth', 'synergy'),
    ('broth', 'carrot', 'synergy'),
    ('carrot', 'broth', 'synergy'),
    ('broth', 'soy-sauce', 'substitute'),
    ('cinnamon', 'apple', 'synergy'),
    ('apple', 'cinnamon', 'synergy'),
    ('cinnamon', 'oats', 'synergy'),
    ('oats', 'cinnamon', 'synergy'),
    ('cinnamon', 'sugar', 'synergy'),
    ('sugar', 'cinnamon', 'synergy'),
    ('cinnamon', 'honey', 'substitute'),
    ('coconut-milk', 'curry-powder', 'synergy'),
    ('curry-powder', 'coconut-milk', 'synergy'),
    ('coconut-milk', 'chickpeas', 'synergy'),
    ('chickpeas', 'coconut-milk', 'synergy'),
    ('coconut-milk', 'rice', 'synergy'),
    ('rice', 'coconut-milk', 'synergy'),
    ('coconut-milk', 'milk', 'substitute'),
    ('crushed-tomatoes', 'garlic', 'synergy'),
    ('garlic', 'crushed-tomatoes', 'synergy'),
    ('crushed-tomatoes', 'pasta', 'synergy'),
    ('pasta', 'crushed-tomatoes', 'synergy'),
    ('crushed-tomatoes', 'onion', 'synergy'),
    ('onion', 'crushed-tomatoes', 'synergy'),
    ('crushed-tomatoes', 'tomato', 'substitute'),
    ('cumin', 'chickpeas', 'synergy'),
    ('chickpeas', 'cumin', 'synergy'),
    ('cumin', 'black-beans', 'synergy'),
    ('black-beans', 'cumin', 'synergy'),
    ('cumin', 'sweet-potato', 'synergy'),
    ('sweet-potato', 'cumin', 'synergy'),
    ('cumin', 'curry-powder', 'substitute'),
    ('curry-powder', 'coconut-milk', 'synergy'),
    ('coconut-milk', 'curry-powder', 'synergy'),
    ('curry-powder', 'chickpeas', 'synergy'),
    ('chickpeas', 'curry-powder', 'synergy'),
    ('curry-powder', 'rice', 'synergy'),
    ('rice', 'curry-powder', 'synergy'),
    ('curry-powder', 'cumin', 'substitute'),
    ('flour', 'eggs', 'synergy'),
    ('eggs', 'flour', 'synergy'),
    ('flour', 'milk', 'synergy'),
    ('milk', 'flour', 'synergy'),
    ('flour', 'butter', 'synergy'),
    ('butter', 'flour', 'synergy'),
    ('flour', 'oats', 'substitute'),
    ('honey', 'yogurt', 'synergy'),
    ('yogurt', 'honey', 'synergy'),
    ('honey', 'oats', 'synergy'),
    ('oats', 'honey', 'synergy'),
    ('honey', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'honey', 'synergy'),
    ('honey', 'sugar', 'substitute'),
    ('oats', 'milk', 'synergy'),
    ('milk', 'oats', 'synergy'),
    ('oats', 'banana', 'synergy'),
    ('banana', 'oats', 'synergy'),
    ('oats', 'honey', 'synergy'),
    ('honey', 'oats', 'synergy'),
    ('oats', 'rice', 'substitute'),
    ('oil', 'garlic', 'synergy'),
    ('garlic', 'oil', 'synergy'),
    ('oil', 'eggs', 'synergy'),
    ('eggs', 'oil', 'synergy'),
    ('oil', 'potato', 'synergy'),
    ('potato', 'oil', 'synergy'),
    ('oil', 'butter', 'substitute'),
    ('pasta', 'crushed-tomatoes', 'synergy'),
    ('crushed-tomatoes', 'pasta', 'synergy'),
    ('pasta', 'garlic', 'synergy'),
    ('garlic', 'pasta', 'synergy'),
    ('pasta', 'parmesan', 'synergy'),
    ('parmesan', 'pasta', 'synergy'),
    ('pasta', 'rice', 'substitute'),
    ('peanut-butter', 'banana', 'synergy'),
    ('banana', 'peanut-butter', 'synergy'),
    ('peanut-butter', 'bread', 'synergy'),
    ('bread', 'peanut-butter', 'synergy'),
    ('peanut-butter', 'honey', 'synergy'),
    ('honey', 'peanut-butter', 'synergy'),
    ('peanut-butter', 'yogurt', 'substitute'),
    ('rice', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'rice', 'synergy'),
    ('rice', 'eggs', 'synergy'),
    ('eggs', 'rice', 'synergy'),
    ('rice', 'black-beans', 'synergy'),
    ('black-beans', 'rice', 'synergy'),
    ('rice', 'pasta', 'substitute'),
    ('salsa', 'tortillas', 'synergy'),
    ('tortillas', 'salsa', 'synergy'),
    ('salsa', 'black-beans', 'synergy'),
    ('black-beans', 'salsa', 'synergy'),
    ('salsa', 'eggs', 'synergy'),
    ('eggs', 'salsa', 'synergy'),
    ('salsa', 'crushed-tomatoes', 'substitute'),
    ('salt', 'black-pepper', 'synergy'),
    ('black-pepper', 'salt', 'synergy'),
    ('salt', 'eggs', 'synergy'),
    ('eggs', 'salt', 'synergy'),
    ('salt', 'soy-sauce', 'substitute'),
    ('soy-sauce', 'rice', 'synergy'),
    ('rice', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'tofu', 'synergy'),
    ('tofu', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'garlic', 'synergy'),
    ('garlic', 'soy-sauce', 'synergy'),
    ('soy-sauce', 'salt', 'substitute'),
    ('sugar', 'cinnamon', 'synergy'),
    ('cinnamon', 'sugar', 'synergy'),
    ('sugar', 'butter', 'synergy'),
    ('butter', 'sugar', 'synergy'),
    ('sugar', 'flour', 'synergy'),
    ('flour', 'sugar', 'synergy'),
    ('sugar', 'honey', 'substitute'),
    ('tortillas', 'salsa', 'synergy'),
    ('salsa', 'tortillas', 'synergy'),
    ('tortillas', 'black-beans', 'synergy'),
    ('black-beans', 'tortillas', 'synergy'),
    ('tortillas', 'chicken', 'synergy'),
    ('chicken', 'tortillas', 'synergy'),
    ('tortillas', 'bread', 'substitute'),
    ('vinegar', 'cabbage', 'synergy'),
    ('cabbage', 'vinegar', 'synergy'),
    ('vinegar', 'cucumber', 'synergy'),
    ('cucumber', 'vinegar', 'synergy'),
    ('vinegar', 'oil', 'synergy'),
    ('oil', 'vinegar', 'synergy'),
    ('vinegar', 'lemon', 'substitute'),
    ('corn', 'black-beans', 'synergy'),
    ('black-beans', 'corn', 'synergy'),
    ('corn', 'butter', 'synergy'),
    ('butter', 'corn', 'synergy'),
    ('corn', 'cumin', 'synergy'),
    ('cumin', 'corn', 'synergy'),
    ('corn', 'peas', 'substitute'),
    ('peas', 'pasta', 'synergy'),
    ('pasta', 'peas', 'synergy'),
    ('peas', 'butter', 'synergy'),
    ('butter', 'peas', 'synergy'),
    ('peas', 'rice', 'synergy'),
    ('rice', 'peas', 'synergy'),
    ('peas', 'corn', 'substitute'),
    ('green-chilli', 'rice', 'synergy'),
    ('rice', 'green-chilli', 'synergy'),
    ('green-chilli', 'yogurt', 'synergy'),
    ('yogurt', 'green-chilli', 'synergy'),
    ('red-pepper-flakes', 'rice', 'synergy'),
    ('rice', 'red-pepper-flakes', 'synergy'),
    ('red-pepper-flakes', 'yogurt', 'synergy'),
    ('yogurt', 'red-pepper-flakes', 'synergy'),
    ('parsley', 'garlic', 'synergy'),
    ('garlic', 'parsley', 'synergy'),
    ('parsley', 'lemon', 'synergy'),
    ('lemon', 'parsley', 'synergy'),
    ('shredded-monterey-jack-cheese', 'bread', 'synergy'),
    ('bread', 'shredded-monterey-jack-cheese', 'synergy'),
    ('shredded-monterey-jack-cheese', 'tomato', 'synergy'),
    ('tomato', 'shredded-monterey-jack-cheese', 'synergy'),
    ('shredded-monterey-jack-cheese', 'cheddar', 'substitute'),
    ('chilli-powder', 'rice', 'synergy'),
    ('rice', 'chilli-powder', 'synergy'),
    ('chilli-powder', 'yogurt', 'synergy'),
    ('yogurt', 'chilli-powder', 'synergy'),
    ('beef-brisket', 'garlic', 'synergy'),
    ('garlic', 'beef-brisket', 'synergy'),
    ('beef-brisket', 'onion', 'synergy'),
    ('onion', 'beef-brisket', 'synergy'),
    ('beef-brisket', 'tofu', 'substitute'),
    ('white-fish-fillets', 'lemon', 'synergy'),
    ('lemon', 'white-fish-fillets', 'synergy'),
    ('white-fish-fillets', 'rice', 'synergy'),
    ('rice', 'white-fish-fillets', 'synergy'),
    ('white-fish-fillets', 'chickpeas', 'substitute'),
    ('prawns', 'lemon', 'synergy'),
    ('lemon', 'prawns', 'synergy'),
    ('prawns', 'rice', 'synergy'),
    ('rice', 'prawns', 'synergy'),
    ('prawns', 'chickpeas', 'substitute'),
    ('dill', 'garlic', 'synergy'),
    ('garlic', 'dill', 'synergy'),
    ('dill', 'lemon', 'synergy'),
    ('lemon', 'dill', 'synergy'),
    ('gruy-re', 'bread', 'synergy'),
    ('bread', 'gruy-re', 'synergy'),
    ('gruy-re', 'tomato', 'synergy'),
    ('tomato', 'gruy-re', 'synergy'),
    ('gruy-re', 'cheddar', 'substitute'),
    ('raw-king-prawns', 'lemon', 'synergy'),
    ('lemon', 'raw-king-prawns', 'synergy'),
    ('raw-king-prawns', 'rice', 'synergy'),
    ('rice', 'raw-king-prawns', 'synergy'),
    ('raw-king-prawns', 'chickpeas', 'substitute'),
    ('freshly-chopped-parsley', 'garlic', 'synergy'),
    ('garlic', 'freshly-chopped-parsley', 'synergy'),
    ('freshly-chopped-parsley', 'lemon', 'synergy'),
    ('lemon', 'freshly-chopped-parsley', 'synergy'),
    ('cubed-feta-cheese', 'bread', 'synergy'),
    ('bread', 'cubed-feta-cheese', 'synergy'),
    ('cubed-feta-cheese', 'tomato', 'synergy'),
    ('tomato', 'cubed-feta-cheese', 'synergy'),
    ('cubed-feta-cheese', 'cheddar', 'substitute'),
    ('salmon', 'lemon', 'synergy'),
    ('lemon', 'salmon', 'synergy'),
    ('salmon', 'rice', 'synergy'),
    ('rice', 'salmon', 'synergy'),
    ('salmon', 'chickpeas', 'substitute'),
    ('doner-meat', 'garlic', 'synergy'),
    ('garlic', 'doner-meat', 'synergy'),
    ('doner-meat', 'onion', 'synergy'),
    ('onion', 'doner-meat', 'synergy'),
    ('doner-meat', 'tofu', 'substitute'),
    ('hotsauce', 'rice', 'synergy'),
    ('rice', 'hotsauce', 'synergy'),
    ('hotsauce', 'yogurt', 'synergy'),
    ('yogurt', 'hotsauce', 'synergy'),
    ('lettuce', 'garlic', 'synergy'),
    ('garlic', 'lettuce', 'synergy'),
    ('lettuce', 'lemon', 'synergy'),
    ('lemon', 'lettuce', 'synergy'),
    ('gouda-cheese', 'bread', 'synergy'),
    ('bread', 'gouda-cheese', 'synergy'),
    ('gouda-cheese', 'tomato', 'synergy'),
    ('tomato', 'gouda-cheese', 'synergy'),
    ('gouda-cheese', 'cheddar', 'substitute'),
    ('sour-cream', 'yogurt', 'substitute'),
    ('bacon', 'garlic', 'synergy'),
    ('garlic', 'bacon', 'synergy'),
    ('bacon', 'onion', 'synergy'),
    ('onion', 'bacon', 'synergy'),
    ('bacon', 'tofu', 'substitute'),
    ('oyster-sauce', 'lemon', 'synergy'),
    ('lemon', 'oyster-sauce', 'synergy'),
    ('oyster-sauce', 'rice', 'synergy'),
    ('rice', 'oyster-sauce', 'synergy'),
    ('oyster-sauce', 'chickpeas', 'substitute'),
    ('chilli-sauce', 'rice', 'synergy'),
    ('rice', 'chilli-sauce', 'synergy'),
    ('chilli-sauce', 'yogurt', 'synergy'),
    ('yogurt', 'chilli-sauce', 'synergy'),
    ('pork', 'garlic', 'synergy'),
    ('garlic', 'pork', 'synergy'),
    ('pork', 'onion', 'synergy'),
    ('onion', 'pork', 'synergy'),
    ('pork', 'tofu', 'substitute'),
    ('ground-beef', 'garlic', 'synergy'),
    ('garlic', 'ground-beef', 'synergy'),
    ('ground-beef', 'onion', 'synergy'),
    ('onion', 'ground-beef', 'synergy'),
    ('ground-beef', 'tofu', 'substitute'),
    ('lean-minced-beef', 'garlic', 'synergy'),
    ('garlic', 'lean-minced-beef', 'synergy'),
    ('lean-minced-beef', 'onion', 'synergy'),
    ('onion', 'lean-minced-beef', 'synergy'),
    ('lean-minced-beef', 'tofu', 'substitute'),
    ('red-chilli-flakes', 'rice', 'synergy'),
    ('rice', 'red-chilli-flakes', 'synergy'),
    ('red-chilli-flakes', 'yogurt', 'synergy'),
    ('yogurt', 'red-chilli-flakes', 'synergy'),
    ('basil', 'garlic', 'synergy'),
    ('garlic', 'basil', 'synergy'),
    ('basil', 'lemon', 'synergy'),
    ('lemon', 'basil', 'synergy'),
    ('basil', 'tomato', 'synergy'),
    ('tomato', 'basil', 'synergy'),
    ('basil', 'mozzarella', 'synergy'),
    ('mozzarella', 'basil', 'synergy'),
    ('quinoa', 'rice', 'substitute'),
    ('chili-powder', 'rice', 'synergy'),
    ('rice', 'chili-powder', 'synergy'),
    ('chili-powder', 'yogurt', 'synergy'),
    ('yogurt', 'chili-powder', 'synergy'),
    ('smoked-paprika', 'rice', 'synergy'),
    ('rice', 'smoked-paprika', 'synergy'),
    ('smoked-paprika', 'yogurt', 'synergy'),
    ('yogurt', 'smoked-paprika', 'synergy'),
    ('shredded-mexican-cheese', 'bread', 'synergy'),
    ('bread', 'shredded-mexican-cheese', 'synergy'),
    ('shredded-mexican-cheese', 'tomato', 'synergy'),
    ('tomato', 'shredded-mexican-cheese', 'synergy'),
    ('shredded-mexican-cheese', 'cheddar', 'substitute'),
    ('cilantro', 'garlic', 'synergy'),
    ('garlic', 'cilantro', 'synergy'),
    ('cilantro', 'lemon', 'synergy'),
    ('lemon', 'cilantro', 'synergy'),
    ('queso-fresco', 'bread', 'synergy'),
    ('bread', 'queso-fresco', 'synergy'),
    ('queso-fresco', 'tomato', 'synergy'),
    ('tomato', 'queso-fresco', 'synergy'),
    ('queso-fresco', 'cheddar', 'substitute'),
    ('beef', 'garlic', 'synergy'),
    ('garlic', 'beef', 'synergy'),
    ('beef', 'onion', 'synergy'),
    ('onion', 'beef', 'synergy'),
    ('beef', 'tofu', 'substitute'),
    ('paprika', 'rice', 'synergy'),
    ('rice', 'paprika', 'synergy'),
    ('paprika', 'yogurt', 'synergy'),
    ('yogurt', 'paprika', 'synergy'),
    ('cheese', 'bread', 'synergy'),
    ('bread', 'cheese', 'synergy'),
    ('cheese', 'tomato', 'synergy'),
    ('tomato', 'cheese', 'synergy'),
    ('cheese', 'cheddar', 'substitute'),
    ('feta', 'bread', 'synergy'),
    ('bread', 'feta', 'synergy'),
    ('feta', 'tomato', 'synergy'),
    ('tomato', 'feta', 'synergy'),
    ('feta', 'cheddar', 'substitute'),
    ('chicken-legs', 'garlic', 'synergy'),
    ('garlic', 'chicken-legs', 'synergy'),
    ('chicken-legs', 'onion', 'synergy'),
    ('onion', 'chicken-legs', 'synergy'),
    ('chicken-legs', 'tofu', 'substitute'),
    ('chicken-wings', 'garlic', 'synergy'),
    ('garlic', 'chicken-wings', 'synergy'),
    ('chicken-wings', 'onion', 'synergy'),
    ('onion', 'chicken-wings', 'synergy'),
    ('chicken-wings', 'tofu', 'substitute'),
    ('mint', 'garlic', 'synergy'),
    ('garlic', 'mint', 'synergy'),
    ('mint', 'lemon', 'synergy'),
    ('lemon', 'mint', 'synergy'),
    ('cottage-cheese', 'bread', 'synergy'),
    ('bread', 'cottage-cheese', 'synergy'),
    ('cottage-cheese', 'tomato', 'synergy'),
    ('tomato', 'cottage-cheese', 'synergy'),
    ('cottage-cheese', 'cheddar', 'substitute'),
    ('chives', 'garlic', 'synergy'),
    ('garlic', 'chives', 'synergy'),
    ('chives', 'lemon', 'synergy'),
    ('lemon', 'chives', 'synergy'),
    ('fish-fillet', 'lemon', 'synergy'),
    ('lemon', 'fish-fillet', 'synergy'),
    ('fish-fillet', 'rice', 'synergy'),
    ('rice', 'fish-fillet', 'synergy'),
    ('fish-fillet', 'chickpeas', 'substitute'),
    ('ground-pork', 'garlic', 'synergy'),
    ('garlic', 'ground-pork', 'synergy'),
    ('ground-pork', 'onion', 'synergy'),
    ('onion', 'ground-pork', 'synergy'),
    ('ground-pork', 'tofu', 'substitute'),
    ('fish-stock', 'lemon', 'synergy'),
    ('lemon', 'fish-stock', 'synergy'),
    ('fish-stock', 'rice', 'synergy'),
    ('rice', 'fish-stock', 'synergy'),
    ('fish-stock', 'chickpeas', 'substitute'),
    ('shrimp', 'lemon', 'synergy'),
    ('lemon', 'shrimp', 'synergy'),
    ('shrimp', 'rice', 'synergy'),
    ('rice', 'shrimp', 'synergy'),
    ('shrimp', 'chickpeas', 'substitute'),
    ('minced-pork', 'garlic', 'synergy'),
    ('garlic', 'minced-pork', 'synergy'),
    ('minced-pork', 'onion', 'synergy'),
    ('onion', 'minced-pork', 'synergy'),
    ('minced-pork', 'tofu', 'substitute'),
    ('salsa-lizano', 'rice', 'synergy'),
    ('rice', 'salsa-lizano', 'synergy'),
    ('salsa-lizano', 'yogurt', 'synergy'),
    ('yogurt', 'salsa-lizano', 'synergy'),
    ('cayenne-pepper', 'rice', 'synergy'),
    ('rice', 'cayenne-pepper', 'synergy'),
    ('cayenne-pepper', 'yogurt', 'synergy'),
    ('yogurt', 'cayenne-pepper', 'synergy'),
    ('monterey-jack-cheese', 'bread', 'synergy'),
    ('bread', 'monterey-jack-cheese', 'synergy'),
    ('monterey-jack-cheese', 'tomato', 'synergy'),
    ('tomato', 'monterey-jack-cheese', 'synergy'),
    ('monterey-jack-cheese', 'cheddar', 'substitute'),
    ('colby-jack-cheese', 'bread', 'synergy'),
    ('bread', 'colby-jack-cheese', 'synergy'),
    ('colby-jack-cheese', 'tomato', 'synergy'),
    ('tomato', 'colby-jack-cheese', 'synergy'),
    ('colby-jack-cheese', 'cheddar', 'substitute'),
    ('dried-mint', 'garlic', 'synergy'),
    ('garlic', 'dried-mint', 'synergy'),
    ('dried-mint', 'lemon', 'synergy'),
    ('lemon', 'dried-mint', 'synergy'),
    ('lamb-leg', 'garlic', 'synergy'),
    ('garlic', 'lamb-leg', 'synergy'),
    ('lamb-leg', 'onion', 'synergy'),
    ('onion', 'lamb-leg', 'synergy'),
    ('lamb-leg', 'tofu', 'substitute'),
    ('mozzarella-balls', 'bread', 'synergy'),
    ('bread', 'mozzarella-balls', 'synergy'),
    ('mozzarella-balls', 'tomato', 'synergy'),
    ('tomato', 'mozzarella-balls', 'synergy'),
    ('mozzarella-balls', 'cheddar', 'substitute'),
    ('fresh-basil', 'garlic', 'synergy'),
    ('garlic', 'fresh-basil', 'synergy'),
    ('fresh-basil', 'lemon', 'synergy'),
    ('lemon', 'fresh-basil', 'synergy'),
    ('fresh-basil', 'tomato', 'synergy'),
    ('tomato', 'fresh-basil', 'synergy'),
    ('fresh-basil', 'mozzarella', 'synergy'),
    ('mozzarella', 'fresh-basil', 'synergy'),
    ('chicken-thighs', 'garlic', 'synergy'),
    ('garlic', 'chicken-thighs', 'synergy'),
    ('chicken-thighs', 'onion', 'synergy'),
    ('onion', 'chicken-thighs', 'synergy'),
    ('chicken-thighs', 'tofu', 'substitute'),
    ('fish-sauce', 'lemon', 'synergy'),
    ('lemon', 'fish-sauce', 'synergy'),
    ('fish-sauce', 'rice', 'synergy'),
    ('rice', 'fish-sauce', 'synergy'),
    ('fish-sauce', 'chickpeas', 'substitute'),
    ('red-chilli', 'rice', 'synergy'),
    ('rice', 'red-chilli', 'synergy'),
    ('red-chilli', 'yogurt', 'synergy'),
    ('yogurt', 'red-chilli', 'synergy'),
    ('flank-steak', 'garlic', 'synergy'),
    ('garlic', 'flank-steak', 'synergy'),
    ('flank-steak', 'onion', 'synergy'),
    ('onion', 'flank-steak', 'synergy'),
    ('flank-steak', 'tofu', 'substitute'),
    ('achiote-paste', 'rice', 'synergy'),
    ('rice', 'achiote-paste', 'synergy'),
    ('achiote-paste', 'yogurt', 'synergy'),
    ('yogurt', 'achiote-paste', 'synergy'),
    ('sausages', 'garlic', 'synergy'),
    ('garlic', 'sausages', 'synergy'),
    ('sausages', 'onion', 'synergy'),
    ('onion', 'sausages', 'synergy'),
    ('sausages', 'tofu', 'substitute'),
    ('full-fat-sour-cream', 'yogurt', 'substitute'),
    ('lamb', 'garlic', 'synergy'),
    ('garlic', 'lamb', 'synergy'),
    ('lamb', 'onion', 'synergy'),
    ('onion', 'lamb', 'synergy'),
    ('lamb', 'tofu', 'substitute'),
    ('skirty-steak', 'garlic', 'synergy'),
    ('garlic', 'skirty-steak', 'synergy'),
    ('skirty-steak', 'onion', 'synergy'),
    ('onion', 'skirty-steak', 'synergy'),
    ('skirty-steak', 'tofu', 'substitute')
) as v(ingredient_id, related_id, kind)
where exists (select 1 from public.ingredients i where i.id = v.ingredient_id)
  and exists (select 1 from public.ingredients i where i.id = v.related_id)
on conflict do nothing;
