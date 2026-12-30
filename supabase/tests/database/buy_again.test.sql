begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(6);

insert into auth.users (id) values ('99999999-1111-4000-8000-000000000071'), ('99999999-1111-4000-8000-000000000072');
insert into friendships (requester_id, addressee_id, status) values
  ('99999999-1111-4000-8000-000000000071', '99999999-1111-4000-8000-000000000072', 'accepted');
insert into wallets (user_id, crumbs) values ('99999999-1111-4000-8000-000000000071', 1000)
  on conflict (user_id) do update set crumbs = 1000;
set local role authenticated;
set local request.jwt.claims = '{"sub":"99999999-1111-4000-8000-000000000071","is_anonymous":false}';
create temp table offer on commit drop as
  select item ->> 'id' as id, (item ->> 'price')::integer as price from jsonb_array_elements(quest_board('UTC') -> 'shop') as item limit 1;

select is((select (buy_cosmetic(id) ->> 'crumbs')::integer from offer), (select 1000 - price from offer), 'the first copy is paid for');
select throws_ok('select buy_cosmetic(id) from offer', '22023', 'already_owned', 'a double tap buys nothing');
select is((select crumbs from wallets), (select 1000 - price from offer), 'and costs nothing');
select gift_cosmetic('99999999-1111-4000-8000-000000000072', (select id from offer), gen_random_uuid());
select is((select (buy_cosmetic(id) ->> 'crumbs')::integer from offer), (select 1000 - 2 * price from offer),
  'a copy bought after giving the first away is paid for too');
select is((select count(*) from crumb_activity where source = 'shop'), 2::bigint, 'both purchases are in the activity');

-- A purchase from before each had its own receipt.
reset role;
delete from crumb_activity where source = 'shop';
insert into crumb_activity (user_id, source, event_key, amount_hundredths)
  select '99999999-1111-4000-8000-000000000071', 'shop', id, -price * 100 from offer;
set local role authenticated;
select gift_cosmetic('99999999-1111-4000-8000-000000000072', (select id from offer), gen_random_uuid());
select is((select (buy_cosmetic(id) ->> 'crumbs')::integer from offer), (select 1000 - 3 * price from offer),
  'an older purchase does not make the next one free');

select * from finish();
rollback;
