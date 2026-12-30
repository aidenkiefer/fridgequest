begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
set local time zone 'UTC';
select plan(45);

insert into auth.users (id) values
  ('f2040000-0000-4000-8000-000000000001'),
  ('f2040000-0000-4000-8000-000000000002'),
  ('f2040000-0000-4000-8000-000000000003');
insert into public.friendships (requester_id, addressee_id, status) values
  ('f2040000-0000-4000-8000-000000000001', 'f2040000-0000-4000-8000-000000000002', 'accepted');
insert into public.ingredients (id, name, category, icon_key, default_unit) values
  ('test-dragonfruit-jam', 'Dragonfruit Jam', 'pantry', 'jar', 'count');

select ok(not has_column_privilege('anon', 'public.recipe_ingredients', 'custom_name', 'SELECT'),
  'signed-out callers cannot read recipe names directly');
select ok(not has_column_privilege('anon', 'public.grocery_items', 'custom_name', 'SELECT'),
  'signed-out callers cannot read grocery names directly');

set local role authenticated;
set local request.jwt.claims = '{"sub":"f2040000-0000-4000-8000-000000000001","is_anonymous":false}';

select set_config('test.mixed_recipe', public.save_personal_recipe(
  'Jam toast',
  '[{"ingredient_id":"test-dragonfruit-jam","quantity":2,"unit":"count"},
    {"custom_name":"  Dragonfruit  Jam  ","quantity":2,"unit":"count"},
    {"custom_name":"DRAGONFRUIT JAM","quantity":2,"unit":"count"}]',
  '[{"instruction":"Spread the jam.","timer_seconds":30}]'
)::text, true);
select results_eq(
  $$select position, ingredient_id, custom_name, custom_name_key
    from public.recipe_ingredients where recipe_id = current_setting('test.mixed_recipe')::uuid
    order by position$$,
  $$values
    (1, 'test-dragonfruit-jam'::text, null::text, null::text),
    (2, null::text, 'Dragonfruit Jam', 'dragonfruit jam'),
    (3, null::text, 'DRAGONFRUIT JAM', 'dragonfruit jam')$$,
  'save preserves catalog IDs and positions and normalizes custom names separately'
);
select throws_ok(
  $$insert into public.recipe_ingredients (recipe_id, position, quantity, unit)
    values (current_setting('test.mixed_recipe')::uuid, 4, 1, 'count')$$,
  '23514', null, 'recipe lines require an identity'
);
select throws_ok(
  $$insert into public.recipe_ingredients
    (recipe_id, position, ingredient_id, custom_name, quantity, unit)
    values (current_setting('test.mixed_recipe')::uuid, 4, 'test-dragonfruit-jam', 'Jam', 1, 'count')$$,
  '23514', null, 'recipe lines cannot have both identities'
);
select throws_ok(
  $$select public.save_personal_recipe('Blank name', jsonb_build_array(jsonb_build_object(
    'custom_name', E' \t\n ', 'quantity', 1, 'unit', 'count')), '[{"instruction":"Stir."}]')$$,
  '23514', null, 'saving rejects whitespace-only names'
);
select throws_ok(
  $$select public.save_personal_recipe('Long name', jsonb_build_array(jsonb_build_object(
    'custom_name', repeat('a', 101), 'quantity', 1, 'unit', 'count')), '[{"instruction":"Stir."}]')$$,
  '23514', null, 'saving rejects names over 100 characters'
);

insert into public.pantry_items (ingredient_id, quantity, unit)
values ('test-dragonfruit-jam', 2, 'count');
insert into public.pantry_items (custom_name, quantity, unit, expires_on, recipe_usage) values
  (E'  DRAGONFRUIT\t JAM   ', 1, 'count', current_date, 'addon_only'),
  ('dragonfruit jam', 2, 'count', current_date + 2, 'ingredient'),
  ('Dragonfruit Jam', 50, 'count', current_date - 1, 'ingredient'),
  ('Dragonfruit Jam', 50, 'count', null, 'excluded'),
  ('Dragonfruit Jam', 50, 'g', null, 'ingredient');

