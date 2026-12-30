begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(7);

select is((select count(*) from cosmetics
  where id ~ '^(stitch-pocket-apron|market-pocket-apron|apple-hat|little-lemon-beret)-'), 96::bigint,
  'every variation is in the catalog');
select results_eq(
  $$select rarity, min(price), max(price), count(*) from cosmetics
    where id ~ '^(stitch-pocket-apron|market-pocket-apron|apple-hat|little-lemon-beret)-'
    group by rarity order by rarity$$,
  $$values ('common', 35, 35, 20::bigint), ('rare', 85, 85, 76::bigint)$$,
  'solid cloth is common and patterns are rare');
select is((select array_agg(distinct price) from cosmetics where rarity = 'common' and not starter), array[35],
  'all common pieces share one price');

create temp table offers on commit drop as
select week, item.id, item.rarity
from generate_series(0, 77) as week,
  unnest(private.shop_stock(date '2026-12-28' + week * 7)) as pick
join cosmetics as item on item.id = pick;

select is((select count(*) from (
  select week from offers group by week
  having count(distinct id) = 6
    and count(*) filter (where rarity = 'common') = 2
    and count(*) filter (where rarity = 'uncommon') = 2
    and count(*) filter (where rarity = 'rare') = 1
    and count(*) filter (where rarity = 'legendary') = 1
) as full_weeks), 78::bigint, 'every week has six different offers in the same mix');
select is((select count(distinct id) from offers), (select count(*) from cosmetics where not starter and distribution = 'shop'),
  'every shop piece gets a turn');
select is((select count(*) from offers as a join offers as b on b.id = a.id and b.week = a.week + 1), 0::bigint,
  'nothing is offered two weeks in a row');
select cmp_ok(cardinality(private.shop_stock(date '2026-12-21')), '=', 6, 'weeks before launch still work');

select * from finish();
rollback;
