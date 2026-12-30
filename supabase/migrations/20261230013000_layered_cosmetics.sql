-- Layered cosmetics, batches 1 and 2. Ids, names and rarities match
-- src/lib/quests/wearables.ts, which draws them. The app must already know an id
-- before the shop offers it, so release the app first.

-- The older pieces follow the same rarity rule: solid colors are common and
-- simple patterns are uncommon. Each rarity has one price.
update public.cosmetics as item
set rarity = older.rarity, price = older.price
from (values
  ('strawberry', 'common', 35), ('mint', 'common', 35), ('gingham', 'common', 35), ('cocoa', 'common', 35),
  ('berry', 'common', 35), ('mint-toque', 'common', 35), ('baker', 'common', 35), ('bandana', 'common', 35),
  ('butter-tile', 'uncommon', 60), ('mint-check', 'uncommon', 60),
  ('berry-kitchen', 'uncommon', 60), ('night-pantry', 'uncommon', 60)
) as older (id, rarity, price)
where item.id = older.id;

-- Legendary pieces come from loot boxes only.
insert into public.cosmetics (id, slot, name, price, starter, distribution, rarity) values
  ('stitch-pocket-apron-cream-plain', 'apron', 'Cream Plain Stitch Pocket Apron', 35, false, 'shop', 'common'),
  ('stitch-pocket-apron-cream-gingham', 'apron', 'Cream Gingham Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-cream-dots', 'apron', 'Cream Dots Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-cream-stripes', 'apron', 'Cream Stripes Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-berry-plain', 'apron', 'Berry Plain Stitch Pocket Apron', 35, false, 'shop', 'common'),
  ('stitch-pocket-apron-berry-gingham', 'apron', 'Berry Gingham Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-berry-dots', 'apron', 'Berry Dots Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-berry-stripes', 'apron', 'Berry Stripes Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-mint-plain', 'apron', 'Mint Plain Stitch Pocket Apron', 35, false, 'shop', 'common'),
  ('stitch-pocket-apron-mint-gingham', 'apron', 'Mint Gingham Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-mint-dots', 'apron', 'Mint Dots Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-mint-stripes', 'apron', 'Mint Stripes Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-sky-plain', 'apron', 'Sky Plain Stitch Pocket Apron', 35, false, 'shop', 'common'),
  ('stitch-pocket-apron-sky-gingham', 'apron', 'Sky Gingham Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-sky-dots', 'apron', 'Sky Dots Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-sky-stripes', 'apron', 'Sky Stripes Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-lemon-plain-basil-trim', 'apron', 'Lemon Plain Stitch Pocket Apron', 35, false, 'shop', 'common'),
  ('stitch-pocket-apron-lemon-picnic-cream-trim', 'apron', 'Lemon Picnic Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-tangerine-bigdots-cream-trim', 'apron', 'Tangerine Big dots Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-basil-breton-lemon-trim', 'apron', 'Basil Breton Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-plum-diagonal-berry-trim', 'apron', 'Plum Diagonal Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-cocoa-picnic-cream-trim', 'apron', 'Cocoa Picnic Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-blueberry-bigdots-lemon-trim', 'apron', 'Blueberry Big dots Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('stitch-pocket-apron-cream-plain-sky-trim', 'apron', 'Cream Sky trim Stitch Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-cream-plain', 'apron', 'Cream Plain Market Pocket Apron', 35, false, 'shop', 'common'),
  ('market-pocket-apron-cream-gingham', 'apron', 'Cream Gingham Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-cream-dots', 'apron', 'Cream Dots Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-cream-stripes', 'apron', 'Cream Stripes Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-berry-plain', 'apron', 'Berry Plain Market Pocket Apron', 35, false, 'shop', 'common'),
  ('market-pocket-apron-berry-gingham', 'apron', 'Berry Gingham Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-berry-dots', 'apron', 'Berry Dots Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-berry-stripes', 'apron', 'Berry Stripes Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-mint-plain', 'apron', 'Mint Plain Market Pocket Apron', 35, false, 'shop', 'common'),
  ('market-pocket-apron-mint-gingham', 'apron', 'Mint Gingham Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-mint-dots', 'apron', 'Mint Dots Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-mint-stripes', 'apron', 'Mint Stripes Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-sky-plain', 'apron', 'Sky Plain Market Pocket Apron', 35, false, 'shop', 'common'),
  ('market-pocket-apron-sky-gingham', 'apron', 'Sky Gingham Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-sky-dots', 'apron', 'Sky Dots Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-sky-stripes', 'apron', 'Sky Stripes Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-lemon-plain-basil-trim', 'apron', 'Lemon Plain Market Pocket Apron', 35, false, 'shop', 'common'),
  ('market-pocket-apron-lemon-picnic-cream-trim', 'apron', 'Lemon Picnic Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-tangerine-bigdots-cream-trim', 'apron', 'Tangerine Big dots Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-basil-breton-lemon-trim', 'apron', 'Basil Breton Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-plum-diagonal-berry-trim', 'apron', 'Plum Diagonal Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-cocoa-picnic-cream-trim', 'apron', 'Cocoa Picnic Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-blueberry-bigdots-lemon-trim', 'apron', 'Blueberry Big dots Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('market-pocket-apron-cream-plain-sky-trim', 'apron', 'Cream Sky trim Market Pocket Apron', 60, false, 'shop', 'uncommon'),
  ('apple-hat-cream-plain', 'hat', 'Cream Plain Apple Hat', 35, false, 'shop', 'common'),
  ('apple-hat-cream-gingham', 'hat', 'Cream Gingham Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-cream-dots', 'hat', 'Cream Dots Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-cream-stripes', 'hat', 'Cream Stripes Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-berry-plain', 'hat', 'Berry Plain Apple Hat', 35, false, 'shop', 'common'),
  ('apple-hat-berry-gingham', 'hat', 'Berry Gingham Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-berry-dots', 'hat', 'Berry Dots Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-berry-stripes', 'hat', 'Berry Stripes Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-mint-plain', 'hat', 'Mint Plain Apple Hat', 35, false, 'shop', 'common'),
  ('apple-hat-mint-gingham', 'hat', 'Mint Gingham Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-mint-dots', 'hat', 'Mint Dots Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-mint-stripes', 'hat', 'Mint Stripes Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-sky-plain', 'hat', 'Sky Plain Apple Hat', 35, false, 'shop', 'common'),
  ('apple-hat-sky-gingham', 'hat', 'Sky Gingham Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-sky-dots', 'hat', 'Sky Dots Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-sky-stripes', 'hat', 'Sky Stripes Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-lemon-plain-basil-trim', 'hat', 'Lemon Plain Apple Hat', 35, false, 'shop', 'common'),
  ('apple-hat-lemon-picnic-cream-trim', 'hat', 'Lemon Picnic Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-tangerine-bigdots-cream-trim', 'hat', 'Tangerine Big dots Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-basil-breton-lemon-trim', 'hat', 'Basil Breton Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-plum-diagonal-berry-trim', 'hat', 'Plum Diagonal Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-cocoa-picnic-cream-trim', 'hat', 'Cocoa Picnic Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-blueberry-bigdots-lemon-trim', 'hat', 'Blueberry Big dots Apple Hat', 60, false, 'shop', 'uncommon'),
  ('apple-hat-cream-plain-sky-trim', 'hat', 'Cream Sky trim Apple Hat', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-cream-plain', 'hat', 'Cream Plain Little Lemon Beret', 35, false, 'shop', 'common'),
  ('little-lemon-beret-cream-gingham', 'hat', 'Cream Gingham Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-cream-dots', 'hat', 'Cream Dots Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-cream-stripes', 'hat', 'Cream Stripes Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-berry-plain', 'hat', 'Berry Plain Little Lemon Beret', 35, false, 'shop', 'common'),
  ('little-lemon-beret-berry-gingham', 'hat', 'Berry Gingham Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-berry-dots', 'hat', 'Berry Dots Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-berry-stripes', 'hat', 'Berry Stripes Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-mint-plain', 'hat', 'Mint Plain Little Lemon Beret', 35, false, 'shop', 'common'),
  ('little-lemon-beret-mint-gingham', 'hat', 'Mint Gingham Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-mint-dots', 'hat', 'Mint Dots Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-mint-stripes', 'hat', 'Mint Stripes Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-sky-plain', 'hat', 'Sky Plain Little Lemon Beret', 35, false, 'shop', 'common'),
  ('little-lemon-beret-sky-gingham', 'hat', 'Sky Gingham Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-sky-dots', 'hat', 'Sky Dots Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-sky-stripes', 'hat', 'Sky Stripes Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-lemon-plain-basil-trim', 'hat', 'Lemon Plain Little Lemon Beret', 35, false, 'shop', 'common'),
  ('little-lemon-beret-lemon-picnic-cream-trim', 'hat', 'Lemon Picnic Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-tangerine-bigdots-cream-trim', 'hat', 'Tangerine Big dots Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-basil-breton-lemon-trim', 'hat', 'Basil Breton Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-plum-diagonal-berry-trim', 'hat', 'Plum Diagonal Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-cocoa-picnic-cream-trim', 'hat', 'Cocoa Picnic Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-blueberry-bigdots-lemon-trim', 'hat', 'Blueberry Big dots Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('little-lemon-beret-cream-plain-sky-trim', 'hat', 'Cream Sky trim Little Lemon Beret', 60, false, 'shop', 'uncommon'),
  ('button-mushroom-cap', 'hat', 'Button Mushroom Cap', 35, false, 'shop', 'common'),
  ('sunny-side-beret', 'hat', 'Sunny-Side Beret', 35, false, 'shop', 'common'),
  ('steel-stockpot-helmet', 'hat', 'Steel Stockpot Helmet', 35, false, 'shop', 'common'),
  ('berry-knotted-kerchief', 'hat', 'Berry Knotted Kerchief', 35, false, 'shop', 'common'),
  ('tangerine-ruffle-cafe-apron', 'apron', 'Tangerine Ruffle Cafe Apron', 35, false, 'shop', 'common'),
  ('denim-kitchen-overalls', 'apron', 'Denim Kitchen Overalls', 35, false, 'shop', 'common'),
  ('gingham-knotted-kerchief', 'hat', 'Gingham Knotted Kerchief', 60, false, 'shop', 'uncommon'),
  ('picnic-ruffle-cafe-apron', 'apron', 'Picnic Ruffle Cafe Apron', 60, false, 'shop', 'uncommon'),
  ('citrus-slice-beret', 'hat', 'Citrus Slice Beret', 85, false, 'shop', 'rare'),
  ('citrus-slice-stitch-pocket-apron', 'apron', 'Citrus Slice Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('strawberry-patch-hat', 'hat', 'Strawberry Patch Hat', 85, false, 'shop', 'rare'),
  ('strawberry-patch-market-pocket-apron', 'apron', 'Strawberry Patch Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('watermelon-mushroom-cap', 'hat', 'Watermelon Mushroom Cap', 85, false, 'shop', 'rare'),
  ('watermelon-ruffle-cafe-apron', 'apron', 'Watermelon Ruffle Cafe Apron', 85, false, 'shop', 'rare'),
  ('cupcake-cap', 'hat', 'Cupcake Cap', 85, false, 'shop', 'rare'),
  ('butter-pat-stockpot-helmet', 'hat', 'Butter Pat Stockpot Helmet', 85, false, 'shop', 'rare'),
  ('herb-garden-beret', 'hat', 'Herb Garden Beret', 85, false, 'shop', 'rare'),
  ('carrot-patch-overalls', 'apron', 'Carrot Patch Overalls', 85, false, 'shop', 'rare'),
  ('heart-patch-stitch-pocket-apron', 'apron', 'Heart Patch Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('cat-paw-market-pocket-apron', 'apron', 'Cat Paw Market Pocket Apron', 85, false, 'shop', 'rare'),
  ('bunting-stitch-pocket-apron', 'apron', 'Bunting Stitch Pocket Apron', 85, false, 'shop', 'rare'),
  ('lace-knotted-kerchief', 'hat', 'Lace Knotted Kerchief', 85, false, 'shop', 'rare'),
  ('honey-drip-sunny-side-beret', 'hat', 'Honey Drip Sunny-Side Beret', 130, false, 'crate', 'legendary'),
  ('honey-drip-ruffle-cafe-apron', 'apron', 'Honey Drip Ruffle Cafe Apron', 130, false, 'crate', 'legendary'),
  ('midnight-snack-mushroom-cap', 'hat', 'Midnight Snack Mushroom Cap', 130, false, 'crate', 'legendary'),
  ('midnight-snack-overalls', 'apron', 'Midnight Snack Overalls', 130, false, 'crate', 'legendary'),
  ('koi-pond-stockpot-helmet', 'hat', 'Koi Pond Stockpot Helmet', 130, false, 'crate', 'legendary'),
  ('koi-pond-market-pocket-apron', 'apron', 'Koi Pond Market Pocket Apron', 130, false, 'crate', 'legendary');

-- What the shop offered each week. A week's offers are fixed the first time
-- anyone looks, so adding a piece never changes the shop mid-week.
create table private.shop_offers (
  week_start date not null,
  cosmetic_id text not null references public.cosmetics(id),
  primary key (week_start, cosmetic_id)
);
create index shop_offers_by_cosmetic on private.shop_offers (cosmetic_id, week_start desc);
revoke all on private.shop_offers from public, anon, authenticated;

-- Two common, two uncommon and one rare piece a week. Within each rarity the
-- shop takes pieces it has never offered, then the ones it offered longest ago,
-- so everything gets a turn before anything returns and new art goes first.
create or replace function private.shop_stock(p_week_start date) returns text[]
language plpgsql volatile set search_path = ''
as $$
begin
  if not exists (select 1 from private.shop_offers where week_start = p_week_start) then
    perform pg_advisory_xact_lock(hashtextextended('shop-offers', 0));
    insert into private.shop_offers (week_start, cosmetic_id)
    select p_week_start, ranked.id
    from (
      select item.id, mix.picks,
        row_number() over (partition by item.rarity order by last.week nulls first, md5(item.id), item.id) as place
      from public.cosmetics as item
      join (values ('common', 2), ('uncommon', 2), ('rare', 1)) as mix (rarity, picks) on mix.rarity = item.rarity
      left join lateral (
        select max(offer.week_start) as week from private.shop_offers as offer
        where offer.cosmetic_id = item.id and offer.week_start < p_week_start
      ) as last on true
      where not item.starter and item.distribution = 'shop'
    ) as ranked
    where ranked.place <= ranked.picks
      -- Someone else may have filled the week while this call waited.
      and not exists (select 1 from private.shop_offers where week_start = p_week_start);
  end if;
  return (
    select coalesce(array_agg(item.id order by item.price, item.id), '{}')
    from private.shop_offers as offer
    join public.cosmetics as item on item.id = offer.cosmetic_id
    where offer.week_start = p_week_start
  );
end;
$$;