select throws_ok(
  $$select public.complete_meal(current_setting('test.mixed_recipe')::uuid,
    'f2041000-0000-4000-8000-000000000001', 'UTC', null)$$,
  'P0001', 'insufficient_pantry',
  'duplicates pool demand and expired, excluded, wrong-unit and catalog lots cannot fill the custom shortage'
);
select is(
  (select quantity from public.pantry_items where ingredient_id = 'test-dragonfruit-jam'),
  2::numeric, 'an insufficient custom line rolls back catalog consumption'
);
select is(
  (select sum(quantity) from public.pantry_items
    where custom_name_key = 'dragonfruit jam' and expires_on >= current_date),
  3::numeric, 'an insufficient custom line rolls back custom consumption'
);
select is_empty(
  $$select id from public.meals where recipe_id = current_setting('test.mixed_recipe')::uuid$$,
  'an insufficient meal creates no cooking log'
);

select is(public.add_recipe_missing_to_grocery(current_setting('test.mixed_recipe')::uuid, current_date),
  1, 'the mixed recipe adds just one custom shortage');
select is(
  (select quantity from public.grocery_items where custom_name_key = 'dragonfruit jam' and unit = 'count'),
  1::numeric, 'shortage subtracts both eligible pantry lots only once'
);
select throws_ok(
  $$select public.add_recipe_missing_to_grocery(current_setting('test.mixed_recipe')::uuid, current_date)$$,
  '23505', 'already_on_list', 'trying to add a recipe twice keeps the original quantities'
);

select set_config('test.second_recipe', public.save_personal_recipe(
  'Jam sampler',
  '[{"custom_name":"dragonfruit   JAM","quantity":5,"unit":"count"},
    {"custom_name":"Dragonfruit Jam","quantity":3,"unit":"ml"},
    {"ingredient_id":"test-dragonfruit-jam","quantity":3,"unit":"count"}]',
  '[{"instruction":"Serve."}]'
)::text, true);
select is(public.add_recipe_missing_to_grocery(current_setting('test.second_recipe')::uuid, current_date),
  3, 'a second recipe adds its custom shortages and a catalog shortage independently');
select results_eq(
  $$select ingredient_id, custom_name, unit::text, quantity
    from public.grocery_items order by ingredient_id nulls first, unit$$,
  $$values
    (null::text, 'Dragonfruit Jam'::text, 'count'::text, 3::numeric),
    (null::text, 'Dragonfruit Jam', 'ml', 3::numeric),
    ('test-dragonfruit-jam', null::text, 'count', 1::numeric)$$,
  'same custom name and unit add into the first row, while other units and catalog items stay separate'
);
select throws_ok(
  $$insert into public.grocery_items (list_id, custom_name, quantity, unit)
    select id, ' DRAGONFRUIT  JAM ', 1, 'count' from public.grocery_lists$$,
  '23505', null, 'the grocery unique constraint also rejects direct duplicate inserts'
);
select throws_ok(
  $$insert into public.grocery_items (list_id, ingredient_id, custom_name, quantity, unit)
    select id, 'test-dragonfruit-jam', 'Jam', 1, 'count' from public.grocery_lists$$,
  '23514', null, 'grocery lines cannot have both identities'
);
select throws_ok(
  $$insert into public.grocery_items (list_id, quantity, unit)
    select id, 1, 'count' from public.grocery_lists$$,
  '23514', null, 'grocery lines require an identity'
);
select set_config('test.custom_grocery', (
  select id from public.grocery_items where custom_name_key = 'dragonfruit jam' and unit = 'count'
)::text, true);
select set_config('test.grocery_list', (select id from public.grocery_lists)::text, true);
select set_config('test.share_token', public.create_grocery_share(), true);

