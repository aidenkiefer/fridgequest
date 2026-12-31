begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(56);

-- 61 is an admin. 62 and 63 are players and friends of each other.
insert into auth.users (id, email) select ('88888888-0000-4000-8000-0000000000' || n)::uuid, 'cook-' || n || '@example.test'
  from unnest(array[61, 62, 63]) as n;
insert into private.admins (user_id) values ('88888888-0000-4000-8000-000000000061');
update profiles set display_name = 'Pat' where id = '88888888-0000-4000-8000-000000000062';
insert into profiles (id, display_name) values ('88888888-0000-4000-8000-000000000062', 'Pat') on conflict do nothing;
insert into friendships (requester_id, addressee_id, status) values
  ('88888888-0000-4000-8000-000000000062', '88888888-0000-4000-8000-000000000063', 'accepted');
insert into wallets (user_id, crumbs) values ('88888888-0000-4000-8000-000000000062', 200)
  on conflict (user_id) do update set crumbs = 200;
insert into meals (id, user_id, title, photo_path, posted_at) values
  ('88888888-0000-4000-8000-0000000000a1', '88888888-0000-4000-8000-000000000062', 'Odd soup',
    '88888888-0000-4000-8000-000000000062/soup.png', now()),
  ('88888888-0000-4000-8000-0000000000a2', '88888888-0000-4000-8000-000000000062', 'Fine soup',
    '88888888-0000-4000-8000-000000000062/fine.png', now());
insert into storage.objects (bucket_id, name) values
  ('meal-photos', '88888888-0000-4000-8000-000000000062/soup.png'),
  ('meal-photos', '88888888-0000-4000-8000-000000000062/fine.png');

select is((select count(*) from pg_proc as fn join pg_namespace as home on home.oid = fn.pronamespace
  where home.nspname = 'public' and (fn.proname like 'admin\_%' or fn.proname = 'is_admin')
    and has_function_privilege('anon', fn.oid, 'execute')), 0::bigint, 'signed-out visitors can call no admin function');
select ok(not has_table_privilege('authenticated', 'private.admins', 'select')
  and not has_table_privilege('authenticated', 'private.admins', 'insert'), 'clients cannot read or join the admin list');

-- A player is turned away everywhere.
set local role authenticated;
set local request.jwt.claims = '{"sub":"88888888-0000-4000-8000-000000000062","is_anonymous":false}';
select is(is_admin(), false, 'a player is not an admin');
select throws_ok('select admin_players()', '42501', 'admin_required', 'a player cannot list players');
select throws_ok($$select admin_adjust_crumbs('88888888-0000-4000-8000-000000000062', 500, gen_random_uuid())$$,
  '42501', 'admin_required', 'or give themselves Crumbs');
select throws_ok($$select admin_send_gift('88888888-0000-4000-8000-000000000062', 'mint', null, 1, gen_random_uuid())$$,
  '42501', 'admin_required', 'or send themselves gifts');
select throws_ok('select admin_shop()', '42501', 'admin_required', 'or see the shop plan');
select throws_ok($$select admin_save_shop(current_date, current_date, array['mint'], null, null)$$,
  '42501', 'admin_required', 'or change the shop');
select throws_ok('select admin_catalog()', '42501', 'admin_required', 'or read the catalog');
select throws_ok('select admin_reports()', '42501', 'admin_required', 'or read reports');
select throws_ok('select admin_review_report(gen_random_uuid())', '42501', 'admin_required', 'or close them');

-- An anonymous session of an admin id is not an admin.
set local request.jwt.claims = '{"sub":"88888888-0000-4000-8000-000000000061","is_anonymous":true}';
select is(is_admin(), false, 'an anonymous session is not an admin');

-- Players and Crumbs.
set local request.jwt.claims = '{"sub":"88888888-0000-4000-8000-000000000061","is_anonymous":false}';
select is(is_admin(), true, 'an admin is');
select is((select player ->> 'email' from jsonb_array_elements(admin_players()) as player where player ->> 'name' = 'Pat'),
  'cook-62@example.test', 'the list has each player');
select is((select (player ->> 'crumbs')::int from jsonb_array_elements(admin_players()) as player where player ->> 'name' = 'Pat'),
  200, 'and their Crumbs');
select is(admin_adjust_crumbs('88888888-0000-4000-8000-000000000062', 50, '99999999-0000-4000-8000-000000000061'), 250, 'Crumbs are added');
select is(admin_adjust_crumbs('88888888-0000-4000-8000-000000000062', 50, '99999999-0000-4000-8000-000000000061'), 250, 'once on a retry');
select is(admin_adjust_crumbs('88888888-0000-4000-8000-000000000062', -100, '99999999-0000-4000-8000-000000000062'), 150, 'and removed');
select throws_ok($$select admin_adjust_crumbs('88888888-0000-4000-8000-000000000062', -151, gen_random_uuid())$$,
  '22023', 'not_enough_crumbs', 'a balance never goes below zero');
