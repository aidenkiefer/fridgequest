-- Local development data only. Counts are whole items unless the label
-- specifies a slice, clove, etc. Weigh grains and pasta dry, canned foods
-- drained. Each catalog ID doubles as its icon key.
insert into public.ingredients (id, name, category, icon_key, default_unit)
values
  ('apple', 'Apple', 'produce', 'apple', 'count'),
  ('avocado', 'Avocado', 'produce', 'avocado', 'count'),
  ('banana', 'Banana', 'produce', 'banana', 'count'),
  ('bell-pepper', 'Bell pepper', 'produce', 'bell-pepper', 'count'),
  ('blueberries', 'Blueberries', 'produce', 'blueberries', 'g'),
  ('broccoli', 'Broccoli', 'produce', 'broccoli', 'g'),
  ('cabbage', 'Cabbage', 'produce', 'cabbage', 'g'),
  ('carrot', 'Carrot', 'produce', 'carrot', 'count'),
  ('cucumber', 'Cucumber', 'produce', 'cucumber', 'count'),
  ('garlic', 'Garlic cloves', 'produce', 'garlic', 'count'),
  ('lemon', 'Lemon', 'produce', 'lemon', 'count'),
  ('mushrooms', 'Mushrooms', 'produce', 'mushrooms', 'g'),
  ('onion', 'Onion', 'produce', 'onion', 'count'),
  ('potato', 'Potato', 'produce', 'potato', 'count'),
  ('spinach', 'Spinach', 'produce', 'spinach', 'g'),
  ('sweet-potato', 'Sweet potato', 'produce', 'sweet-potato', 'count'),
  ('tomato', 'Tomato', 'produce', 'tomato', 'count'),
  ('zucchini', 'Zucchini', 'produce', 'zucchini', 'count'),

  ('butter', 'Butter', 'dairy', 'butter', 'g'),
  ('cheddar', 'Cheddar cheese', 'dairy', 'cheddar', 'g'),
  ('milk', 'Milk', 'dairy', 'milk', 'ml'),
  ('mozzarella', 'Mozzarella', 'dairy', 'mozzarella', 'g'),
  ('parmesan', 'Parmesan', 'dairy', 'parmesan', 'g'),
  ('yogurt', 'Plain yogurt', 'dairy', 'yogurt', 'g'),

  ('black-beans', 'Canned black beans (drained)', 'protein', 'black-beans', 'g'),
  ('chicken', 'Boneless chicken breast', 'protein', 'chicken', 'g'),
  ('chickpeas', 'Canned chickpeas (drained)', 'protein', 'chickpeas', 'g'),
  ('eggs', 'Eggs', 'protein', 'eggs', 'count'),
  ('red-lentils', 'Dry red lentils', 'protein', 'red-lentils', 'g'),
  ('tofu', 'Firm tofu', 'protein', 'tofu', 'g'),
  ('tuna', 'Canned tuna (drained)', 'protein', 'tuna', 'g'),

  ('baking-powder', 'Baking powder', 'pantry', 'baking-powder', 'g'),
  ('black-pepper', 'Ground black pepper', 'pantry', 'black-pepper', 'g'),
  ('bread', 'Bread slices', 'pantry', 'bread', 'count'),
  ('broth', 'Vegetable broth', 'pantry', 'broth', 'ml'),
  ('cinnamon', 'Ground cinnamon', 'pantry', 'cinnamon', 'g'),
  ('coconut-milk', 'Canned coconut milk', 'pantry', 'coconut-milk', 'ml'),
  ('crushed-tomatoes', 'Crushed tomatoes', 'pantry', 'crushed-tomatoes', 'g'),
  ('cumin', 'Ground cumin', 'pantry', 'cumin', 'g'),
  ('curry-powder', 'Curry powder', 'pantry', 'curry-powder', 'g'),
  ('flour', 'All-purpose flour', 'pantry', 'flour', 'g'),
  ('honey', 'Honey', 'pantry', 'honey', 'g'),
  ('oats', 'Rolled oats', 'pantry', 'oats', 'g'),
  ('oil', 'Cooking oil', 'pantry', 'oil', 'ml'),
  ('pasta', 'Dry pasta', 'pantry', 'pasta', 'g'),
  ('peanut-butter', 'Peanut butter', 'pantry', 'peanut-butter', 'g'),
  ('rice', 'White rice (dry)', 'pantry', 'rice', 'g'),
  ('salsa', 'Salsa', 'pantry', 'salsa', 'g'),
  ('salt', 'Salt', 'pantry', 'salt', 'g'),
  ('soy-sauce', 'Soy sauce', 'pantry', 'soy-sauce', 'ml'),
  ('sugar', 'Sugar', 'pantry', 'sugar', 'g'),
  ('tortillas', 'Flour tortillas', 'pantry', 'tortillas', 'count'),
  ('vinegar', 'Vinegar', 'pantry', 'vinegar', 'ml'),

  ('corn', 'Frozen corn', 'other', 'corn', 'g'),
  ('peas', 'Frozen peas', 'other', 'peas', 'g')
