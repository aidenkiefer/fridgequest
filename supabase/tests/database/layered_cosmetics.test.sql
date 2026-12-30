begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(8);

select results_eq(
  $$select rarity, min(price), max(price), count(*) from cosmetics where not starter group by rarity order by min(price)$$,
  $$values ('common', 30, 30, 38::bigint), ('uncommon', 85, 85, 88::bigint), ('rare', 170, 170, 27::bigint),
    ('legendary', 375, 375, 11::bigint)$$,
  'each rarity has one price');
select is((select count(*) from cosmetics where rarity = 'legendary' and distribution = 'shop'), 0::bigint,
  'legendary pieces stay out of the weekly shop');

create temp table offers on commit drop as
select week, item.id, item.rarity
from generate_series(0, 87) as week
cross join lateral unnest(private.shop_stock(date '2030-01-07' + week * 7)) as pick
join cosmetics as item on item.id = pick;

select is((select count(*) from (
  select week from offers group by week
  having count(distinct id) = 5
    and count(*) filter (where rarity = 'common') = 2
    and count(*) filter (where rarity = 'uncommon') = 2
    and count(*) filter (where rarity = 'rare') = 1
) as full_weeks), 88::bigint, 'every week has two common, two uncommon and one rare piece');
select is(
  (select array[
    (select count(distinct id) from offers where rarity = 'common' and week < 19),
    (select count(distinct id) from offers where rarity = 'uncommon' and week < 44),
    (select count(distinct id) from offers where rarity = 'rare' and week < 27)]),
  array[38, 88, 27]::bigint[], 'every piece gets a turn before any piece returns');
select is((select count(*) from offers as first join offers as again
    on again.id = first.id and again.week = first.week + 44 where first.rarity = 'uncommon' and first.week < 44),
  88::bigint, 'the second cycle follows the same order');

select is(private.shop_stock(date '2030-01-07'), private.shop_stock(date '2030-01-07'), 'a week keeps its offers');
insert into cosmetics (id, slot, name, price, starter, distribution, rarity)
values ('new-rare-test', 'hat', 'New rare', 170, false, 'shop', 'rare');
select ok('new-rare-test' <> all(private.shop_stock(date '2030-01-07' + 87 * 7)), 'new art does not change a week already set');
select ok('new-rare-test' = any(private.shop_stock(date '2030-01-07' + 88 * 7)), 'new art is offered the next week');

select * from finish();
rollback;
