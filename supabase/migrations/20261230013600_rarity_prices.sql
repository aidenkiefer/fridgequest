-- Aiden's prices for the four rarities, set on 2026-12-30.
update public.cosmetics as item
set price = rarity_price.price
from (values ('common', 30), ('uncommon', 85), ('rare', 170), ('legendary', 375)) as rarity_price (rarity, price)
where item.rarity = rarity_price.rarity and not item.starter;
