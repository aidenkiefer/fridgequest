begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(20);

insert into auth.users (id) values
  ('77777777-0000-4000-8000-000000000031'), ('77777777-0000-4000-8000-000000000032');
insert into wallets (user_id, crumbs) values
  ('77777777-0000-4000-8000-000000000031', 250), ('77777777-0000-4000-8000-000000000032', 0)
  on conflict (user_id) do update set crumbs = excluded.crumbs;
delete from private.crate_weeks where week_start = private.shop_week_at(now());
insert into private.crate_weeks (week_start, crate_id) values (private.shop_week_at(now()), 'castle-1');

select ok(not has_function_privilege('anon', 'public.buy_cosmetic_crate(text,uuid)', 'execute')
  and not has_function_privilege('anon', 'public.open_saved_crate(uuid)', 'execute')
  and not has_function_privilege('anon', 'public.saved_crates()', 'execute'), 'anon cannot buy, open or list boxes');
select ok(not has_function_privilege('authenticated', 'private.open_purchase(uuid,uuid)', 'execute')
  and not has_table_privilege('authenticated', 'private.cosmetic_crate_purchases', 'select'), 'cooks cannot reach the ledger');

set local role authenticated;
set local request.jwt.claims = '{"sub":"77777777-0000-4000-8000-000000000031","is_anonymous":false}';
select is(saved_crates(), '[]'::jsonb, 'a new cook has no boxes');
select throws_ok($$select buy_cosmetic_crate('space-1', '99999999-0000-4000-8000-000000000031')$$, '22023',
  'crate_unavailable', 'a box from another week is not for sale');
select throws_ok($$select buy_cosmetic_crate('castle-1', null)$$, '22023', 'request_required', 'a purchase needs a request id');
select lives_ok($$select buy_cosmetic_crate('castle-1', '99999999-0000-4000-8000-000000000031')$$, 'a cook buys a box for later');
select lives_ok($$select buy_cosmetic_crate('castle-1', '99999999-0000-4000-8000-000000000031')$$, 'a retry is accepted');
select is((select crumbs from wallets), 150, 'a retry does not pay twice');
select is(saved_crates(), '[{"id": "99999999-0000-4000-8000-000000000031", "crate_id": "castle-1", "name": "Castle Box"}]'::jsonb,
  'the unopened box is listed');
select is((select count(*) from owned_cosmetics where cosmetic_id not in ('white', 'toque', 'cream')), 0::bigint,
  'an unopened box grants nothing');

set local request.jwt.claims = '{"sub":"77777777-0000-4000-8000-000000000032","is_anonymous":false}';
select throws_ok($$select open_saved_crate('99999999-0000-4000-8000-000000000031')$$, '22023', 'crate_not_found',
  'nobody else can open it');
select throws_ok($$select buy_cosmetic_crate('castle-1', '99999999-0000-4000-8000-000000000032')$$, '22023',
  'not_enough_crumbs', 'an empty wallet cannot buy a box');
select is(saved_crates(), '[]'::jsonb, 'a failed purchase leaves no box');

-- The box stays good after the shop moves on and retires it.
reset role;
update private.crate_weeks set crate_id = 'space-1' where week_start = private.shop_week_at(now());
update private.cosmetic_crates set available = false where id = 'castle-1';
set local role authenticated;
set local request.jwt.claims = '{"sub":"77777777-0000-4000-8000-000000000031","is_anonymous":false}';
create temp table opened on commit drop as
select open_saved_crate('99999999-0000-4000-8000-000000000031') as prize from generate_series(1, 3);
select is((select count(distinct prize) from opened), 1::bigint, 'opening again returns the same prize');
select is((select sum(quantity) from owned_cosmetics where cosmetic_id = (select prize ->> 'id' from opened limit 1)), 1::bigint,
  'the prize is granted once');
select is((select prize ->> 'crumbs' from opened limit 1), '150', 'opening a saved box is free');
select is(saved_crates(), '[]'::jsonb, 'an opened box leaves the list');

-- Opening straight away still works and never leaves a box behind.
select lives_ok($$select open_cosmetic_crate('space-1', '99999999-0000-4000-8000-000000000033')$$, 'a cook buys and opens in one step');
select is((select crumbs from wallets)::text || saved_crates()::text, '50[]', 'it costs the same and leaves no box');
select throws_ok($$select buy_cosmetic_crate('castle-1', '99999999-0000-4000-8000-000000000033')$$, '22023',
  'request_id_reused', 'a request id belongs to one box');

select * from finish();
rollback;