on conflict (id) do nothing;

-- Original FridgeQuest recipes, not imports. No external text or artwork.
-- Each row keeps a dish together: [catalog ID, amount in default_unit]
-- and [instruction, optional timer in seconds]. Tap water is a kitchen
-- utility, not tracked stock. All quantities are for the whole recipe.
with starters (id, title, items, steps) as (
  values
    ('f0000000-0000-4000-8000-000000000001'::uuid, 'Golden Skillet Eggs',
      '[["eggs",2],["oil",5],["salt",1]]'::jsonb,
      '[
        ["Beat the eggs and salt with a fork until streak-free."],
        ["Warm the oil in a small nonstick skillet over medium-low heat."],
        ["Pour in the eggs. Fold from the edges to the center for about 3 minutes, until firm with no liquid egg left.",180]
      ]'::jsonb),
    ('f0000000-0000-4000-8000-000000000002', 'Crispy Rice and Egg Bowl',
      '[["rice",80],["eggs",2],["oil",10],["salt",1]]',
      '[
        ["Cook the rice in water according to the package. Fluff and leave uncovered for 5 minutes.",300],
        ["Heat the oil in a nonstick skillet over medium heat. Press the rice into a thin layer and crisp for 4 minutes.",240],
        ["Beat the eggs with the salt. Break up the rice and fold in the eggs until fully set and 160°F (71°C), about 3 minutes.",180]
      ]'),
    ('f0000000-0000-4000-8000-000000000003', 'Spinach Cheddar Fold',
      '[["eggs",2],["spinach",50],["cheddar",25],["butter",5]]',
      '[
        ["Beat the eggs and grate the cheddar."],
        ["Melt the butter in a small skillet over medium heat. Stir the spinach until wilted, about 2 minutes.",120],
        ["Spread out the leaves and pour in the eggs. Turn the heat to low and cover until the eggs set, about 4 minutes.",240],
        ["Sprinkle on the cheese and fold in half. Serve once melted and the eggs are firm throughout at 160°F (71°C)."]
      ]'),
    ('f0000000-0000-4000-8000-000000000004', 'Egg in a Toast Window',
      '[["bread",1],["eggs",1],["butter",8],["salt",1]]',
      '[
        ["Cut a wide circle from the middle of the bread with a drinking glass."],
        ["Melt the butter in a skillet over medium-low heat. Toast the frame and circle for 2 minutes.",120],
        ["Flip both pieces, crack the egg into the hole and sprinkle with salt. Cover for about 5 minutes, until the white and yolk are firm.",300]
      ]'),
    ('f0000000-0000-4000-8000-000000000005', 'Cinnamon Apple Oats',
      '[["apple",1],["oats",50],["milk",240],["cinnamon",1]]',
      '[
        ["Core the apple. Grate half and dice the rest."],
        ["Bring the milk, grated apple and cinnamon to a gentle simmer in a small pot."],
        ["Stir in the oats and cook over low heat for 5 minutes, stirring often until creamy. Top with the diced apple.",300]
      ]'),
    ('f0000000-0000-4000-8000-000000000006', 'Banana Oat Griddle Cakes',
      '[["banana",1],["oats",40],["eggs",1],["oil",5]]',
      '[
        ["Mash the peeled banana until smooth. Beat in the egg, stir in the oats and rest for 10 minutes.",600],
        ["Warm the oil in a nonstick skillet over medium-low heat. Spoon in four small rounds and cook for 3 minutes.",180],
        ["Flip carefully and cook for another 3 minutes, until the centers are set and reach 160°F (71°C).",180]
      ]'),
    ('f0000000-0000-4000-8000-000000000007', 'Blueberry Yogurt Crunch',
      '[["blueberries",80],["yogurt",170],["oats",30],["honey",10]]',
      '[
        ["Toast the oats in a dry skillet over medium heat, stirring for 4 minutes until fragrant. Tip onto a plate to cool.",240],
        ["Crush half the berries with the honey and swirl through the yogurt."],
        ["Scatter the toasted oats and remaining berries over the top just before eating."]
      ]'),
    ('f0000000-0000-4000-8000-000000000008', 'Peanut Butter Banana Shake',
      '[["banana",1],["milk",180],["peanut-butter",20],["yogurt",60]]',
      '[
        ["Pour the cold milk into a blender and spoon in the yogurt and peanut butter."],
        ["Peel the banana and break it into the blender. Secure the lid."],
        ["Blend until smooth, then pour into a tall glass."]
      ]'),
    ('f0000000-0000-4000-8000-000000000009', 'Buttery French Toast',
      '[["bread",2],["eggs",1],["milk",50],["butter",10],["cinnamon",1],["sugar",5]]',
      '[
        ["Whisk the egg, milk, cinnamon and sugar in a shallow bowl. Dip each slice on both sides."],
        ["Melt the butter in a wide skillet over medium-low heat. Cook the slices until golden underneath, about 3 minutes.",180],
        ["Flip and cook for another 3 minutes or until the egg is set and the centers reach 160°F (71°C).",180]
      ]'),
    ('f0000000-0000-4000-8000-000000000010', 'Blueberry Skillet Pancakes',
      '[["flour",120],["baking-powder",5],["sugar",10],["eggs",1],["milk",160],["blueberries",80],["oil",10]]',
      '[
        ["Mix flour, baking powder and sugar. Whisk the egg with the milk, then stir into the dry mix just until combined."],
        ["Wipe a skillet with some of the oil over medium heat. Spoon in small rounds and dot with berries."],
        ["Cook until bubbles open on top, about 2 minutes.",120],
        ["Flip and cook for about 2 more minutes, until golden, no wet batter remains and the centers reach 160°F (71°C).",120],
        ["Repeat with the remaining oil, batter and berries. Split the stack between two plates."]
      ]'),
    ('f0000000-0000-4000-8000-000000000011', 'Tomato Cheddar Melt',
      '[["bread",2],["tomato",1],["cheddar",50],["butter",10]]',
      '[
        ["Slice the tomato and pat it dry. Grate the cheddar."],
        ["Layer the tomato between two layers of cheese inside the bread. Spread butter on both outer faces."],
        ["Toast in a covered skillet over medium-low heat for 3 minutes.",180],
        ["Flip and toast for about 3 more minutes, until crisp with melted cheese.",180]
      ]'),
    ('f0000000-0000-4000-8000-000000000012', 'Garlic Mushroom Toasts',
      '[["bread",2],["mushrooms",150],["garlic",1],["butter",15],["salt",1]]',
      '[
        ["Slice the mushrooms, mince the garlic and toast the bread."],
        ["Melt the butter in a wide pan over medium-high heat. Brown the mushrooms for about 6 minutes, stirring occasionally.",360],
        ["Stir in the garlic and salt for 1 minute. Spoon the mushrooms and pan juices onto the toast.",60]
      ]'),
    ('f0000000-0000-4000-8000-000000000013', 'Smashed Chickpea Sandwich',
      '[["chickpeas",120],["yogurt",30],["vinegar",5],["salt",1],["spinach",20],["bread",2]]',
      '[
        ["Rinse the drained chickpeas and pat dry. Roughly mash them with a fork."],
        ["Stir in the yogurt, vinegar and salt. Spread the mixture thickly on one slice."],
        ["Add the spinach and close the sandwich. Press lightly and cut into triangles."]
      ]'),
    ('f0000000-0000-4000-8000-000000000014', 'Lemony Avocado Toast',
      '[["avocado",1],["lemon",1],["bread",2],["salt",1],["black-pepper",0.5]]',
      '[
        ["Toast the bread until firm and golden."],
        ["Zest the lemon and squeeze out 2 teaspoons of juice. Scoop the avocado flesh into a bowl."],
        ["Mash the avocado with the juice and salt. Spread on toast and finish with the zest and pepper."]
      ]'),
    ('f0000000-0000-4000-8000-000000000015', 'Tuna and Cucumber Wraps',
      '[["tuna",120],["cucumber",1],["yogurt",40],["black-pepper",0.5],["tortillas",2]]',
      '[
        ["Halve a small cucumber lengthwise and scoop out the seeds. Cut the flesh into thin sticks."],
        ["Flake the tuna into a bowl and stir in the yogurt and pepper."],
        ["Divide the tuna and cucumber sticks between the tortillas. Tuck in the ends and roll tightly."]
      ]'),
    ('f0000000-0000-4000-8000-000000000016', 'Black Bean Quesadillas',
      '[["black-beans",150],["salsa",50],["cheddar",60],["tortillas",2]]',
      '[
        ["Mash the drained beans with the salsa and grate the cheese."],
        ["Spread beans over half of each tortilla, top with cheese and fold closed."],
        ["Toast both in a dry skillet over medium heat for 3 minutes.",180],
        ["Flip and cook for about 3 more minutes, until hot and crisp. Cut into wedges.",180]
      ]'),
    ('f0000000-0000-4000-8000-000000000017', 'Sweet Potato Tacos',
      '[["sweet-potato",1],["oil",10],["cumin",2],["salt",1],["tortillas",3],["salsa",60]]',
      '[
        ["Heat the oven to 425°F (220°C). Scrub a medium sweet potato and cut it into small cubes."],
        ["Toss with oil, cumin and salt. Spread on a baking sheet and roast until tender, about 25 minutes.",1500],
        ["Warm the tortillas in a dry pan. Fill them with the roasted cubes and spoon salsa on top."]
      ]'),
    ('f0000000-0000-4000-8000-000000000018', 'Skillet Tortilla Pizza',
      '[["tortillas",1],["crushed-tomatoes",35],["mozzarella",50],["bell-pepper",1],["oil",5]]',
      '[
        ["Slice the pepper thinly and shred the mozzarella. Soften the pepper in oil over medium heat for 5 minutes, then transfer to a plate.",300],
        ["Lower the heat and lay the tortilla in the pan. Spread on the tomatoes, then add the peppers and cheese."],
        ["Cover and cook until melted with a crisp base, about 4 minutes. Slide out and slice.",240]
      ]'),
    ('f0000000-0000-4000-8000-000000000019', 'Spinach Egg Breakfast Wrap',
      '[["eggs",2],["spinach",40],["oil",5],["tortillas",1],["salsa",25]]',
      '[
        ["Warm the tortilla briefly in a dry skillet and set it on a plate. Beat the eggs."],
        ["Heat the oil over medium heat. Add the spinach and stir until wilted."],
        ["Add the eggs and scramble until fully set, about 3 minutes. Spoon onto the tortilla, add salsa and roll.",180]
      ]'),
    ('f0000000-0000-4000-8000-000000000020', 'Chicken and Pepper Fajitas',
      '[["chicken",250],["bell-pepper",1],["onion",1],["oil",15],["cumin",2],["salt",2],["tortillas",4]]',
      '[
        ["Slice the onion and pepper. On a separate board, cut chicken into thin strips. Wash hands and clean the board and knife."],
        ["Heat the oil over medium-high heat. Cook the onion and pepper until browned at the edges, about 5 minutes.",300],
        ["Add chicken, cumin and salt. Stir-fry for about 7 minutes, until a thermometer reads 165°F (74°C) in the thickest strips.",420],
        ["Using clean utensils, divide the filling among warm tortillas and fold to serve."]
      ]'),
    ('f0000000-0000-4000-8000-000000000021', 'Lemon Butter Pasta',
      '[["pasta",100],["lemon",1],["butter",15],["parmesan",20],["salt",3]]',
      '[
        ["Boil the pasta in water with the salt according to the package. Save a mug of cooking water before draining."],
        ["Finely grate the Parmesan and lemon zest. Squeeze 1 tablespoon of lemon juice."],
        ["Off the heat, toss the hot pasta with butter, zest, juice and a splash of pasta water. Stir in the cheese until glossy."]
      ]'),
    ('f0000000-0000-4000-8000-000000000022', 'Tomato Spinach Pasta',
      '[["pasta",180],["crushed-tomatoes",300],["garlic",2],["oil",15],["spinach",80],["salt",2]]',
      '[
        ["Boil pasta in water as directed on the package and drain."],
        ["Meanwhile, mince garlic and stir it in oil over medium heat until fragrant. Add tomatoes and salt."],
        ["Simmer the sauce uncovered for 8 minutes, stirring occasionally.",480],
        ["Fold in the spinach until wilted, then toss with the pasta. Divide into two bowls."]
      ]'),
    ('f0000000-0000-4000-8000-000000000023', 'Broccoli Mac and Cheddar',
      '[["pasta",180],["broccoli",160],["cheddar",90],["butter",15],["flour",15],["milk",220]]',
      '[
        ["Cut broccoli into small florets. Boil pasta as directed in water, adding broccoli for the final 3 minutes. Drain."],
        ["Melt the butter over medium heat. Whisk in the flour for 1 minute.",60],
        ["Gradually whisk in the milk. Simmer and stir until thickened, about 4 minutes.",240],
        ["Remove from the heat and stir in grated cheddar. Fold in the pasta and broccoli."]
      ]'),
    ('f0000000-0000-4000-8000-000000000024', 'Peanut Noodles with Carrot Ribbons',
      '[["pasta",100],["peanut-butter",30],["soy-sauce",15],["vinegar",10],["carrot",1]]',
      '[
        ["Peel the carrot into long ribbons. Cook pasta in boiling water as directed, adding the ribbons in the last minute."],
        ["Whisk the peanut butter with soy sauce, vinegar and 2 tablespoons of hot pasta water."],
        ["Drain the pasta and ribbons. Toss with the sauce until evenly coated."]
      ]'),
    ('f0000000-0000-4000-8000-000000000025', 'Tuna and Pea Pasta Salad',
      '[["pasta",150],["peas",100],["tuna",120],["yogurt",70],["vinegar",10],["salt",1]]',
      '[
        ["Boil pasta in water according to the package. Cook the peas as directed until steaming throughout."],
        ["Drain both, rinse under cool running water and drain again."],
        ["Mix yogurt, vinegar and salt. Flake in tuna, then stir in the pasta and peas and serve immediately."]
      ]'),
    ('f0000000-0000-4000-8000-000000000026', 'Crispy Garlic Zucchini Pasta',
      '[["pasta",100],["zucchini",1],["garlic",2],["oil",15],["bread",1],["salt",1]]',
      '[
        ["Boil the pasta in water as directed. Crumble the bread, thinly slice the zucchini and mince the garlic."],
        ["Toast the crumbs in half the oil over medium heat until golden, about 3 minutes. Set aside.",180],
        ["Add the rest of the oil, zucchini and salt. Cook over medium-high heat for 5 minutes until browned.",300],
        ["Stir in garlic until fragrant. Add the drained pasta, toss and top with the crumbs."]
      ]'),
    ('f0000000-0000-4000-8000-000000000027', 'Baked Mozzarella Pasta',
      '[["pasta",180],["mozzarella",100],["crushed-tomatoes",300],["garlic",1],["salt",2]]',
      '[
        ["Heat the oven to 400°F (200°C). Boil pasta in water for 2 minutes less than the package recommends. Drain."],
        ["Mix crushed tomatoes, minced garlic and salt in a small baking dish. Stir in pasta and top with torn mozzarella."],
        ["Bake until the pasta is tender and the center reaches 165°F (74°C), about 20 minutes. Let cool slightly before serving.",1200]
      ]'),
    ('f0000000-0000-4000-8000-000000000028', 'Black Bean Salsa Rice',
      '[["rice",140],["black-beans",200],["salsa",100],["corn",120],["cheddar",40]]',
      '[
        ["Cook the rice in water according to the package. Grate the cheddar."],
        ["Cook the corn as directed. Stir in the beans and salsa and heat until steaming, about 4 minutes.",240],
        ["Spoon the mixture over two bowls of rice and sprinkle with cheese."]
      ]'),
    ('f0000000-0000-4000-8000-000000000029', 'Garlic Soy Tofu Bowl',
      '[["rice",80],["tofu",150],["garlic",1],["soy-sauce",15],["oil",10],["honey",10]]',
      '[
        ["Cook the rice in water according to the package. Pat the tofu dry and cube it."],
        ["Brown the tofu in oil over medium-high heat, turning for about 8 minutes.",480],
        ["Mix minced garlic, soy sauce and honey. Lower the heat, pour over the tofu and stir until glazed, about 1 minute.",60],
        ["Spoon the tofu and glaze over the rice."]
      ]'),
    ('f0000000-0000-4000-8000-000000000030', 'Mushroom Rice Pilaf',
      '[["rice",150],["mushrooms",200],["onion",1],["butter",20],["broth",320]]',
      '[
        ["Dice the onion and slice the mushrooms. Sauté both in butter over medium heat until browned, about 8 minutes.",480],
        ["Stir in the dry rice until coated. Add the broth and bring to a boil."],
        ["Cover tightly and reduce heat to low. Cook for about 18 minutes until the rice is tender and broth absorbed.",1080],
        ["Rest covered off the heat for 5 minutes, then fluff with a fork.",300]
      ]'),
    ('f0000000-0000-4000-8000-000000000031', 'Chicken Broccoli Rice Bowls',
      '[["rice",150],["chicken",250],["broccoli",200],["soy-sauce",25],["oil",15],["garlic",2]]',
      '[
        ["Cook rice in water as directed. Cut broccoli into florets and mince garlic. Cube chicken separately and clean hands, knife and board."],
        ["Heat the oil over medium-high heat. Brown the chicken for 5 minutes, turning often.",300],
        ["Add broccoli, garlic, soy sauce and 3 tablespoons of water. Cover and steam for about 5 minutes.",300],
        ["Check the thickest chicken pieces with a thermometer. Once they reach 165°F (74°C) and broccoli is tender, serve over rice with clean utensils."]
      ]'),
    ('f0000000-0000-4000-8000-000000000032', 'Coconut Chickpea Curry',
      '[["chickpeas",240],["coconut-milk",200],["curry-powder",6],["spinach",100],["onion",1],["oil",10],["salt",2]]',
      '[
        ["Dice the onion. Soften it in oil over medium heat for 5 minutes.",300],
        ["Stir in the curry powder until fragrant. Add chickpeas, coconut milk and salt."],
        ["Simmer uncovered for 10 minutes, stirring occasionally. Crush a few beans to thicken the sauce.",600],
        ["Fold in the spinach and cook until wilted. Ladle into two bowls."]
      ]'),
    ('f0000000-0000-4000-8000-000000000033', 'Red Lentil Tomato Soup',
      '[["red-lentils",120],["carrot",1],["broth",650],["crushed-tomatoes",200],["cumin",2]]',
      '[
        ["Rinse and drain the lentils. Peel and grate the carrot."],
        ["Put lentils, carrot, broth and cumin in a pot. Bring to a boil, then simmer for about 18 minutes until tender.",1080],
        ["Stir in the tomatoes and simmer for 5 more minutes. Whisk to break up the lentils and serve.",300]
      ]'),
    ('f0000000-0000-4000-8000-000000000034', 'Potato Corn Chowder',
      '[["potato",2],["corn",180],["onion",1],["butter",15],["broth",400],["milk",150]]',
      '[
        ["Dice the onion and cube two medium potatoes. Soften the onion in butter over medium heat for 5 minutes.",300],
        ["Add potatoes and broth. Bring to a boil and simmer until the potato crushes easily, about 15 minutes.",900],
        ["Mash some potato against the pot. Add the corn and simmer for the package cooking time until steaming hot."],
        ["Stir in the milk and warm gently without boiling."]
      ]'),
    ('f0000000-0000-4000-8000-000000000035', 'Tomato Soup with Toast Croutons',
      '[["crushed-tomatoes",400],["broth",250],["garlic",2],["butter",15],["bread",2]]',
      '[
        ["Mince garlic and cook in the butter over medium-low heat until fragrant, about 1 minute.",60],
        ["Add the tomatoes and broth. Bring to a simmer and cook for 12 minutes, stirring occasionally.",720],
        ["Toast the bread until crisp and cut it into cubes. Scatter over the soup just before serving."]
      ]'),
    ('f0000000-0000-4000-8000-000000000036', 'Egg Ribbon Soup',
      '[["broth",450],["eggs",2],["spinach",40],["soy-sauce",10]]',
      '[
        ["Bring the broth and soy sauce to a simmer. Roughly chop the spinach and beat the eggs in a cup."],
        ["Add spinach. Stir the simmering broth in one direction and slowly pour in the eggs in a thin stream."],
        ["Simmer gently until the ribbons are fully set, about 2 minutes, then ladle into bowls.",120]
      ]'),
    ('f0000000-0000-4000-8000-000000000037', 'Black Bean Sweet Potato Chili',
      '[["black-beans",240],["sweet-potato",1],["crushed-tomatoes",250],["broth",200],["salsa",80],["cumin",3]]',
      '[
        ["Peel a medium sweet potato and cut it into half-inch cubes."],
        ["Combine the cubes, tomatoes, broth, salsa and cumin in a saucepan. Bring to a boil."],
        ["Cover and simmer for about 20 minutes until the cubes are tender.",1200],
        ["Stir in the beans and simmer uncovered for 5 minutes. Mash a few cubes into the chili to thicken it.",300]
      ]'),
    ('f0000000-0000-4000-8000-000000000038', 'Golden Coconut Lentils',
      '[["red-lentils",140],["coconut-milk",200],["broth",400],["curry-powder",5],["garlic",2]]',
      '[
        ["Rinse and drain the lentils. Finely grate the garlic."],
        ["Combine all ingredients in a pot and bring to a gentle boil, stirring well."],
        ["Lower the heat and simmer uncovered for 20 minutes, stirring often until soft. Loosen with a splash of water if needed.",1200]
      ]'),
    ('f0000000-0000-4000-8000-000000000039', 'Sheet Pan Lemon Chicken',
      '[["chicken",300],["potato",2],["lemon",1],["oil",20],["garlic",2],["salt",3]]',
      '[
        ["Heat the oven to 425°F (220°C). Cube two medium potatoes, toss with half the oil and salt and roast on a sheet pan for 15 minutes.",900],
        ["Mix lemon juice, crushed garlic and remaining oil and salt. Coat two thin chicken breasts and place beside potatoes. Discard unused marinade and wash hands."],
        ["Roast for about 20 minutes, until a thermometer reads 165°F (74°C) in the thickest part of each breast and potatoes are tender.",1200],
        ["Transfer the chicken and potatoes to plates with clean utensils."]
      ]'),
    ('f0000000-0000-4000-8000-000000000040', 'Roasted Broccoli and Chickpeas',
      '[["broccoli",300],["chickpeas",240],["oil",20],["salt",2],["yogurt",80],["lemon",1]]',
      '[
        ["Heat the oven to 425°F (220°C). Pat the chickpeas dry and cut broccoli into bite-size florets."],
        ["Toss both with oil and salt. Roast on a wide baking sheet for 22 minutes, until crisp at the edges.",1320],
        ["Mix the yogurt with the lemon zest and 1 tablespoon of juice. Spoon over the warm vegetables."]
      ]'),
    ('f0000000-0000-4000-8000-000000000041', 'Loaded Cheddar Potato',
      '[["potato",1],["cheddar",35],["yogurt",30],["salsa",40],["black-beans",80]]',
      '[
        ["Scrub a large potato and pierce it several times with a fork. Microwave on a microwave-safe plate for 4 minutes.",240],
        ["Turn carefully and cook for 3 more minutes or until tender throughout. Let it rest while you grate the cheese.",180],
        ["Heat the beans with the salsa in a small saucepan until hot. Split the potato, fluff the center and fill with beans, cheese and yogurt."]
      ]'),
    ('f0000000-0000-4000-8000-000000000042', 'Pepper Potato Hash',
      '[["potato",2],["bell-pepper",1],["onion",1],["oil",20],["salt",2],["eggs",2]]',
      '[
        ["Dice two medium potatoes, the onion and pepper. Simmer the potatoes in water until just tender, about 7 minutes. Drain well.",420],
        ["Heat the oil over medium-high heat. Add vegetables and salt. Cook until crisp and golden, about 10 minutes, turning occasionally.",600],
        ["Make two wells and crack an egg into each. Lower the heat, cover and cook until whites and yolks are firm, about 6 minutes.",360]
      ]'),
    ('f0000000-0000-4000-8000-000000000043', 'Cabbage and Carrot Stir-Fry',
      '[["cabbage",250],["carrot",1],["tofu",180],["oil",15],["soy-sauce",20],["vinegar",10]]',
      '[
        ["Shred the cabbage and grate the carrot. Pat the tofu dry and crumble it into bite-size pieces."],
        ["Heat the oil in a wide skillet over medium-high heat. Brown the tofu for about 6 minutes.",360],
        ["Add cabbage and carrot. Toss until crisp-tender, about 5 minutes. Stir in soy sauce and vinegar and serve hot.",300]
      ]'),
    ('f0000000-0000-4000-8000-000000000044', 'Garlicky Tomato Eggs',
      '[["crushed-tomatoes",250],["garlic",2],["eggs",2],["oil",10],["salt",1],["bread",2]]',
      '[
        ["Slice garlic and soften in the oil in a small skillet over medium heat. Add tomatoes and salt."],
        ["Simmer until thick enough to hold a spoon trail, about 7 minutes.",420],
        ["Make two hollows and crack an egg into each. Cover and cook gently until whites and yolks are firm, about 7 minutes.",420],
        ["Toast the bread and use it to scoop up the eggs and sauce."]
      ]'),
    ('f0000000-0000-4000-8000-000000000045', 'Crunchy Apple Slaw',
      '[["apple",1],["cabbage",200],["carrot",1],["yogurt",60],["vinegar",15],["honey",10],["salt",1]]',
      '[
        ["Whisk the yogurt, vinegar, honey and salt in a large bowl."],
        ["Core the apple and cut into matchsticks. Shred the cabbage and grate the carrot."],
        ["Toss everything with the dressing and chill for 10 minutes before serving.",600]
      ]'),
    ('f0000000-0000-4000-8000-000000000046', 'Cucumber Chickpea Salad',
      '[["cucumber",1],["tomato",2],["chickpeas",200],["oil",15],["vinegar",15],["salt",2]]',
      '[
        ["Dice the cucumber and tomatoes. Rinse and drain the chickpeas."],
        ["Whisk the vinegar and salt until dissolved, then whisk in the oil."],
        ["Toss the vegetables and chickpeas with the dressing. Let stand for 5 minutes to catch the tomato juices.",300]
      ]'),
    ('f0000000-0000-4000-8000-000000000047', 'Avocado Corn Salad',
      '[["avocado",1],["corn",150],["black-beans",150],["lemon",1],["cumin",1],["salt",1]]',
      '[
        ["Cook the corn as directed until steaming throughout. Drain and spread on a plate to cool."],
        ["Whisk the juice of the lemon with the cumin and salt. Cut avocado flesh into cubes and coat in the dressing."],
        ["Gently fold in the beans and cooled corn. Serve straight away."]
      ]'),
    ('f0000000-0000-4000-8000-000000000048', 'Crisp Zucchini Fritters',
      '[["zucchini",1],["eggs",1],["flour",40],["salt",2],["oil",15],["yogurt",40]]',
      '[
        ["Grate a medium zucchini and toss with salt. Rest for 10 minutes, then squeeze very dry in a clean towel.",600],
        ["Mix with the beaten egg and flour. Heat oil in a skillet over medium heat and press the batter into four thin patties."],
        ["Cook until golden underneath, about 4 minutes.",240],
        ["Flip and cook for about 4 more minutes until crisp, cooked through and at least 160°F (71°C) inside. Spoon yogurt on top.",240]
      ]'),
    ('f0000000-0000-4000-8000-000000000049', 'Honey Soy Mushroom Bowl',
      '[["rice",80],["mushrooms",180],["spinach",60],["oil",10],["soy-sauce",15],["honey",10]]',
      '[
        ["Cook the rice in water according to the package and slice the mushrooms."],
        ["Heat oil in a wide pan over medium-high heat. Spread out the mushrooms and brown for about 7 minutes, turning occasionally.",420],
        ["Stir in soy sauce and honey, then fold in spinach until wilted. Spoon everything over the hot rice."]
      ]'),
    ('f0000000-0000-4000-8000-000000000050', 'Cinnamon Rice Pudding',
      '[["rice",80],["milk",500],["sugar",25],["cinnamon",1]]',
      '[
        ["Bring the milk and dry rice to a gentle simmer in a heavy saucepan, stirring to keep rice off the bottom."],
        ["Cook over low heat for about 30 minutes, stirring frequently until the rice is tender and creamy. Add water if it gets too thick.",1800],
        ["Stir in the sugar and cinnamon. Let thicken off the heat for 5 minutes and serve warm in two bowls.",300]
      ]')
),
-- For first-party recipes the stable recipe UUID is also the source ID.
-- Only attach children to newly inserted starters, never existing recipes.
added as (
  insert into public.recipes (id, user_id, title, source, source_id, attribution)
  select id, null, title, 'original', id::text, 'FridgeQuest' from starters
  on conflict (id) do nothing
  returning id
),
measured as (
  insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit)
  select s.id, item.ordinality, item.value->>0, (item.value->>1)::numeric, i.default_unit
  from starters s
  join added using (id)
  cross join lateral jsonb_array_elements(s.items) with ordinality as item
  -- Keep unknown IDs so the database rejects them rather than dropping a requirement.
  left join public.ingredients i on i.id = item.value->>0
)
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select s.id, step.ordinality, step.value->>0, (step.value->>1)::integer
from starters s
join added using (id)
cross join lateral jsonb_array_elements(s.steps) with ordinality as step;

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