set local role anon;
set local request.jwt.claims = '{}';
select results_eq(
  $$select name, unit::text, quantity
    from public.read_shared_grocery_list(current_setting('test.share_token')) order by unit, quantity$$,
  $$values
    ('Dragonfruit Jam'::text, 'count'::text, 1::numeric),
    ('Dragonfruit Jam', 'count', 3::numeric),
    ('Dragonfruit Jam', 'ml', 3::numeric)$$,
  'the token exposes names, units and amounts from both grocery identities'
);

set local role authenticated;
set local request.jwt.claims = '{"sub":"f2040000-0000-4000-8000-000000000002","is_anonymous":false}';
select is_empty(
  $$select custom_name from public.recipe_ingredients where recipe_id = current_setting('test.mixed_recipe')::uuid$$,
  'even friends cannot read private custom recipe names'
);
select throws_ok(
  $$select public.clone_recipe(current_setting('test.mixed_recipe')::uuid)$$,
  '42501', 'recipe_unavailable', 'even friends cannot copy a private recipe'
);
select is_empty(
  $$select custom_name from public.pantry_items where custom_name_key = 'dragonfruit jam'$$,
  'friends cannot see pantry custom names'
);
select is_empty(
  $$select custom_name from public.grocery_items where custom_name_key = 'dragonfruit jam'$$,
  'friends cannot see grocery custom names'
);
select throws_ok(
  $$select public.stock_grocery_item(current_setting('test.custom_grocery')::uuid)$$,
  '42501', 'item_unavailable', 'friends cannot stock someone else’s grocery item'
);
select throws_ok(
  $$insert into public.grocery_items (list_id, custom_name, quantity, unit)
    values (current_setting('test.grocery_list')::uuid, 'Jam', 1, 'count')$$,
  '42501', null, 'friends cannot add their own row to someone else’s grocery list'
);

set local request.jwt.claims = '{"sub":"f2040000-0000-4000-8000-000000000001","is_anonymous":false}';
update public.recipes set shared_at = now() where id = current_setting('test.mixed_recipe')::uuid;

set local request.jwt.claims = '{"sub":"f2040000-0000-4000-8000-000000000003","is_anonymous":false}';
select is_empty(
  $$select custom_name from public.recipe_ingredients where recipe_id = current_setting('test.mixed_recipe')::uuid$$,
  'a stranger cannot read a shared recipe’s custom names'
);

set local request.jwt.claims = '{"sub":"f2040000-0000-4000-8000-000000000002","is_anonymous":false}';
select is(
  (select custom_name from public.recipe_ingredients
    where recipe_id = current_setting('test.mixed_recipe')::uuid and position = 2),
  'Dragonfruit Jam', 'a friend can read a shared recipe’s custom names'
);
with changed as (
  update public.recipe_ingredients set custom_name = 'Changed'
  where recipe_id = current_setting('test.mixed_recipe')::uuid and position = 2 returning position
)
select is((select count(*) from changed), 0::bigint, 'a friend cannot change the shared recipe');
select set_config('test.cloned_recipe',
  public.clone_recipe(current_setting('test.mixed_recipe')::uuid)::text, true);
select results_eq(
  $$select position, ingredient_id, custom_name, quantity, unit
    from public.recipe_ingredients where recipe_id = current_setting('test.cloned_recipe')::uuid order by position$$,
  $$select position, ingredient_id, custom_name, quantity, unit
    from public.recipe_ingredients where recipe_id = current_setting('test.mixed_recipe')::uuid order by position$$,
  'a friend’s copy preserves both ingredient identities and line positions'
);
select is(
  public.clone_recipe(current_setting('test.mixed_recipe')::uuid),
  current_setting('test.cloned_recipe')::uuid, 'retrying a clone returns the same copy'
);

set local request.jwt.claims = '{"sub":"f2040000-0000-4000-8000-000000000001","is_anonymous":false}';
select is_empty(
  $$select custom_name from public.recipe_ingredients where recipe_id = current_setting('test.cloned_recipe')::uuid$$,
  'the original owner cannot read the friend’s private copy'
);
select set_config('test.stocked_lot',
  public.stock_grocery_item(current_setting('test.custom_grocery')::uuid)::text, true);
