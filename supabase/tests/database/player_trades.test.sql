begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(39);

insert into auth.users (id) values
  ('aa000000-0000-4000-8000-000000000001'),
  ('aa000000-0000-4000-8000-000000000002'),
  ('aa000000-0000-4000-8000-000000000003');
insert into friendships (requester_id, addressee_id, status)
values ('aa000000-0000-4000-8000-000000000001', 'aa000000-0000-4000-8000-000000000002', 'accepted');
insert into wallets (user_id, crumbs) values
  ('aa000000-0000-4000-8000-000000000001', 7000),
  ('aa000000-0000-4000-8000-000000000002', 7000);
insert into owned_cosmetics (user_id, cosmetic_id, quantity) values
  ('aa000000-0000-4000-8000-000000000001', 'mint', 2);
insert into private.cosmetic_crate_purchases (user_id, request_id, crate_id) values
  ('aa000000-0000-4000-8000-000000000002', 'cc000000-0000-4000-8000-000000000001', 'castle-1');

select ok(not has_function_privilege('anon', 'public.trade_lobby(uuid)', 'execute')
  and not has_function_privilege('anon', 'public.claim_trade(uuid)', 'execute')
  and not has_table_privilege('authenticated', 'private.trade_slots', 'select'),
  'trade data is private');

set local role authenticated;
set local request.jwt.claims = '{"sub":"aa000000-0000-4000-8000-000000000001","is_anonymous":false}';

select throws_ok($$select invite_trade('aa000000-0000-4000-8000-000000000003')$$,
  '42501', 'trade_requires_friend', 'cannot invite a stranger');
create temp table work_trade as select invite_trade('aa000000-0000-4000-8000-000000000002') as id;
select is(invite_trade('aa000000-0000-4000-8000-000000000002'), (select id from work_trade), 'repeat invites resume');
select throws_ok($$select respond_trade((select id from work_trade), true)$$, '42501', 'trade_not_found', 'sender cannot accept');

set local request.jwt.claims = '{"sub":"aa000000-0000-4000-8000-000000000003","is_anonymous":false}';
select throws_ok($$select trade_lobby((select id from work_trade))$$, '42501', 'trade_not_found', 'strangers cannot read lobbies');
select throws_ok($$select send_trade_message((select id from work_trade), 'Hello')$$, '42501', 'trade_not_found', 'strangers cannot chat');

set local request.jwt.claims = '{"sub":"aa000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is(pending_trade_invites() -> 0 ->> 'id', (select id::text from work_trade), 'recipient sees the invite');
select is(invite_trade('aa000000-0000-4000-8000-000000000001'), (select id from work_trade), 'both friends reach the same lobby');
select respond_trade(id, true) from work_trade;
select send_trade_message(id, 'Let’s trade!') from work_trade;
select throws_ok($$select update_trade((select id from work_trade), 'lock', 0)$$, '22023', 'trade_empty_offer', 'empty sides cannot lock');

set local request.jwt.claims = '{"sub":"aa000000-0000-4000-8000-000000000001","is_anonymous":false}';
select is(trade_lobby(id) -> 'messages' -> 0 ->> 'body', 'Let’s trade!', 'partner sees the chat') from work_trade;
select throws_ok($$select update_trade((select id from work_trade), 'edit', 0, 9, 'crumbs', 'crumbs', 100)$$,
  '22023', 'trade_slot_locked', 'slot nine is invalid');
select throws_ok($$select update_trade((select id from work_trade), 'edit', 0, 1, 'crumbs', 'crumbs', 5001)$$,
  '22023', 'trade_asset_unavailable', 'Crumbs are capped at 5000');
select update_trade(id, 'edit', 0, 1, 'crumbs', 'crumbs', 99) from work_trade;
select throws_ok($$select update_trade((select id from work_trade), 'edit', 1, 2, 'crumbs', 'crumbs', 1)$$,
  '22023', 'trade_crumbs_slot', 'Crumbs take only one slot');
select update_trade(id, 'lock', 1) from work_trade;

set local request.jwt.claims = '{"sub":"aa000000-0000-4000-8000-000000000002","is_anonymous":false}';
select update_trade(id, 'edit', 1, 1, 'crumbs', 'crumbs', 5000) from work_trade;
select throws_ok($$select update_trade((select id from work_trade), 'lock', 2)$$,
  '22023', 'trade_value_gap', '99 versus 5000 is above 50x');

set local request.jwt.claims = '{"sub":"aa000000-0000-4000-8000-000000000001","is_anonymous":false}';
select update_trade(id, 'unlock', 2) from work_trade;
select update_trade(id, 'edit', 3, 1, 'crumbs', 'crumbs', 100) from work_trade;
select update_trade(id, 'lock', 4) from work_trade;
set local request.jwt.claims = '{"sub":"aa000000-0000-4000-8000-000000000002","is_anonymous":false}';
select lives_ok($$select update_trade((select id from work_trade), 'lock', 4)$$, '100 versus 5000 is at the allowed boundary');
select throws_ok($$select update_trade((select id from work_trade), 'edit', 4, 1)$$,
  '22023', 'trade_slot_locked', 'a locked offer cannot be edited');
select update_trade(id, 'confirm', 4) from work_trade;
select is(trade_inbox(), '[]'::jsonb, 'one confirmation delivers nothing');
select update_trade(id, 'unlock', 4) from work_trade;
select update_trade(id, 'lock', 5) from work_trade;
select is(trade_lobby(id) -> 'confirmed', '[]'::jsonb, 'unlock invalidates both confirmations') from work_trade;
select throws_ok($$select update_trade((select id from work_trade), 'confirm', 4)$$,
  '22023', 'trade_offer_changed', 'a stale confirmation cannot settle');

