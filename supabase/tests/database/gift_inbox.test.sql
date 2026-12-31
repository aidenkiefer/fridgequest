begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(33);

-- 41 and 42 are friends, and so are 41 and 44. 43 is a stranger.
insert into auth.users (id) select ('77777777-0000-4000-8000-0000000000' || n)::uuid from unnest(array[41, 42, 43, 44]) as n;
insert into friendships (requester_id, addressee_id, status) values
  ('77777777-0000-4000-8000-000000000041', '77777777-0000-4000-8000-000000000042', 'accepted'),
  ('77777777-0000-4000-8000-000000000044', '77777777-0000-4000-8000-000000000041', 'accepted');
insert into wallets (user_id, crumbs) values ('77777777-0000-4000-8000-000000000041', 300)
  on conflict (user_id) do update set crumbs = 300;
insert into owned_cosmetics (user_id, cosmetic_id, quantity) values
  ('77777777-0000-4000-8000-000000000041', 'sunset-rodeo-hat', 1),
  ('77777777-0000-4000-8000-000000000041', 'mint', 2);
delete from private.crate_weeks where week_start = private.shop_week_at(now());
insert into private.crate_weeks (week_start, crate_id) values (private.shop_week_at(now()), 'castle-1');

select ok(not has_function_privilege('anon', 'public.gift_saved_crate(uuid,uuid)', 'execute')
  and not has_function_privilege('anon', 'public.claim_gift(uuid)', 'execute')
  and not has_function_privilege('anon', 'public.take_back_gift(uuid)', 'execute')
  and not has_function_privilege('anon', 'public.gift_inbox()', 'execute'), 'anon cannot use gifts');

set local role authenticated;
set local request.jwt.claims = '{"sub":"77777777-0000-4000-8000-000000000041","is_anonymous":false}';
select equip_cosmetics('white', 'sunset-rodeo-hat', 'cream');

-- A last copy, while worn.
select throws_ok($$select gift_cosmetic('77777777-0000-4000-8000-000000000043', 'sunset-rodeo-hat', '99999999-0000-4000-8000-000000000041')$$,
  '42501', 'gift_requires_friend', 'strangers cannot get gifts');
select throws_ok($$select gift_cosmetic('77777777-0000-4000-8000-000000000042', 'shark-bite-hood', '99999999-0000-4000-8000-000000000041')$$,
  '22023', 'gift_unavailable', 'a piece must be owned');
select is(gift_inbox(), '[]'::jsonb, 'a failed gift is not recorded');
select lives_ok($$select gift_cosmetic('77777777-0000-4000-8000-000000000042', 'sunset-rodeo-hat', '99999999-0000-4000-8000-000000000041')$$,
  'a cook gives away their only copy');
select lives_ok($$select gift_cosmetic('77777777-0000-4000-8000-000000000042', 'sunset-rodeo-hat', '99999999-0000-4000-8000-000000000041')$$,
  'a retry is accepted');
select is((select count(*) from owned_cosmetics where cosmetic_id = 'sunset-rodeo-hat'), 0::bigint, 'it leaves the inventory');
select is((select hat from profiles where id = '77777777-0000-4000-8000-000000000041'), 'toque', 'the chef puts the starter hat back on');
select is(jsonb_array_length(gift_inbox()), 1, 'a retry sends one gift');
select is(gift_inbox() -> 0 ->> 'received', 'false', 'the sender sees it as sent');

-- One of two copies.
select gift_cosmetic('77777777-0000-4000-8000-000000000042', 'mint', '99999999-0000-4000-8000-000000000042');
select is((select quantity from owned_cosmetics where cosmetic_id = 'mint'), 1, 'a spare leaves one copy behind');

-- A box: one stays, one goes, one was already opened.
select buy_cosmetic_crate('castle-1', '99999999-0000-4000-8000-000000000051');
select open_cosmetic_crate('castle-1', '99999999-0000-4000-8000-000000000052');
select throws_ok($$select gift_saved_crate('77777777-0000-4000-8000-000000000042', '99999999-0000-4000-8000-000000000052')$$,
  '22023', 'gift_unavailable', 'an opened box cannot be given away');
select lives_ok($$select gift_saved_crate('77777777-0000-4000-8000-000000000042', '99999999-0000-4000-8000-000000000051')$$, 'an unopened box is sent');
select lives_ok($$select gift_saved_crate('77777777-0000-4000-8000-000000000042', '99999999-0000-4000-8000-000000000051')$$, 'and sent once on a retry');
select is(saved_crates(), '[]'::jsonb, 'the box leaves the inventory');
select throws_ok($$select open_saved_crate('99999999-0000-4000-8000-000000000051')$$, '22023', 'crate_not_found', 'the sender cannot open it');
select throws_ok($$select open_cosmetic_crate('castle-1', '99999999-0000-4000-8000-000000000051')$$, '22023', 'crate_not_found',
  'not even through the shop');