select is(admin_adjust_crumbs('88888888-0000-4000-8000-000000000063', 5, gen_random_uuid()), 5, 'a player with no wallet yet gets one');
select throws_ok($$select admin_adjust_crumbs(gen_random_uuid(), 5, gen_random_uuid())$$, '22023', 'player_not_found', 'an unknown player is refused');

-- Gifts.
select lives_ok($$select admin_send_gift('88888888-0000-4000-8000-000000000062', null, 'space-1', 3, '99999999-0000-4000-8000-000000000063')$$,
  'boxes go to someone who is not a friend');
select lives_ok($$select admin_send_gift('88888888-0000-4000-8000-000000000062', null, 'space-1', 3, '99999999-0000-4000-8000-000000000063')$$,
  'a retry is accepted');
select throws_ok($$select admin_send_gift('88888888-0000-4000-8000-000000000062', null, 'space-1', 4, '99999999-0000-4000-8000-000000000063')$$,
  '22023', 'request_id_reused', 'but not with other details');
select admin_send_gift('88888888-0000-4000-8000-000000000062', 'lava-forge-apron', null, 2, '99999999-0000-4000-8000-000000000064');
select throws_ok($$select admin_send_gift('88888888-0000-4000-8000-000000000062', 'white', null, 1, gen_random_uuid())$$,
  '22023', 'gift_unavailable', 'starter clothes cannot be sent');
select throws_ok($$select admin_send_gift('88888888-0000-4000-8000-000000000062', null, 'garden-1', 1, gen_random_uuid())$$,
  '22023', 'gift_unavailable', 'nor retired boxes');
select throws_ok($$select admin_send_gift('88888888-0000-4000-8000-000000000062', 'mint', null, 51, gen_random_uuid())$$,
  '22023', 'invalid_gift', 'nor more than 50 at once');
select lives_ok($$select admin_send_gift('88888888-0000-4000-8000-000000000061', 'mint', null, 1, '99999999-0000-4000-8000-000000000065')$$,
  'an admin can send themselves a gift');
select throws_ok($$select claim_gift('99999999-0000-4000-8000-000000000063')$$, '22023', 'gift_not_found', 'only the player can claim theirs');

set local request.jwt.claims = '{"sub":"88888888-0000-4000-8000-000000000062","is_anonymous":false}';
select is(jsonb_array_length(gift_inbox()), 2, 'a retry sent one gift');
select ok((select bool_and((gift ->> 'from_kitchen')::boolean and (gift ->> 'received')::boolean) from jsonb_array_elements(gift_inbox()) as gift),
  'both come from FridgeQuest');
-- Blocking friends leaves these gifts alone.
select block_cook('88888888-0000-4000-8000-000000000063');
select claim_gift('99999999-0000-4000-8000-000000000063') from generate_series(1, 2);
select is(jsonb_array_length(saved_crates()), 3, 'claiming twice gives the three boxes once');
select ok(open_saved_crate((saved_crates() -> 0 ->> 'id')::uuid) ? 'rarity', 'they open like any other box');
select claim_gift('99999999-0000-4000-8000-000000000064');
select is((select quantity from owned_cosmetics where cosmetic_id = 'lava-forge-apron'), 2, 'both copies arrive');
select is(gift_inbox(), '[]'::jsonb, 'nothing is left to claim');
select is((select crumbs from wallets where user_id = auth.uid()), 150, 'gifts cost nothing');

-- The shop.
create temp table before on commit drop as select quest_board('UTC') as board, weekly_crates() as boxes, monthly_legendaries() as month;
set local request.jwt.claims = '{"sub":"88888888-0000-4000-8000-000000000061","is_anonymous":false}';
create temp table plan_before on commit drop as select admin_shop() as shop;
reset role;
create temp table history on commit drop as
  select (select jsonb_agg(offer order by week_start, cosmetic_id) from private.shop_offers as offer) as offers,
    (select jsonb_agg(one order by week_start, place) from private.crate_weeks as one) as boxes,
    (select jsonb_agg(one order by month_start) from private.legendary_months as one) as months;
set local role authenticated;
select is((select shop -> 'picked' from plan_before), '{"pieces": null, "boxes": null, "set": null}'::jsonb, 'the shop starts automatic');

create temp table chosen on commit drop as
  select array(select id from jsonb_array_elements_text((select shop -> 'next_boxes' from plan_before)) as id
      where not (select shop -> 'auto' -> 'boxes' ? id from plan_before) limit 2) as boxes,
    (select id from jsonb_array_elements_text((select shop -> 'next_sets' from plan_before)) as id
      where id <> (select shop -> 'auto' ->> 'set' from plan_before) limit 1) as item_set;
