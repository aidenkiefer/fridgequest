-- Cosmetics batch 1: four pieces in 24 variations each. Ids, names and rarities
-- match src/lib/quests/wearables.ts, which draws them. The app must already know
-- an id before the shop offers it, so release the app first.

-- Common pieces share one price. The shop now picks by rarity instead of price,
-- so a price can change without dropping a piece out of the rotation.
update public.cosmetics set price = 35
where rarity = 'common' and distribution = 'shop' and not starter;

insert into public.cosmetics (id, slot, name, price, starter, distribution, rarity) values
  ('stitch-pocket-apron-cream-plain', 'apron', 'Cream Plain Stitch Pocket Apron', 35, false, 'shop', 'common'),
  ('stitch-pocket-apron-cream-gingham', 'apron', 'Cream Gingham Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-cream-dots', 'apron', 'Cream Dots Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-cream-stripes', 'apron', 'Cream Stripes Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-berry-plain', 'apron', 'Berry Plain Stitch Pocket Apron', 35, false, 'shop', 'common'),
  ('stitch-pocket-apron-berry-gingham', 'apron', 'Berry Gingham Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-berry-dots', 'apron', 'Berry Dots Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-berry-stripes', 'apron', 'Berry Stripes Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-mint-plain', 'apron', 'Mint Plain Stitch Pocket Apron', 35, false, 'shop', 'common'),
  ('stitch-pocket-apron-mint-gingham', 'apron', 'Mint Gingham Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-mint-dots', 'apron', 'Mint Dots Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-mint-stripes', 'apron', 'Mint Stripes Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-sky-plain', 'apron', 'Sky Plain Stitch Pocket Apron', 35, false, 'shop', 'common'),
  ('stitch-pocket-apron-sky-gingham', 'apron', 'Sky Gingham Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-sky-dots', 'apron', 'Sky Dots Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-sky-stripes', 'apron', 'Sky Stripes Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-lemon-plain-basil-trim', 'apron', 'Lemon Plain Stitch Pocket Apron', 35, false, 'shop', 'common'),
  ('stitch-pocket-apron-lemon-picnic-cream-trim', 'apron', 'Lemon Picnic Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-tangerine-bigdots-cream-trim', 'apron', 'Tangerine Big dots Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-basil-breton-lemon-trim', 'apron', 'Basil Breton Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-plum-diagonal-berry-trim', 'apron', 'Plum Diagonal Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-cocoa-picnic-cream-trim', 'apron', 'Cocoa Picnic Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-blueberry-bigdots-lemon-trim', 'apron', 'Blueberry Big dots Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('stitch-pocket-apron-cream-plain-sky-trim', 'apron', 'Cream Sky trim Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-cream-plain', 'apron', 'Cream Plain Market Pocket Apron', 35, false, 'shop', 'common'),
  ('market-pocket-apron-cream-gingham', 'apron', 'Cream Gingham Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-cream-dots', 'apron', 'Cream Dots Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-cream-stripes', 'apron', 'Cream Stripes Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-berry-plain', 'apron', 'Berry Plain Market Pocket Apron', 35, false, 'shop', 'common'),
  ('market-pocket-apron-berry-gingham', 'apron', 'Berry Gingham Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-berry-dots', 'apron', 'Berry Dots Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-berry-stripes', 'apron', 'Berry Stripes Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-mint-plain', 'apron', 'Mint Plain Market Pocket Apron', 35, false, 'shop', 'common'),
  ('market-pocket-apron-mint-gingham', 'apron', 'Mint Gingham Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-mint-dots', 'apron', 'Mint Dots Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-mint-stripes', 'apron', 'Mint Stripes Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-sky-plain', 'apron', 'Sky Plain Market Pocket Apron', 35, false, 'shop', 'common'),
  ('market-pocket-apron-sky-gingham', 'apron', 'Sky Gingham Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-sky-dots', 'apron', 'Sky Dots Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-sky-stripes', 'apron', 'Sky Stripes Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-lemon-plain-basil-trim', 'apron', 'Lemon Plain Market Pocket Apron', 35, false, 'shop', 'common'),
  ('market-pocket-apron-lemon-picnic-cream-trim', 'apron', 'Lemon Picnic Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-tangerine-bigdots-cream-trim', 'apron', 'Tangerine Big dots Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-basil-breton-lemon-trim', 'apron', 'Basil Breton Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-plum-diagonal-berry-trim', 'apron', 'Plum Diagonal Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-cocoa-picnic-cream-trim', 'apron', 'Cocoa Picnic Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-blueberry-bigdots-lemon-trim', 'apron', 'Blueberry Big dots Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('market-pocket-apron-cream-plain-sky-trim', 'apron', 'Cream Sky trim Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('apple-hat-cream-plain', 'hat', 'Cream Plain Apple Hat', 35, false, 'shop', 'common'),
  ('apple-hat-cream-gingham', 'hat', 'Cream Gingham Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-cream-dots', 'hat', 'Cream Dots Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-cream-stripes', 'hat', 'Cream Stripes Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-berry-plain', 'hat', 'Berry Plain Apple Hat', 35, false, 'shop', 'common'),
  ('apple-hat-berry-gingham', 'hat', 'Berry Gingham Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-berry-dots', 'hat', 'Berry Dots Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-berry-stripes', 'hat', 'Berry Stripes Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-mint-plain', 'hat', 'Mint Plain Apple Hat', 35, false, 'shop', 'common'),
  ('apple-hat-mint-gingham', 'hat', 'Mint Gingham Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-mint-dots', 'hat', 'Mint Dots Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-mint-stripes', 'hat', 'Mint Stripes Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-sky-plain', 'hat', 'Sky Plain Apple Hat', 35, false, 'shop', 'common'),
  ('apple-hat-sky-gingham', 'hat', 'Sky Gingham Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-sky-dots', 'hat', 'Sky Dots Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-sky-stripes', 'hat', 'Sky Stripes Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-lemon-plain-basil-trim', 'hat', 'Lemon Plain Apple Hat', 35, false, 'shop', 'common'),
  ('apple-hat-lemon-picnic-cream-trim', 'hat', 'Lemon Picnic Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-tangerine-bigdots-cream-trim', 'hat', 'Tangerine Big dots Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-basil-breton-lemon-trim', 'hat', 'Basil Breton Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-plum-diagonal-berry-trim', 'hat', 'Plum Diagonal Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-cocoa-picnic-cream-trim', 'hat', 'Cocoa Picnic Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-blueberry-bigdots-lemon-trim', 'hat', 'Blueberry Big dots Apple Hat', 85, false, 'shop', 'rare'),
  ('apple-hat-cream-plain-sky-trim', 'hat', 'Cream Sky trim Apple Hat', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-cream-plain', 'hat', 'Cream Plain Little Lemon Beret', 35, false, 'shop', 'common'),
  ('little-lemon-beret-cream-gingham', 'hat', 'Cream Gingham Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-cream-dots', 'hat', 'Cream Dots Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-cream-stripes', 'hat', 'Cream Stripes Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-berry-plain', 'hat', 'Berry Plain Little Lemon Beret', 35, false, 'shop', 'common'),
  ('little-lemon-beret-berry-gingham', 'hat', 'Berry Gingham Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-berry-dots', 'hat', 'Berry Dots Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-berry-stripes', 'hat', 'Berry Stripes Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-mint-plain', 'hat', 'Mint Plain Little Lemon Beret', 35, false, 'shop', 'common'),
  ('little-lemon-beret-mint-gingham', 'hat', 'Mint Gingham Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-mint-dots', 'hat', 'Mint Dots Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-mint-stripes', 'hat', 'Mint Stripes Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-sky-plain', 'hat', 'Sky Plain Little Lemon Beret', 35, false, 'shop', 'common'),
  ('little-lemon-beret-sky-gingham', 'hat', 'Sky Gingham Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-sky-dots', 'hat', 'Sky Dots Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-sky-stripes', 'hat', 'Sky Stripes Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-lemon-plain-basil-trim', 'hat', 'Lemon Plain Little Lemon Beret', 35, false, 'shop', 'common'),
  ('little-lemon-beret-lemon-picnic-cream-trim', 'hat', 'Lemon Picnic Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-tangerine-bigdots-cream-trim', 'hat', 'Tangerine Big dots Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-basil-breton-lemon-trim', 'hat', 'Basil Breton Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-plum-diagonal-berry-trim', 'hat', 'Plum Diagonal Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-cocoa-picnic-cream-trim', 'hat', 'Cocoa Picnic Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-blueberry-bigdots-lemon-trim', 'hat', 'Blueberry Big dots Little Lemon Beret', 85, false, 'shop', 'rare'),
  ('little-lemon-beret-cream-plain-sky-trim', 'hat', 'Cream Sky trim Little Lemon Beret', 85, false, 'shop', 'rare');

-- Six offers a week: two common, two uncommon, one rare and one legendary. The
-- hash mixes the pieces, so one hat does not fill the rare offer for weeks.
create or replace function private.shop_stock(p_week_start date) returns text[]
language sql stable set search_path = ''
as $$
  with offers (rarity, picks) as (
    values ('common', 2), ('uncommon', 2), ('rare', 1), ('legendary', 1)
  ), ranked as (
    select item.id, item.price, offers.picks,
      row_number() over (partition by item.rarity order by md5(item.id), item.id) - 1 as place,
      count(*) over (partition by item.rarity) as options
    from public.cosmetics as item
    join offers on offers.rarity = item.rarity
    where not item.starter and item.distribution = 'shop'
  ), week as (
    select (p_week_start - date '2026-12-28') / 7 as number
  )
  select coalesce(array_agg(id order by price, id), '{}')
  from ranked, week
  -- Each week starts where the last one stopped and wraps around at the end.
  where mod(mod(place - week.number * picks, options) + options, options) < picks;
$$;
