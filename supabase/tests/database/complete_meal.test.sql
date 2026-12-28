begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
set local time zone 'UTC';
select plan(22);

insert into auth.users (id) values
  ('10000000-0000-4000-8000-000000000001'),
  ('10000000-0000-4000-8000-000000000002');
insert into ingredients (id, name, category, icon_key, default_unit) values
  ('rpc-flour', 'Test flour', 'pantry', 'flour', 'g'),
  ('rpc-milk', 'Test milk', 'dairy', 'milk', 'ml');
insert into recipes (id, user_id, title, source, source_id, attribution) values
  ('20000000-0000-4000-8000-000000000001', null, 'Test starter', 'original', 'rpc-test', 'Fixture'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'Test personal', 'personal', null, null),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001', 'Test empty', 'personal', null, null);
insert into recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit) values
  ('20000000-0000-4000-8000-000000000001', 1, 'rpc-flour', 2.25, 'g'),
  ('20000000-0000-4000-8000-000000000001', 2, 'rpc-milk', 50, 'ml'),
  ('20000000-0000-4000-8000-000000000001', 3, 'rpc-flour', 1.25, 'g'),
  ('20000000-0000-4000-8000-000000000002', 1, 'rpc-milk', 10, 'ml');
insert into pantry_items (user_id, ingredient_id, quantity, unit, expires_on) values
  ('10000000-0000-4000-8000-000000000001', 'rpc-flour', 8, 'g', current_date - 1),
  ('10000000-0000-4000-8000-000000000001', 'rpc-flour', 2, 'g', current_date),
  ('10000000-0000-4000-8000-000000000001', 'rpc-flour', 4, 'g', current_date + 1),
  ('10000000-0000-4000-8000-000000000001', 'rpc-flour', 9, 'g', null),
  ('10000000-0000-4000-8000-000000000001', 'rpc-milk', 60, 'ml', current_date - 1),
  ('10000000-0000-4000-8000-000000000001', 'rpc-milk', 60, 'g', null),
  ('10000000-0000-4000-8000-000000000002', 'rpc-milk', 60, 'ml', null);

select ok(not has_function_privilege('anon', 'public.complete_meal(uuid,uuid,text,text)', 'execute'),
  'no anonymous RPC');
select ok(not has_table_privilege('authenticated', 'private.meal_completions', 'insert'),
  'clients cannot forge receipts');
set local role authenticated;
select throws_ok($$select complete_meal(gen_random_uuid(), gen_random_uuid())$$,
  '42501', 'authentication_required', 'a session must identify the cook');
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000001","is_anonymous":true}';
select throws_ok($$select complete_meal('20000000-0000-4000-8000-000000000001', gen_random_uuid())$$,
  '42501', 'authentication_required', 'reject anonymous Auth sessions');
set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000001","is_anonymous":false}';
select throws_ok($$select complete_meal('20000000-0000-4000-8000-000000000002', gen_random_uuid())$$,
  '42501', 'recipe_unavailable', 'cannot cook someone else’s recipe');
select throws_ok($$select complete_meal('20000000-0000-4000-8000-000000000003', gen_random_uuid())$$,
  '22023', 'empty_recipe', 'no empty recipe');
select throws_ok($$select complete_meal('20000000-0000-4000-8000-000000000001', gen_random_uuid(), 'UTC+48')$$,
  '22023', 'invalid_time_zone', 'reject arbitrary time offsets');
select throws_ok($$select complete_meal('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001')$$,
  'P0001', 'insufficient_pantry', 'expired, wrong unit or another cook’s lots cannot cover milk');
select is((select sum(quantity) from pantry_items where ingredient_id = 'rpc-flour'),
  23::numeric, 'shortage rolls back earlier flour deductions');
select is_empty('select id from meals', 'no meal on failure');

insert into pantry_items (ingredient_id, quantity, unit) values ('rpc-milk', 100, 'ml');
select throws_ok($$select complete_meal('20000000-0000-4000-8000-000000000001', gen_random_uuid(),
  'UTC', '10000000-0000-4000-8000-000000000002/dish.jpg')$$,
  '23514', null, 'foreign photo path fails the meal insert and rolls back deductions');
select lives_ok($$select complete_meal('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001')$$,
  'restocking allows the failed request to succeed');
select is(complete_meal('20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001'),
  (select id from meals), 'retry returns the saved meal ID');
select results_eq('select title, photo_path from meals',
  $$values ('Test starter'::text, null::text)$$, 'one meal with the recipe title and pixel fallback');
select results_eq($$select quantity, use_count from pantry_items where ingredient_id = 'rpc-flour' order by expires_on$$,
  $$values (8::numeric, 0), (2.5, 1), (9, 0)$$,
  'repeated quantities combined once, today exhausted, tomorrow before undated');
select is((select quantity from pantry_items where ingredient_id = 'rpc-milk' and unit = 'ml' and expires_on is null),
  50::numeric, 'retry leaves enough milk for another cook');
select throws_ok($$select complete_meal('20000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000001')$$,
  '22023', 'request_id_reused', 'a request cannot be rebound to another recipe');

set local request.jwt.claims = '{"sub":"10000000-0000-4000-8000-000000000002","is_anonymous":false}';
select lives_ok($$select complete_meal('20000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000001',
  'America/Chicago', '10000000-0000-4000-8000-000000000002/dish.jpg')$$,
  'another cook can reuse that ID for their own recipe');
select is((select quantity from pantry_items), 50::numeric, 'second cook used only their own lot');
select is((select photo_path from meals), '10000000-0000-4000-8000-000000000002/dish.jpg',
  'personal log contains only the cook’s own photo');
delete from meals;
select lives_ok($$select complete_meal('20000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000001')$$,
  'receipt survives deleting the meal');
select ok(not exists (select from meals) and (select quantity from pantry_items) = 50,
  'a stale retry neither recreates the meal nor deducts again');

select * from finish();
rollback;
