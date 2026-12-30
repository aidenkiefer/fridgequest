-- Run against an isolated local database at 20261229031000.
-- This transaction applies the production migrations and rolls back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(5);

insert into auth.users (id) values ('a1230000-0000-4000-8000-000000000001');
insert into wallets (user_id, crumbs) values ('a1230000-0000-4000-8000-000000000001', 73);
insert into owned_cosmetics (user_id, cosmetic_id)
values ('a1230000-0000-4000-8000-000000000001', 'strawberry');
insert into quest_progress (user_id, quest_id, period_key, progress, target, reward, completed_at, rewarded_at)
values ('a1230000-0000-4000-8000-000000000001', 'cook-meal', '2026-12-28', 1, 1, 8, now(), now());

\ir ../migrations/20261230010000_crumb_wallet.sql
\ir ../migrations/20261230011000_cosmetic_inventory.sql
\ir ../migrations/20261230012000_weighted_meal_rewards.sql

select is((select crumbs from wallets where user_id = 'a1230000-0000-4000-8000-000000000001'), 73, 'upgrade preserves balance');
select is((select amount_hundredths from crumb_activity where user_id = 'a1230000-0000-4000-8000-000000000001' and source = 'opening_balance'), 7300::bigint,
  'opening ledger activity matches the legacy balance');
select is((select quantity from owned_cosmetics where user_id = 'a1230000-0000-4000-8000-000000000001' and cosmetic_id = 'strawberry'), 1,
  'existing paid cosmetics become one owned copy');
select is((select progress from quest_progress where user_id = 'a1230000-0000-4000-8000-000000000001'), 1::numeric, 'quest progress carries forward');
select is(private.bump_quest('a1230000-0000-4000-8000-000000000001', 'cook-meal', '2026-12-28', 1, 1, 8), 0,
  'old paid quest does not issue a second credit');

select * from finish();
rollback;
