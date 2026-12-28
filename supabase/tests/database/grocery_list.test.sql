begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(13);

insert into auth.users (id) values
  ('30000000-0000-4000-8000-000000000001'),
  ('30000000-0000-4000-8000-000000000002');
insert into ingredients (id, name, category, icon_key, default_unit) values
  ('groc-milk', 'Grocery milk', 'dairy', 'milk', 'ml'),
  ('groc-oats', 'Grocery oats', 'pantry', 'oats', 'g');
insert into recipes (id, user_id, title, source, source_id, attribution) values
  ('40000000-0000-4000-8000-000000000001', null, 'Grocery porridge', 'original', 'groc-test', 'Fixture');
insert into recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit) values
  ('40000000-0000-4000-8000-000000000001', 1, 'groc-oats', 40, 'g'),
  ('40000000-0000-4000-8000-000000000001', 2, 'groc-milk', 250, 'ml');
insert into pantry_items (user_id, ingredient_id, quantity, unit, expires_on) values
  ('30000000-0000-4000-8000-000000000001', 'groc-oats', 100, 'g', null),
  ('30000000-0000-4000-8000-000000000001', 'groc-milk', 180, 'ml', current_date + 2),
  ('30000000-0000-4000-8000-000000000001', 'groc-milk', 100, 'ml', current_date - 1);

select ok(not has_table_privilege('anon', 'public.grocery_items', 'SELECT'), 'lists stay private');
select ok(has_function_privilege('anon', 'public.read_shared_grocery_list(text)', 'execute'),
  'shared lists are readable by token');

set local role authenticated;
set local request.jwt.claims = '{"sub":"30000000-0000-4000-8000-000000000001","is_anonymous":false}';

select is(
  public.add_recipe_missing_to_grocery('40000000-0000-4000-8000-000000000001', current_date),
  1,
  'only the short ingredient is added'
);
select is(
  (select quantity from public.grocery_items where ingredient_id = 'groc-milk'),
  70::numeric,
  'missing milk matches cook-now math'
);
select throws_ok(
  $$select public.add_recipe_missing_to_grocery('40000000-0000-4000-8000-000000000001', current_date)$$,
  '23505',
  'already_on_list',
  'the same recipe is not added twice'
);

select public.create_grocery_share();
select ok(
  (select share_token ~ '^[a-f0-9]{64}$' from public.grocery_lists),
  'share token is created'
);

select public.stock_grocery_item((select id from public.grocery_items where ingredient_id = 'groc-milk'));
select is_empty('select * from public.grocery_items', 'checked items leave the list');
select is(
  (select quantity from public.pantry_items where ingredient_id = 'groc-milk' and expires_on is null),
  70::numeric,
  'checked milk lands in the pantry'
);

set local request.jwt.claims = '{"sub":"30000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is_empty('select * from public.grocery_items', 'other cooks cannot see the list');
select is_empty('select * from public.grocery_lists', 'other cooks cannot see the token row');

reset role;
create temp table share as
  select share_token from public.grocery_lists
  where user_id = '30000000-0000-4000-8000-000000000001';
grant select on share to anon;
set local role anon;
select ok(public.shared_grocery_list_exists((select share_token from share)), 'anon can confirm a share token');
select is_empty(
  $$select * from public.read_shared_grocery_list((select share_token from share))$$,
  'a stocked shared list is empty'
);
select ok(not has_table_privilege('anon', 'public.grocery_lists', 'SELECT'), 'anon cannot read grocery_lists');

select * from finish();
rollback;
