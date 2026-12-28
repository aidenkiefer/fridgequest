begin;
create extension if not exists pgtap with schema extensions;
select plan(23);

-- Fixtures are rolled back, never seeded into the app.
insert into auth.users (id) values
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002');
insert into public.ingredients (id, name, category, icon_key, default_unit)
values ('test-item', 'Test item', 'other', 'test', 'g');
insert into public.recipes (id, title, source, source_id, attribution)
values ('00000000-0000-4000-8000-000000000003', 'Test starter', 'original', 'test', 'Test');

select ok(not has_table_privilege('anon', 'public.pantry_items', 'INSERT'), 'no signed-out saves');
select ok(not has_table_privilege('authenticated', 'public.ingredients', 'UPDATE'), 'catalog read-only');
select is((select public from storage.buckets where id = 'meal-photos'), false, 'private bucket');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000001","is_anonymous":true}';
select throws_ok($$insert into public.pantry_items (custom_name, quantity, unit)
  values ('Test', 1, 'count')$$, '42501', null, 'no anonymous Auth saves');
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000001","is_anonymous":false}';

insert into public.profiles (display_name) values ('Test');
insert into public.pantry_items (ingredient_id, quantity, unit, expires_on)
values ('test-item', 1.5, 'g', '2030-01-02'), ('test-item', 1, 'g', null);
insert into public.pantry_items (custom_name, custom_category, quantity, unit)
values ('Test', 'produce', 1, 'count');
select is((select count(*) from public.pantry_items), 3::bigint, 'multiple lots and a custom item');
select is((select quantity from public.pantry_items where expires_on = '2030-01-02'), 1.5, 'dated quantity');
select is((select custom_category::text from public.pantry_items where custom_name = 'Test'), 'produce', 'custom category');
select throws_ok($$insert into public.pantry_items (ingredient_id, quantity, unit)
  values ('test-item', 0, 'g')$$, '23514', null, 'positive quantities only');
select throws_ok($$insert into public.pantry_items (ingredient_id, custom_name, quantity, unit)
  values ('test-item', 'Test', 1, 'g')$$, '23514', null, 'catalog or custom, not both');
select throws_ok($$update public.pantry_items set user_id = '00000000-0000-4000-8000-000000000002'$$,
  '42501', null, 'cannot transfer pantry ownership');

insert into public.recipes (id, title) values ('00000000-0000-4000-8000-000000000004', 'Test private');
insert into public.recipe_steps (recipe_id, position, instruction)
values ('00000000-0000-4000-8000-000000000004', 1, 'Test');
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit)
values ('00000000-0000-4000-8000-000000000004', 1, 'test-item', 1, 'g');
insert into public.meals (recipe_id, title)
values ('00000000-0000-4000-8000-000000000003', 'Test starter');
insert into public.push_subscriptions (endpoint, p256dh, auth)
values ('https://example.invalid/test', 'test', 'test');

select throws_ok($$update public.recipe_steps set recipe_id = '00000000-0000-4000-8000-000000000003'
  where recipe_id = '00000000-0000-4000-8000-000000000004'$$,
  '42501', null, 'cannot move a step into a starter');
select throws_ok($$update public.meals set photo_path = '00000000-0000-4000-8000-000000000002/test.jpg'$$,
  '23514', null, 'no reference to another user photo');

set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is_empty('select * from public.profiles', 'profile private');
select is_empty('select * from public.pantry_items', 'pantry private');
select is_empty('delete from public.pantry_items returning id', 'no cross-user deletion');
select is_empty('select * from public.meals', 'log private');
select is_empty('select * from public.push_subscriptions', 'subscription private');
select is_empty($$select * from public.recipes where source = 'personal'$$, 'personal recipes private');
select is_empty($$select * from public.recipe_steps where recipe_id = '00000000-0000-4000-8000-000000000004'$$, 'steps private');
select is_empty($$select * from public.recipe_ingredients where recipe_id = '00000000-0000-4000-8000-000000000004'$$, 'requirements private');
select isnt_empty($$select * from public.recipes where id = '00000000-0000-4000-8000-000000000003'$$, 'starter visible');
select is_empty($$delete from public.recipes where source = 'original' returning id$$, 'starter read-only');
select throws_ok($$insert into public.meals (recipe_id, title)
  values ('00000000-0000-4000-8000-000000000004', 'Test')$$, '42501', null, 'cannot log a hidden recipe');

select * from finish();
rollback;
