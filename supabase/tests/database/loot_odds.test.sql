begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(25);

-- 81 is an admin. 82 and 83 play, as friends.
insert into auth.users (id) select ('88888888-0000-4000-8000-0000000000' || n)::uuid from generate_series(81, 83) as n;
insert into private.admins (user_id) values ('88888888-0000-4000-8000-000000000081');
insert into friendships (requester_id, addressee_id, status) values
  ('88888888-0000-4000-8000-000000000082', '88888888-0000-4000-8000-000000000083', 'accepted');

create function pg_temp.act_as(p_cook integer) returns void language sql as $$
  select set_config('request.jwt.claims', '{"sub":"88888888-0000-4000-8000-0000000000' || p_cook || '","is_anonymous":false}', true);
$$;
create function pg_temp.held(p_cook integer) returns jsonb language sql as $$
  select coalesce(jsonb_agg(odds), '[]') from private.cosmetic_crate_purchases
  where user_id = ('88888888-0000-4000-8000-0000000000' || p_cook)::uuid and not given;
$$;

select is((select count(*) from private.cosmetic_crates as crate where available and (
    select jsonb_object_agg(rarity, per_thousand) from private.cosmetic_crate_chances where crate_id = crate.id
  ) = '{"common": 250, "uncommon": 550, "rare": 125, "legendary": 75}'), 12::bigint, 'every box on sale has the standard odds');
select ok(not has_function_privilege('anon', 'public.admin_loot_odds()', 'execute'), 'visitors cannot read the templates');
select ok(not has_function_privilege('anon', 'public.admin_send_gift(uuid,text,text,integer,uuid,uuid)', 'execute'), 'visitors cannot send');

select pg_temp.act_as(82);
select throws_ok('select admin_loot_odds()', '42501', 'admin_required', 'players cannot read the templates');
select throws_ok($$select admin_save_loot_odds(gen_random_uuid(), 'Mine', 0, 0, 0, 1000)$$, '42501', 'admin_required', 'players cannot save one');
select throws_ok($$select admin_delete_loot_odds(gen_random_uuid())$$, '42501', 'admin_required', 'players cannot delete one');

select pg_temp.act_as(81);
select lives_ok($$select admin_save_loot_odds('20000000-0000-4000-8000-000000000001', '  Lucky ', 0, 0, 0, 1000)$$, 'an admin adds a template');
select is(admin_loot_odds(), '[{"id": "20000000-0000-4000-8000-000000000001", "name": "Lucky", "common": 0, "uncommon": 0, "rare": 0, "legendary": 1000}]'::jsonb,
  'it is listed with its odds');
select throws_ok($$select admin_save_loot_odds(gen_random_uuid(), 'Short', 900, 0, 0, 0)$$, '22023', 'invalid_odds', 'odds must add up');
select throws_ok($$select admin_save_loot_odds(gen_random_uuid(), 'Negative', 1100, -100, 0, 0)$$, '22023', 'invalid_odds', 'a chance is never negative');
select throws_ok($$select admin_save_loot_odds(gen_random_uuid(), ' ', 1000, 0, 0, 0)$$, '22023', 'invalid_odds', 'a template needs a name');
select throws_ok($$select admin_save_loot_odds(gen_random_uuid(), 'LUCKY', 1000, 0, 0, 0)$$, '22023', 'odds_name_taken', 'names are not repeated');

select throws_ok($$select admin_send_gift('88888888-0000-4000-8000-000000000082', null, 'castle-1', 1, gen_random_uuid(), gen_random_uuid())$$,
  '22023', 'odds_not_found', 'the template must exist');
select throws_ok($$select admin_send_gift('88888888-0000-4000-8000-000000000082', 'mint', null, 1, gen_random_uuid(), '20000000-0000-4000-8000-000000000001')$$,
  '22023', 'invalid_gift', 'only boxes take odds');
select lives_ok($$select admin_send_gift('88888888-0000-4000-8000-000000000082', null, 'castle-1', 2, '30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001')$$,
  'an admin sends boxes with a template');
-- Neither change reaches boxes that were already sent.
select admin_save_loot_odds('20000000-0000-4000-8000-000000000001', 'Lucky', 1000, 0, 0, 0);
select admin_delete_loot_odds('20000000-0000-4000-8000-000000000001');
select is(admin_loot_odds(), '[]'::jsonb, 'a template can be deleted');

