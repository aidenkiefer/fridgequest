begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(12);

select results_eq(
  $$select rarity, min(price), max(price), count(*) from cosmetics where not starter group by rarity order by min(price)$$,
  $$values ('common', 30, 30, 169::bigint), ('uncommon', 85, 85, 154::bigint), ('rare', 170, 170, 50::bigint),
    ('legendary', 375, 375, 48::bigint), ('shiny', 1125, 1125, 240::bigint)$$,
  'each rarity has one price');
select is((select count(*) from cosmetics where rarity = 'legendary' and distribution = 'shop'), 0::bigint,
  'legendary pieces stay out of the weekly shop');

create temp table offers on commit drop as
select week, item.id, item.rarity, item.shape, item.slot
from generate_series(0, 130) as week
cross join lateral unnest(private.shop_stock(date '2030-01-07' + week * 7)) as pick
join cosmetics as item on item.id = pick;

select is((select count(*) from (
  select week from offers group by week
  having count(*) = 6 and count(distinct (rarity, slot)) = 6
    and bool_and(slot in ('hat', 'apron') and rarity <> 'legendary')
) as full_weeks), 131::bigint, 'every week has a hat and an apron of each rarity');
select is((select count(*) from offers join private.cosmetic_crate_loot as loot on loot.cosmetic_id = offers.id
  where loot.crate_id = any(private.crates_for_week(date '2030-01-07' + offers.week * 7))), 0::bigint,
  'no week sells a piece that its loot boxes can hold');
select is((select private.shop_stock(date '2030-01-07')) , (select array_agg(id order by price, slot desc) from cosmetics
  where id in (select id from offers where week = 0)), 'offers run from common to rare, hat first');
select is((select max(alike) from (select count(*) as alike from offers group by week, shape) as shapes),
  2::bigint, 'no week has more than two pieces of one shape');
select is((select count(*) from cosmetics as item where not starter and distribution = 'shop' and slot <> 'background'
    and not exists (select 1 from offers where offers.id = item.id)), 0::bigint, 'every hat and apron gets a turn');
select is((select count(*) from offers as first join offers as again
    on again.id = first.id and again.week > first.week and again.week < first.week + 10),
  0::bigint, 'nothing returns within ten weeks');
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