select results_eq(
  $$select ingredient_id, custom_name, quantity, unit::text, pantry_kind::text, recipe_usage::text
    from public.pantry_items where id = current_setting('test.stocked_lot')::uuid$$,
  $$values (null::text, 'Dragonfruit Jam'::text, 3::numeric, 'count'::text, 'regular'::text, 'ingredient'::text)$$,
  'stocking adds a normal custom pantry lot with the grocery display name and amount'
);
select is_empty(
  $$select id from public.grocery_items where id = current_setting('test.custom_grocery')::uuid$$,
  'stocking removes the grocery row'
);

select set_config('test.cooked_meal', public.complete_meal(current_setting('test.mixed_recipe')::uuid,
  'f2041000-0000-4000-8000-000000000001', 'UTC', null)::text, true);
select is_empty(
  $$select id from public.pantry_items where ingredient_id = 'test-dragonfruit-jam'$$,
  'mixed completion consumes the required catalog stock'
);
select is_empty(
  $$select id from public.pantry_items where custom_name_key = 'dragonfruit jam' and expires_on >= current_date$$,
  'mixed completion uses both dated eligible lots before the undated lot'
);
select results_eq(
  $$select quantity, use_count from public.pantry_items where id = current_setting('test.stocked_lot')::uuid$$,
  $$values (2::numeric, 1)$$,
  'completion increments the partially used custom lot once for both recipe lines'
);
select is(
  (select sum(quantity) from public.pantry_items
    where id <> current_setting('test.stocked_lot')::uuid and custom_name_key = 'dragonfruit jam'),
  150::numeric, 'expired, excluded and wrong-unit lots are untouched'
);
select is(
  public.complete_meal(current_setting('test.mixed_recipe')::uuid,
    'f2041000-0000-4000-8000-000000000001', 'UTC', null),
  current_setting('test.cooked_meal')::uuid, 'a completion retry returns the original meal'
);
reset role;
select results_eq(
  $$select user_id, weight from private.rewarded_meals where meal_id = current_setting('test.cooked_meal')::uuid$$,
  $$values ('f2040000-0000-4000-8000-000000000001'::uuid, 100)$$,
  'cooking with custom ingredients earns the homemade meal reward once'
);
select is(
  (select amount_hundredths from public.crumb_activity
    where user_id = 'f2040000-0000-4000-8000-000000000001' and source = 'meal'),
  800::bigint, 'the first custom meal of the day pays 8 Crumbs'
);
select is(
  (select array[count(*), count(*) filter (where lot_id = current_setting('test.stocked_lot')::uuid)]
    from private.rewarded_rescues where user_id = 'f2040000-0000-4000-8000-000000000001'),
  array[2, 0]::bigint[], 'both expiring custom lots count as rescues and the undated lot keeps its credit'
);
set local role authenticated;
select is(
  public.save_personal_recipe('Edited jam toast',
    '[{"custom_name":"Berry Jam","quantity":1,"unit":"count"}]',
    '[{"instruction":"Spread."}]', current_setting('test.mixed_recipe')::uuid),
  current_setting('test.mixed_recipe')::uuid, 'editing custom ingredients keeps the recipe ID'
);
select results_eq(
  $$select title, recipe_id from public.meals where id = current_setting('test.cooked_meal')::uuid$$,
  $$values ('Jam toast'::text, current_setting('test.mixed_recipe')::uuid)$$,
  'the cooking log keeps the title snapshot and recipe link after editing'
);

update public.recipes set shared_at = null where id = current_setting('test.mixed_recipe')::uuid;
update public.meals set posted_at = now() where id = current_setting('test.cooked_meal')::uuid;
set local request.jwt.claims = '{"sub":"f2040000-0000-4000-8000-000000000002","is_anonymous":false}';
select is(
  (select custom_name from public.recipe_ingredients where recipe_id = current_setting('test.mixed_recipe')::uuid),
  'Berry Jam', 'a posted meal also makes its recipe’s custom names visible to friends'
);

select * from finish();
rollback;
