begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(14);

select is((select count(*) from private.legendary_sets as item_set
  join cosmetics as hat on hat.id = item_set.hat_id and hat.slot = 'hat' and hat.rarity = 'legendary'
  join cosmetics as apron on apron.id = item_set.apron_id and apron.slot = 'apron' and apron.rarity = 'legendary'),
  (select count(*) from private.legendary_sets), 'every set is a legendary hat and a legendary apron');
select is(private.shop_month_at('2027-02-01 05:59:59+00'), date '2027-01-01', 'the set stays until Chicago midnight');
select is(private.shop_month_at('2027-02-01 06:00:00+00'), date '2027-02-01', 'the set changes at Chicago midnight');
select is(array(select private.legendary_set_for_month((date '2030-01-01' + make_interval(months => month))::date)
    from generate_series(0, 5) as month order by month),
  array['lava-forge', 'deep-sea', 'midnight-snack', 'koi-pond', 'honey-drip', 'lava-forge'], 'sets take turns');

insert into auth.users (id) values ('77777777-0000-4000-8000-000000000031');
insert into private.legendary_months (month_start, set_id) values (private.shop_month_at(now()), 'deep-sea')
  on conflict (month_start) do update set set_id = 'deep-sea';
select ok(not has_function_privilege('anon', 'public.monthly_legendaries()', 'execute'), 'anon cannot read the set');

set local role authenticated;
set local request.jwt.claims = '{"sub":"77777777-0000-4000-8000-000000000031","is_anonymous":false}';
select is(monthly_legendaries() ->> 'name', 'Deep Sea', 'the shop shows this month''s set');
select is(monthly_legendaries() -> 'items',
  '[{"id": "shark-bite-hood", "price": 375, "rarity": "legendary", "owned": false},
    {"id": "kraken-overalls", "price": 375, "rarity": "legendary", "owned": false}]'::jsonb, 'both pieces are at full price');
select ok((monthly_legendaries() ->> 'resets_at')::timestamptz > now(), 'the set has an end date');
select throws_ok($$select buy_cosmetic('shark-bite-hood')$$, '22023', 'not_enough_crumbs', 'an empty wallet cannot buy');
select throws_ok($$select buy_cosmetic('lava-horned-helmet')$$, '22023', 'not_in_shop', 'another month''s piece is not sold');

reset role;
insert into wallets (user_id, crumbs) values ('77777777-0000-4000-8000-000000000031', 400)
  on conflict (user_id) do update set crumbs = 400;
set local role authenticated;
select is(buy_cosmetic('shark-bite-hood'), '{"id": "shark-bite-hood", "crumbs": 25}'::jsonb, 'buying charges the full price once');
select is((select quantity from owned_cosmetics where cosmetic_id = 'shark-bite-hood'), 1, 'the piece is in the closet');
select throws_ok($$select buy_cosmetic('shark-bite-hood')$$, '22023', 'already_owned', 'it cannot be bought twice');
select ok((monthly_legendaries() -> 'items' -> 0 ->> 'owned')::boolean, 'the shop shows it as owned');

select * from finish();
rollback;
