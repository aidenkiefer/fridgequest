begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
set local time zone 'UTC';
select no_plan();

insert into auth.users (id) values
  ('77777777-0000-4000-8000-000000000001'),
  ('77777777-0000-4000-8000-000000000002'),
  ('77777777-0000-4000-8000-000000000003');
insert into friendships (requester_id, addressee_id, status) values
  ('77777777-0000-4000-8000-000000000001', '77777777-0000-4000-8000-000000000002', 'accepted');
insert into pantry_items (id, user_id, custom_name, quantity, unit, pantry_kind, expires_on) values
  ('88888888-0000-4000-8000-000000000001', '77777777-0000-4000-8000-000000000001', 'Ready bowl', 2, 'count', 'ready_meal', current_date + 2),
  ('88888888-0000-4000-8000-000000000002', '77777777-0000-4000-8000-000000000001', 'Leftover bowl', 1, 'count', 'leftover', current_date + 2),
  ('88888888-0000-4000-8000-000000000003', '77777777-0000-4000-8000-000000000001', 'Regular ingredient', 1, 'count', 'regular', null);

select is(private.shop_week_at('2027-01-04 05:59:59+00'), date '2026-12-28', 'winter shop has not rotated before Chicago Monday');
select is(private.shop_week_at('2027-01-04 06:00:00+00'), date '2027-01-04', 'winter shop rotates at Chicago midnight');
select is(private.shop_week_at('2027-03-15 05:00:00+00'), date '2027-03-15', 'summer shop rotates at Chicago midnight');
select isnt(private.shop_stock(date '2027-03-15'), private.shop_stock(date '2027-03-22'), 'stock changes the following week');

select ok(not has_function_privilege('anon', 'public.log_standalone_meal(uuid,numeric,uuid,text)', 'execute'), 'anon cannot log a reward');
select ok(not has_table_privilege('authenticated', 'public.crumb_activity', 'insert'), 'clients cannot add wallet activity');

set local role authenticated;
set local request.jwt.claims = '{"sub":"77777777-0000-4000-8000-000000000001","is_anonymous":false}';

select is(
  (select array_agg((item ->> 'price')::integer) from jsonb_array_elements(quest_board('America/Los_Angeles')->'shop') item),
  array[30, 30, 85, 85, 170], 'a fully stocked shop has two common, two uncommon and one rare price'
);
select is(crumb_calendar(), 'America/Los_Angeles', 'the browser zone initializes the reward calendar');
select is((quest_board('Pacific/Honolulu')->>'today')::date, (now() at time zone 'America/Los_Angeles')::date,
  'changing a request time zone does not open another reward window');

select throws_ok($$select log_standalone_meal('88888888-0000-4000-8000-000000000003', 1,
  '99999999-0000-4000-8000-000000000003', 'UTC')$$, '22023', 'portion_unavailable',
  'ordinary ingredients cannot be logged as ready meals');
select lives_ok($$select log_standalone_meal('88888888-0000-4000-8000-000000000001', 1,
  '99999999-0000-4000-8000-000000000001', 'UTC')$$, 'the ready meal logs');
select is((select meal_kind from meals), 'ready_meal', 'verified meal snapshots its meal type');
select is((select quantity from pantry_items where id = '88888888-0000-4000-8000-000000000001'), 1::numeric,
  'a partial portion reduces the pantry lot');
select is((select crumbs * 100 + crumb_remainder from wallets), 320, 'ready meal earns 40% of the first base reward');
select is((quest_board('UTC') -> 'quests' -> 0 ->> 'progress')::numeric, 0.4::numeric, 'ready meal gives forty percent progress');
select is(
  log_standalone_meal('88888888-0000-4000-8000-000000000001', 1, '99999999-0000-4000-8000-000000000001', 'UTC'),
  (select id from meals), 'retry returns the same ready meal log');
select throws_ok($$select log_standalone_meal('88888888-0000-4000-8000-000000000001', 0.5,
  '99999999-0000-4000-8000-000000000001', 'UTC')$$, '22023', 'request_id_reused',
  'a receipt cannot be reused for a different portion');
select lives_ok($$select log_standalone_meal('88888888-0000-4000-8000-000000000002', 1,
  '99999999-0000-4000-8000-000000000002', 'UTC')$$, 'the leftover logs');
select is((select crumbs * 100 + crumb_remainder from wallets), 380, 'leftover earns 15% of the second base reward');
select lives_ok($$select log_standalone_meal('88888888-0000-4000-8000-000000000001', 1,
  '99999999-0000-4000-8000-000000000004', 'UTC')$$, 'the last portion logs');
select is((quest_board('UTC') -> 'quests' -> 0 ->> 'progress')::numeric, 0.95::numeric,
  'meal progress combines using exact fractions');
select is((quest_board('UTC') -> 'quests' -> 2 ->> 'progress')::numeric, 0.55::numeric,
  'only the first rescue of each lot contributes');
select is((select count(*) from pantry_items), 1::bigint, 'fully eaten lots are gone');

update meals set posted_at = now() where meal_kind = 'ready_meal';
update meals set posted_at = null where meal_kind = 'ready_meal';
update meals set posted_at = now() where meal_kind = 'ready_meal';
select is((select count(*) from crumb_activity where source = 'post'), 1::bigint,
  'several same-day shares and a repost pay once');