select update_trade(id, 'confirm', 5) from work_trade;
set local request.jwt.claims = '{"sub":"aa000000-0000-4000-8000-000000000001","is_anonymous":false}';
select update_trade(id, 'confirm', 5) from work_trade;
select update_trade(id, 'confirm', 5) from work_trade;
select is(trade_lobby(id) ->> 'status', 'completed', 'both confirmations settle once') from work_trade;
select is((select crumbs from wallets), 6900, 'sender pays only once');
select is((trade_inbox() -> 0 -> 'items' -> 0 ->> 'amount')::int, 5000, 'incoming Crumbs are in the inbox');
select claim_trade(id) from work_trade;
select claim_trade(id) from work_trade;
select is((select crumbs from wallets), 11900, 'claim credits only once');

-- Trade a cosmetic spare and a saved box with a new lobby.
select equip_cosmetics('mint', 'toque', 'cream');
create temp table second_trade as select invite_trade('aa000000-0000-4000-8000-000000000002') as id;
set local request.jwt.claims = '{"sub":"aa000000-0000-4000-8000-000000000002","is_anonymous":false}';
select respond_trade(id, true) from second_trade;
select update_trade(id, 'edit', 0, 1, 'crate', 'cc000000-0000-4000-8000-000000000001') from second_trade;
select throws_ok($$select update_trade((select id from second_trade), 'edit', 1, 2, 'crate',
  'cc000000-0000-4000-8000-000000000001')$$, '22023', 'trade_asset_unavailable', 'a crate cannot occupy two slots');
select update_trade(id, 'lock', 1) from second_trade;
set local request.jwt.claims = '{"sub":"aa000000-0000-4000-8000-000000000001","is_anonymous":false}';
select lives_ok($$select update_trade((select id from second_trade), 'edit', 0, 1, 'cosmetic', 'mint')$$,
  'a partner’s edit does not invalidate a simultaneous edit');
select throws_ok($$select update_trade((select id from second_trade), 'edit', 0, 1)$$,
  '22023', 'trade_offer_changed', 'a stale view cannot overwrite a change to the same offer');
select throws_ok($$select update_trade((select id from second_trade), 'edit', 2, 2, 'cosmetic', 'mint')$$,
  '22023', 'trade_asset_unavailable', 'the equipped copy cannot be offered alongside its spare');
select update_trade(id, 'lock', 2) from second_trade;
select update_trade(id, 'confirm', 2) from second_trade;

-- A disappearing asset rolls back settlement, including any opposite debit.
reset role;
update private.cosmetic_crate_purchases set given = true where request_id = 'cc000000-0000-4000-8000-000000000001';
set local role authenticated;
set local request.jwt.claims = '{"sub":"aa000000-0000-4000-8000-000000000002","is_anonymous":false}';
select throws_ok($$select update_trade((select id from second_trade), 'confirm', 2)$$,
  '22023', 'trade_asset_unavailable', 'settlement rechecks missing inventory');
select is(jsonb_array_length(trade_inbox()), 1, 'failed settlement creates no receipt');
reset role;
select is((select quantity from owned_cosmetics where user_id = 'aa000000-0000-4000-8000-000000000001'
  and cosmetic_id = 'mint'), 2, 'failed settlement keeps the cosmetic');
update private.cosmetic_crate_purchases set given = false where request_id = 'cc000000-0000-4000-8000-000000000001';
set local role authenticated;
set local request.jwt.claims = '{"sub":"aa000000-0000-4000-8000-000000000002","is_anonymous":false}';
select update_trade(id, 'confirm', 2) from second_trade;
select is(saved_crates(), '[]'::jsonb, 'sender cannot see the settled crate in inventory');
select throws_ok($$select gift_saved_crate('aa000000-0000-4000-8000-000000000001', 'cc000000-0000-4000-8000-000000000001')$$,
  '22023', 'gift_unavailable', 'a settled box cannot be sent again as a gift');
select throws_ok($$select open_saved_crate('cc000000-0000-4000-8000-000000000001')$$,
  '22023', 'crate_not_found', 'a settled box cannot be opened by the sender');
select claim_trade(id) from work_trade;
select is((select crumbs from wallets), 2100, 'other Crumb receipt credits the agreed amount');

-- Blocking cancels open lobbies without invalidating prior settled deliveries.
create temp table blocked_trade as select invite_trade('aa000000-0000-4000-8000-000000000001') as id;
select block_cook('aa000000-0000-4000-8000-000000000001');
select is(trade_lobby(id) ->> 'status', 'cancelled', 'blocking cancels the trade') from blocked_trade;
select claim_trade(id) from second_trade;
select is((select quantity from owned_cosmetics where cosmetic_id = 'mint'), 1, 'settled cosmetic survives blocking');
set local request.jwt.claims = '{"sub":"aa000000-0000-4000-8000-000000000001","is_anonymous":false}';
select claim_trade(id) from second_trade;
select is((select quantity from owned_cosmetics where cosmetic_id = 'mint'), 1, 'sender kept the equipped copy');
select is((select apron from profiles where id = 'aa000000-0000-4000-8000-000000000001'), 'mint', 'the worn apron stays on');
select is(saved_crates() -> 0 ->> 'crate_id', 'castle-1', 'recipient gets an unopened copy of the same crate');

select * from finish();
rollback;
