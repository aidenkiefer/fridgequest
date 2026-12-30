-- The summer set: four shirts and four rare jokes. Ids, names, rarities and shapes
-- match art-source/chef-template/summer.mjs, which draws them.
insert into public.cosmetics (id, slot, name, price, starter, distribution, rarity, shape) values
  ('hibiscus-tropical-shirt', 'apron', 'Hibiscus Tropical Shirt', 85, false, 'shop', 'uncommon', 'tropical-shirt'),
  ('pineapple-tropical-shirt', 'apron', 'Pineapple Tropical Shirt', 85, false, 'shop', 'uncommon', 'tropical-shirt'),
  ('palm-tropical-shirt', 'apron', 'Palm Tropical Shirt', 85, false, 'shop', 'uncommon', 'tropical-shirt'),
  ('flamingo-tropical-shirt', 'apron', 'Flamingo Tropical Shirt', 85, false, 'shop', 'uncommon', 'tropical-shirt'),
  ('duck-ring', 'apron', 'Duck Ring', 170, false, 'shop', 'rare', 'swim-ring'),
  ('six-pack-apron', 'apron', 'Six-Pack Apron', 170, false, 'shop', 'rare', 'six-pack-apron'),
  ('coconut-top', 'apron', 'Coconut Top', 170, false, 'shop', 'rare', 'coconut-top'),
  ('snorkel-set', 'hat', 'Snorkel Set', 170, false, 'shop', 'rare', 'snorkel-set');

-- Run this before Monday, January 4, 2027. Until then only the Strawberry Box has been
-- on sale as version 2, and its pool does not change here. Once a version has been
-- sold, a changed pool needs a new version instead.
insert into private.cosmetic_crate_loot (crate_id, cosmetic_id) values
  ('garden-2', 'hibiscus-tropical-shirt'),
  ('blueberry-2', 'pineapple-tropical-shirt'),
  ('lemon-2', 'palm-tropical-shirt'),
  ('garden-2', 'flamingo-tropical-shirt'),
  ('lemon-2', 'duck-ring'),
  ('blueberry-2', 'six-pack-apron'),
  ('cocoa-2', 'coconut-top'),
  ('lemon-2', 'snorkel-set');
