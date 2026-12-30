begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
set local time zone 'UTC';
select plan(20);

insert into auth.users (id) values
  ('10000000-0000-4000-8000-000000000011'),
  ('10000000-0000-4000-8000-000000000012');
insert into ingredients (id, name, category, icon_key, default_unit) values
  ('quest-eggs', 'Quest eggs', 'protein', 'egg', 'count');
insert into recipes (id, user_id, title, source) values
  ('20000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000011', 'Quick eggs', 'personal'),
  ('20000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000011', 'Slow eggs', 'personal');
insert into recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit) values
  ('20000000-0000-4000-8000-000000000011', 1, 'quest-eggs', 1, 'count'),
  ('20000000-0000-4000-8000-000000000012', 1, 'quest-eggs', 1, 'count');
insert into recipe_steps (recipe_id, position, instruction, timer_seconds) values
  ('20000000-0000-4000-8000-000000000011', 1, 'Cook quickly.', 180),
  ('20000000-0000-4000-8000-000000000012', 1, 'Cook slowly.', 1500);
insert into pantry_items (user_id, ingredient_id, quantity, unit, expires_on) values
  ('10000000-0000-4000-8000-000000000011', 'quest-eggs', 4, 'count', current_date);

select ok(not has_function_privilege('anon', 'public.quest_board(text)', 'execute'),
  'no anonymous quest board');
select ok(not has_table_privilege('authenticated', 'public.wallets', 'insert'),
  'clients cannot write wallets');
select ok(not has_table_privilege('authenticated', 'public.owned_cosmetics', 'insert'),
  'clients cannot grant cosmetics');

set local role authenticated;
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000011","is_anonymous":false}';

select lives_ok($$select complete_meal('20000000-0000-4000-8000-000000000011', '30000000-0000-4000-8000-000000000011')$$,
  'cooking a quick meal succeeds');
select is((select crumbs from wallets), 26, 'the first meal and both daily quests pay crumbs');
select is((quest_board('UTC') -> 'quests' -> 0 ->> 'complete')::boolean, true,
  'cook-a-meal quest completes');
select is((quest_board('UTC') -> 'quests' -> 1 ->> 'complete')::boolean, true,
  'under-20-minute quest completes');
select is((quest_board('UTC') -> 'quests' -> 2 ->> 'progress')::integer, 1,
  'using a soon-to-expire lot counts as a rescue');

select is(complete_meal('20000000-0000-4000-8000-000000000011', '30000000-0000-4000-8000-000000000011'),
  (select id from meals), 'retry returns the saved meal');
select is((select crumbs from wallets), 26, 'retry does not pay crumbs again');

select throws_ok($$select buy_cosmetic('white')$$, '22023', 'already_owned',
  'starter clothes cannot be bought');
select throws_ok(
  format(
    'select buy_cosmetic(%L)',
    (
      select c.id
      from cosmetics c
      where not c.starter
        and not exists (
          select 1
          from jsonb_array_elements(quest_board('UTC') -> 'shop') item
          where item ->> 'id' = c.id
        )
      order by c.id
      limit 1
    )
  ),
  '22023',
  'not_in_shop',
  'cosmetics outside this week’s stock cannot be bought'
);

select lives_ok($$select complete_meal('20000000-0000-4000-8000-000000000012', '30000000-0000-4000-8000-000000000012')$$,
  'a second slower cook succeeds');
select is((quest_board('UTC') -> 'quests' -> 2 ->> 'progress')::numeric, 1::numeric,
  'several portions of the same lot still count as one rescue');
reset role;
update wallets set crumbs = 40 where user_id = '10000000-0000-4000-8000-000000000011';
set local role authenticated;
select lives_ok(
  format('select buy_cosmetic(%L)', (quest_board('UTC') -> 'shop' -> 0 ->> 'id')),
  'buying this week’s first shop item succeeds'
);
select is(
  (select crumbs from wallets),
  40 - (select price from cosmetics where id = quest_board('UTC') -> 'shop' -> 0 ->> 'id'),
  'purchase spends the listed price'
);

select throws_ok($$select equip_cosmetics('cocoa', 'toque', 'cream')$$, '42501', 'apron_locked',
  'unowned clothes cannot be worn');
select throws_ok(
  $$update profiles set apron = 'strawberry' where id = '10000000-0000-4000-8000-000000000011'$$,
  '42501',
  null,
  'clients cannot rewrite clothes on the profile row'
);

set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000012","is_anonymous":false}';
select is((select count(*) from wallets), 0::bigint, 'another cook cannot read this wallet');
select is((select count(*) from owned_cosmetics), 0::bigint, 'another cook cannot read owned cosmetics');

select * from finish();
rollback;