select is((select amount_hundredths from crumb_activity where source = 'post'), 120::bigint,
  'the share reward uses the meal weight');
select is((select crumbs * 100 + crumb_remainder from wallets), 580, 'fractional earnings carry forward');
select throws_ok($$select buy_cosmetic(quest_board('UTC')->'shop'->0->>'id')$$, '22023', 'not_enough_crumbs',
  'a failed purchase cannot overdraw');
select is((select count(*) from crumb_activity where source = 'shop'), 0::bigint, 'failed debit creates no ledger activity');

reset role;
insert into cosmetics (id, name, slot, price, starter, distribution, rarity, shape)
values ('crate-apron-test', 'Crate apron', 'apron', 0, false, 'crate', 'rare', 'crate-test');
insert into private.cosmetic_crates (id, name, position, price, available) values ('crate-test-v1', 'Test Box', 0, 17, true);
insert into private.cosmetic_crate_chances (crate_id, rarity, per_thousand) values ('crate-test-v1', 'rare', 1000);
insert into private.cosmetic_crate_loot (crate_id, cosmetic_id) values ('crate-test-v1', 'crate-apron-test');
insert into private.crate_weeks (week_start, crate_id) values (private.shop_week_at(now()), 'crate-test-v1')
  on conflict (week_start) do update set crate_id = excluded.crate_id;
select ok(private.apply_crumb_event('77777777-0000-4000-8000-000000000001', 'quest', 'test-credit', 5000), 'add test balance');

set local role authenticated;
select is(weekly_crate() -> 'chances', '[{"rarity": "rare", "per_thousand": 1000, "items": ["crate-apron-test"]}]'::jsonb,
  'public odds are derived from the same pool');
select throws_ok($$select buy_cosmetic('crate-apron-test')$$, '22023', 'not_in_shop', 'crate-only loot cannot be bought directly');
select throws_ok($$select open_cosmetic_crate('absent', '99999999-0000-4000-8000-000000000009')$$,
  '22023', 'crate_unavailable', 'unpublished crate cannot be opened');
select is(open_cosmetic_crate('crate-test-v1', '99999999-0000-4000-8000-000000000006') ->> 'id', 'crate-apron-test', 'opening awards a pooled cosmetic');
select is(open_cosmetic_crate('crate-test-v1', '99999999-0000-4000-8000-000000000006') ->> 'id', 'crate-apron-test', 'retry returns the same roll');
select is((select quantity from owned_cosmetics where cosmetic_id = 'crate-apron-test'), 1, 'retry does not grant a duplicate');
select throws_ok($$select gift_cosmetic('77777777-0000-4000-8000-000000000002', 'white', '99999999-0000-4000-8000-000000000008')$$,
  '22023', 'gift_unavailable', 'starter clothes cannot be given away');
select is(open_cosmetic_crate('crate-test-v1', '99999999-0000-4000-8000-000000000007') ->> 'id', 'crate-apron-test', 'a new roll may award a duplicate');
select is((select crumbs from wallets), 21, 'only two successful distinct opens charged');
select throws_ok($$select gift_cosmetic('77777777-0000-4000-8000-000000000003', 'crate-apron-test', '99999999-0000-4000-8000-000000000008')$$,
  '42501', 'gift_requires_friend', 'gifts require a current mutual friendship');
select lives_ok($$select gift_cosmetic('77777777-0000-4000-8000-000000000002', 'crate-apron-test', '99999999-0000-4000-8000-000000000008')$$, 'a spare is sent to a friend');
select lives_ok($$select gift_cosmetic('77777777-0000-4000-8000-000000000002', 'crate-apron-test', '99999999-0000-4000-8000-000000000008')$$, 'retry keeps the original transfer');
select is((select quantity from owned_cosmetics where cosmetic_id = 'crate-apron-test'), 1, 'sender keeps one copy after retry');

set local request.jwt.claims = '{"sub":"77777777-0000-4000-8000-000000000002","is_anonymous":false}';
select claim_gift((gift_inbox() -> 0 ->> 'id')::uuid);
select is((select quantity from owned_cosmetics where cosmetic_id = 'crate-apron-test'), 1, 'recipient received a single copy');
select is((select count(*) from crumb_activity), 0::bigint, 'wallet activity remains private');

reset role;
do $$
begin
  for i in 0..6 loop
    perform private.record_rewarded_meal('77777777-0000-4000-8000-000000000003', gen_random_uuid(), date '2027-03-15' + i, 'homemade');
  end loop;
  for i in 1..3 loop
    perform private.record_rewarded_meal('77777777-0000-4000-8000-000000000003', gen_random_uuid(), date '2027-03-21', 'homemade');
  end loop;
end;
$$;
select is((select sum(amount_hundredths) from crumb_activity where source = 'streak'
  and user_id = '77777777-0000-4000-8000-000000000003'), 2800::numeric, '3- and 7-day rewards issue once each');
select is((select sum(amount_hundredths) from crumb_activity where source = 'meal'
  and user_id = '77777777-0000-4000-8000-000000000003'), 6200::numeric, 'only the first three meals of a day pay base crumbs');
select is((select crumbs from wallets where user_id = '77777777-0000-4000-8000-000000000003'), 90, 'wallet and ledger reconcile');

select * from finish();
rollback;
