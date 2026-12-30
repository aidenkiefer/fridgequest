begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(10);

select results_eq(
  $$select rarity, min(price), max(price), count(*) from cosmetics where not starter group by rarity order by min(price)$$,
  $$values ('common', 30, 30, 62::bigint), ('uncommon', 85, 85, 128::bigint), ('rare', 170, 170, 31::bigint),
    ('legendary', 375, 375, 11::bigint)$$,
  'each rarity has one price');
select is((select count(*) from cosmetics where rarity = 'legendary' and distribution = 'shop'), 0::bigint,
  'legendary pieces stay out of the weekly shop');

create temp table offers on commit drop as
select week, item.id, item.rarity, item.shape
from generate_series(0, 130) as week
cross join lateral unnest(private.shop_stock(date '2030-01-07' + week * 7)) as pick
join cosmetics as item on item.id = pick;

select is((select count(*) from (
  select week from offers group by week
  having count(distinct id) = 5
    and count(*) filter (where rarity = 'common') = 2
    and count(*) filter (where rarity = 'uncommon') = 2
    and count(*) filter (where rarity = 'rare') = 1
) as full_weeks), 131::bigint, 'every week has two common, two uncommon and one rare piece');
select is((select max(alike) from (select count(*) as alike from offers group by week, shape) as shapes),
  2::bigint, 'no week has more than two pieces of one shape');
select is(
  (select array[
    (select count(distinct id) from offers where rarity = 'common' and week < 32),
    (select count(distinct id) from offers where rarity = 'uncommon' and week < 65),
    (select count(distinct id) from offers where rarity = 'rare' and week < 31)]),
  array[62, 128, 31]::bigint[], 'every piece gets a turn within a week of a full cycle');
select is((select count(*) from offers as first join offers as again
    on again.id = first.id and again.week > first.week and again.week < first.week + 26),
  0::bigint, 'nothing returns within half a year');
select is((select count(*) from cosmetics where rarity in ('common', 'uncommon') and shape in
    ('bucket-hat', 'picnic-boater', 'cat-ear-cap', 'chef-coat', 'wrap-apron', 'sweater-vest')),
  60::bigint, 'six everyday shapes come in ten looks each');

select is(private.shop_stock(date '2030-01-07'), private.shop_stock(date '2030-01-07'), 'a week keeps its offers');
insert into cosmetics (id, slot, name, price, starter, distribution, rarity, shape)
values ('new-rare-test', 'hat', 'New rare', 170, false, 'shop', 'rare', 'test-hat');
select ok('new-rare-test' <> all(private.shop_stock(date '2030-01-07' + 130 * 7)), 'new art does not change a week already set');
select ok('new-rare-test' = any(private.shop_stock(date '2030-01-07' + 131 * 7)), 'new art is offered the next week');

select * from finish();
rollback;