select lives_ok($$select admin_save_shop((shop ->> 'week_start')::date, (shop ->> 'month_start')::date,
  array['night-pantry', 'pitmaster-apron', 'mint'], (select boxes from chosen), (select item_set from chosen)) from plan_before$$, 'an admin sets the shop');

set local request.jwt.claims = '{"sub":"88888888-0000-4000-8000-000000000062","is_anonymous":false}';
select is((select jsonb_agg(item ->> 'id') from jsonb_array_elements(quest_board('UTC') -> 'shop') as item),
  '["mint", "night-pantry", "pitmaster-apron"]'::jsonb, 'players see the new pieces');
select is(quest_board('UTC') -> 'shop_resets_at', (select board -> 'shop_resets_at' from before), 'the timer does not move');
select is(jsonb_path_query_array(weekly_crates(), '$[*].id'), (select to_jsonb(boxes) from chosen), 'they see the new boxes');
select isnt(monthly_legendaries() ->> 'name', (select month ->> 'name' from before), 'and the new set');
select is(monthly_legendaries() -> 'resets_at', (select month -> 'resets_at' from before), 'with its own timer unmoved');
select is(buy_cosmetic('mint') ->> 'crumbs', '120', 'a picked piece can be bought at its price');
select throws_ok($$select buy_cosmetic((select item ->> 'id' from before, jsonb_array_elements(board -> 'shop') as item
  where item ->> 'id' not in ('mint', 'night-pantry', 'pitmaster-apron') limit 1))$$, '22023', 'not_in_shop', 'a replaced piece is off sale');
reset role;
select is((select jsonb_build_array(
    (select jsonb_agg(offer order by week_start, cosmetic_id) from private.shop_offers as offer),
    (select jsonb_agg(one order by week_start, place) from private.crate_weeks as one),
    (select jsonb_agg(one order by month_start) from private.legendary_months as one))),
  (select jsonb_build_array(offers, boxes, months) from history), 'the rotation''s own history does not change');

set local role authenticated;
set local request.jwt.claims = '{"sub":"88888888-0000-4000-8000-000000000061","is_anonymous":false}';
select throws_ok($$select admin_save_shop((shop ->> 'week_start')::date - 7, (shop ->> 'month_start')::date, null, null, null) from plan_before$$,
  '22023', 'shop_rolled_over', 'a page from last week cannot save');
select throws_ok($$select admin_save_shop((shop ->> 'week_start')::date, (shop ->> 'month_start')::date, array['mint', 'mint'], null, null) from plan_before$$,
  '22023', 'invalid_pieces', 'a piece is offered once');
select throws_ok($$select admin_save_shop((shop ->> 'week_start')::date, (shop ->> 'month_start')::date, '{}', null, null) from plan_before$$,
  '22023', 'invalid_pieces', 'the shop is never empty');
select throws_ok($$select admin_save_shop((shop ->> 'week_start')::date, (shop ->> 'month_start')::date, null, array['castle-1', 'castle-1'], null) from plan_before$$,
  '22023', 'invalid_box', 'the two boxes differ');
select admin_save_shop((shop ->> 'week_start')::date, (shop ->> 'month_start')::date, null, null, null) from plan_before;
select is(admin_shop(), (select shop from plan_before), 'going back to automatic restores everything');

-- Reports.
set local request.jwt.claims = '{"sub":"88888888-0000-4000-8000-000000000061","is_anonymous":false}';
select is((select count(*) from storage.objects where bucket_id = 'meal-photos'), 0::bigint, 'an admin cannot browse photos');
reset role;
insert into content_reports (id, reporter_id, reported_cook_id, target_kind, target_id, reason) values
  ('88888888-0000-4000-8000-0000000000b1', '88888888-0000-4000-8000-000000000063', '88888888-0000-4000-8000-000000000062',
    'photo', '88888888-0000-4000-8000-0000000000a1', 'inappropriate');
set local role authenticated;
select is(admin_reports() -> 0 ->> 'text', 'Odd soup', 'a report shows what was reported');
select is((select array_agg(name) from storage.objects where bucket_id = 'meal-photos'),
  array['88888888-0000-4000-8000-000000000062/soup.png'], 'and opens only the reported photo');
select admin_review_report('88888888-0000-4000-8000-0000000000b1');
select is(admin_reports(), '[]'::jsonb, 'a reviewed report leaves the queue');
select is((select count(*) from storage.objects where bucket_id = 'meal-photos'), 0::bigint, 'and its photo closes again');

select * from finish();
rollback;
