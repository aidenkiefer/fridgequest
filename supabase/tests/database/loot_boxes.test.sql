begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(21);

select is((select count(*) from private.cosmetic_crates where private.crate_ready(id) and price = 100), 5::bigint,
  'all five boxes are ready at 100 crumbs');
select is((select count(*) from private.cosmetic_crates as crate where
  (select jsonb_object_agg(rarity, per_thousand) from private.cosmetic_crate_chances where crate_id = crate.id and crate.available)
    = '{"common": 250, "uncommon": 550, "rare": 125, "legendary": 75}'::jsonb), 5::bigint, 'every box has the agreed odds');
select ok((select sum(chance.per_thousand * item.price) / 1000.0 from private.cosmetic_crate_chances as chance
  join (select distinct rarity, price from cosmetics where not starter) as item using (rarity) where chance.crate_id = 'lemon-2')
  between 100 and 115, 'a box is worth slightly more than it costs');
select is((select count(*) from cosmetics as item where not starter and slot <> 'background'
  and (select count(*) from private.cosmetic_crate_loot as loot join private.cosmetic_crates as crate on crate.id = loot.crate_id
    where cosmetic_id = item.id and crate.available) <> 1), 0::bigint,
  'each hat and apron is in exactly one box');
select is((select count(*) from private.cosmetic_crate_loot as loot join cosmetics as item on item.id = loot.cosmetic_id
  where item.slot = 'background'), 0::bigint, 'no box holds a kitchen background');
select is((select count(distinct loot.crate_id) from private.cosmetic_crate_loot as loot join cosmetics as item on item.id = loot.cosmetic_id
  where item.rarity = 'legendary' and loot.crate_id like '%-2'), 5::bigint, 'every box has a legendary piece of its own');
select is((select count(*) from private.cosmetic_crate_loot as loot join cosmetics as item on item.id = loot.cosmetic_id
  where item.starter), 0::bigint, 'starter clothes are never loot');

select is(array(select private.crate_for_week(date '2030-01-07' + week * 7) from generate_series(0, 5) as week order by week),
  array['strawberry-2', 'lemon-2', 'garden-2', 'blueberry-2', 'cocoa-2', 'strawberry-2'], 'boxes take turns');
update private.cosmetic_crate_chances set per_thousand = 249 where crate_id = 'garden-2' and rarity = 'common';
select ok(not private.crate_ready('garden-2'), 'a box whose odds do not add up is not sold');
update private.cosmetic_crate_chances set per_thousand = 250 where crate_id = 'garden-2' and rarity = 'common';

insert into auth.users (id) values ('77777777-0000-4000-8000-000000000021');
insert into private.crate_weeks (week_start, crate_id) values (private.shop_week_at(now()), 'lemon-2')
  on conflict (week_start) do update set crate_id = 'lemon-2';
select ok(not has_function_privilege('anon', 'public.weekly_crate()', 'execute'), 'anon cannot read the box');
select ok(not has_function_privilege('anon', 'public.open_cosmetic_crate(text,uuid)', 'execute'), 'anon cannot open a box');

set local role authenticated;
set local request.jwt.claims = '{"sub":"77777777-0000-4000-8000-000000000021","is_anonymous":false}';
select is(weekly_crate() ->> 'name', 'Lemon Box', 'the shop shows this week''s box');
select throws_ok($$select open_cosmetic_crate('lemon-2', '99999999-0000-4000-8000-000000000021')$$, '22023',
  'not_enough_crumbs', 'an empty wallet cannot open a box');
select is((select count(*) from owned_cosmetics where cosmetic_id not in ('white', 'toque', 'cream')), 0::bigint,
  'a failed opening grants nothing');
select throws_ok($$select open_cosmetic_crate('garden-2', '99999999-0000-4000-8000-000000000022')$$, '22023',
  'crate_unavailable', 'a box from another week cannot be opened');

reset role;
insert into wallets (user_id, crumbs) values ('77777777-0000-4000-8000-000000000021', 400000)
  on conflict (user_id) do update set crumbs = 400000;
set local role authenticated;
create temp table opened on commit drop as
select open_cosmetic_crate('lemon-2', gen_random_uuid()) as prize from generate_series(1, 4000);
reset role;

select is((select crumbs from wallets where user_id = '77777777-0000-4000-8000-000000000021'), 0, 'each box costs 100 crumbs');
select is((select count(*) from opened where prize ->> 'id' not in
  (select cosmetic_id from private.cosmetic_crate_loot where crate_id = 'lemon-2')), 0::bigint, 'every prize is on the list');
select is((select count(*) from opened where (prize ->> 'is_new')::boolean), (select count(distinct prize ->> 'id') from opened),
  'only the first copy of a piece counts as new');
-- Ranges are at least six standard deviations wide, so this does not flake.
select ok((select bool_and(case rarity when 'common' then share between 0.205 and 0.295 when 'uncommon' then share between 0.50 and 0.60
    when 'rare' then share between 0.09 and 0.16 else share between 0.05 and 0.10 end)
  from (select prize ->> 'rarity' as rarity, count(*) / 4000.0 as share from opened group by 1) as shares),
  'four thousand openings match the odds');

insert into private.cosmetic_crate_purchases (user_id, request_id, crate_id)
values ('77777777-0000-4000-8000-000000000021', '99999999-0000-4000-8000-000000000031', 'garden-1');
set local role authenticated;
create temp table old_prize on commit drop as select open_saved_crate('99999999-0000-4000-8000-000000000031') as prize;
select ok((select prize ->> 'id' from old_prize) is not null, 'a saved box still opens after its version is retired');
reset role;
select ok((select prize ->> 'id' from old_prize) in (select cosmetic_id from private.cosmetic_crate_loot where crate_id = 'garden-1'),
  'and holds a piece from the pool it was sold with');

select * from finish();
rollback;