-- The friend claims.
create temp table sent on commit drop as
  select gift ->> 'id' as id, coalesce(gift ->> 'cosmetic_id', gift ->> 'crate_id') as what from jsonb_array_elements(gift_inbox()) as gift;
set local request.jwt.claims = '{"sub":"77777777-0000-4000-8000-000000000043","is_anonymous":false}';
select is(gift_inbox(), '[]'::jsonb, 'nobody else sees the gifts');
select throws_ok($$select claim_gift((select id::uuid from sent where what = 'mint'))$$, '22023', 'gift_not_found', 'or claims them');
select throws_ok($$select take_back_gift((select id::uuid from sent where what = 'mint'))$$, '22023', 'gift_not_found', 'or takes them back');
set local request.jwt.claims = '{"sub":"77777777-0000-4000-8000-000000000042","is_anonymous":false}';
select is((select count(*) from owned_cosmetics where cosmetic_id in ('sunset-rodeo-hat', 'mint')), 0::bigint, 'nothing arrives before it is claimed');
select claim_gift(id::uuid) from sent, generate_series(1, 2) where what in ('sunset-rodeo-hat', 'castle-1');
select is((select quantity from owned_cosmetics where cosmetic_id = 'sunset-rodeo-hat'), 1, 'claiming twice grants one piece');
select is(jsonb_array_length(saved_crates()), 1, 'and one unopened box');
select ok(open_saved_crate((saved_crates() -> 0 ->> 'id')::uuid) ? 'rarity', 'the friend opens the box');

-- Taking back works only until it is claimed.
set local request.jwt.claims = '{"sub":"77777777-0000-4000-8000-000000000041","is_anonymous":false}';
select throws_ok($$select take_back_gift((select id::uuid from sent where what = 'sunset-rodeo-hat'))$$, '22023', 'gift_not_found',
  'a claimed gift stays with the friend');
select take_back_gift((select id::uuid from sent where what = 'mint'));
select is((select quantity from owned_cosmetics where cosmetic_id = 'mint'), 2, 'an unclaimed gift comes back');

-- Unclaimed gifts also come back when the friendship or the account ends.
select buy_cosmetic_crate('castle-1', '99999999-0000-4000-8000-000000000053');
select gift_saved_crate('77777777-0000-4000-8000-000000000042', '99999999-0000-4000-8000-000000000053');
select gift_cosmetic('77777777-0000-4000-8000-000000000044', 'mint', '99999999-0000-4000-8000-000000000043');
select is(jsonb_array_length(gift_inbox()), 2, 'two gifts are waiting');
select block_cook('77777777-0000-4000-8000-000000000042');
select is(saved_crates() -> 0 ->> 'id', '99999999-0000-4000-8000-000000000053', 'blocking returns the box');
reset role;
delete from auth.users where id = '77777777-0000-4000-8000-000000000044';
select is((select quantity from owned_cosmetics where user_id = '77777777-0000-4000-8000-000000000041' and cosmetic_id = 'mint'), 2,
  'deleting the friend''s account returns the piece');
select is((select count(*) from private.cosmetic_gifts where claimed_at is null), 0::bigint, 'no gift is left waiting');
delete from auth.users where id = '77777777-0000-4000-8000-000000000042';
select is((select count(*) from private.cosmetic_crate_purchases
  where user_id = '77777777-0000-4000-8000-000000000041' and request_id = '99999999-0000-4000-8000-000000000051' and given), 1::bigint,
  'a claimed box never returns');

-- A sender who leaves with gifts waiting.
insert into auth.users (id) values ('77777777-0000-4000-8000-000000000045');
insert into friendships (requester_id, addressee_id, status) values
  ('77777777-0000-4000-8000-000000000041', '77777777-0000-4000-8000-000000000045', 'accepted');
set local role authenticated;
select gift_cosmetic('77777777-0000-4000-8000-000000000045', 'mint', '99999999-0000-4000-8000-000000000044');
reset role;
select lives_ok($$delete from auth.users where id = '77777777-0000-4000-8000-000000000041'$$, 'a cook with gifts waiting can delete their account');
select is((select count(*) from private.cosmetic_gifts), 0::bigint, 'and the gifts go with it');

select * from finish();
rollback;