select pg_temp.act_as(82);
select ok(gift_inbox()::text !~ 'odds|legendary', 'the inbox does not give the odds away');
select claim_gift('30000000-0000-4000-8000-000000000001');
select is(pg_temp.held(82), '[{"legendary": 1000}, {"legendary": 1000}]'::jsonb, 'every box in the gift has the odds it was sent with');

-- One box goes to a friend as a gift.
select gift_saved_crate('88888888-0000-4000-8000-000000000083', (select request_id from private.cosmetic_crate_purchases
  where user_id = '88888888-0000-4000-8000-000000000082' limit 1));
select pg_temp.act_as(83);
select claim_gift((select id from private.cosmetic_gifts where recipient_id = '88888888-0000-4000-8000-000000000083'));
select is(pg_temp.held(83), '[{"legendary": 1000}]'::jsonb, 'a gifted box keeps its odds');

-- The other goes in a trade, after a piece so the box is not the first item.
insert into private.trade_lobbies (id, initiator_id, recipient_id, status) values
  ('40000000-0000-4000-8000-000000000001', '88888888-0000-4000-8000-000000000082', '88888888-0000-4000-8000-000000000083', 'open');
insert into owned_cosmetics (user_id, cosmetic_id) values ('88888888-0000-4000-8000-000000000082', 'mint');
insert into private.trade_slots (lobby_id, cook_id, slot, kind, item_key, label, art_id, amount, value)
select '40000000-0000-4000-8000-000000000001'::uuid, '88888888-0000-4000-8000-000000000082'::uuid, 1, 'cosmetic', 'mint', 'Mint', 'mint', 1, 30
union all select '40000000-0000-4000-8000-000000000001', user_id, 2, 'crate', request_id::text, 'Castle Box', crate_id, 1, 100
  from private.cosmetic_crate_purchases where user_id = '88888888-0000-4000-8000-000000000082' and not given;
select private.deliver_trade_offer('40000000-0000-4000-8000-000000000001', '88888888-0000-4000-8000-000000000082', '88888888-0000-4000-8000-000000000083');
select ok(trade_inbox()::text !~ 'odds|legendary', 'nor does the trade inbox');
select claim_trade('40000000-0000-4000-8000-000000000001');
select is(pg_temp.held(83), '[{"legendary": 1000}, {"legendary": 1000}]'::jsonb, 'a traded box keeps its odds');
select is((select open_saved_crate(request_id) ->> 'rarity' from private.cosmetic_crate_purchases
  where user_id = '88888888-0000-4000-8000-000000000083' limit 1), 'legendary', 'and rolls them');

-- Without a template, a box has the odds on sale.
select pg_temp.act_as(81);
select admin_send_gift('88888888-0000-4000-8000-000000000081', null, 'castle-1', 1, '30000000-0000-4000-8000-000000000002');
select claim_gift('30000000-0000-4000-8000-000000000002');
select is(pg_temp.held(81), '[{"common": 250, "uncommon": 550, "rare": 125, "legendary": 75}]'::jsonb, 'a box sent without a template is standard');

select admin_save_loot_odds('20000000-0000-4000-8000-000000000002', 'Lucky', 0, 0, 0, 1000);
-- A box that is on sale without any legendaries.
delete from private.cosmetic_crate_chances where crate_id = 'castle-1' and rarity = 'legendary';
update private.cosmetic_crate_chances set per_thousand = 325 where crate_id = 'castle-1' and rarity = 'common';
delete from private.cosmetic_crate_loot where crate_id = 'castle-1' and cosmetic_id in (select id from cosmetics where rarity = 'legendary');
select throws_ok($$select admin_send_gift('88888888-0000-4000-8000-000000000082', null, 'castle-1', 1, gen_random_uuid(), '20000000-0000-4000-8000-000000000002')$$,
  '22023', 'odds_without_pieces', 'a box never rolls a rarity it has no piece of');
select is((select count(*) from private.admin_gifts where recipient_id = '88888888-0000-4000-8000-000000000082'), 1::bigint, 'and nothing is sent');

select * from finish();
rollback;
