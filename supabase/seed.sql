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
