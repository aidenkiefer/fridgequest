begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(12);

insert into auth.users (id) values ('e1040000-0000-4000-8000-000000000001');
insert into public.ingredients (id, name, category, icon_key, default_unit) values
  ('eligibility-ramen', 'Instant ramen', 'pantry', 'ramen', 'count'),
  ('eligibility-noodles', 'Plain noodles', 'pantry', 'noodles', 'count'),
  ('eligibility-frozen', 'Frozen dinner', 'other', 'frozen', 'count');

set local role authenticated;
set local request.jwt.claims = '{"sub":"e1040000-0000-4000-8000-000000000001","is_anonymous":false}';

insert into public.recipes (id, title) values
  ('e1041000-0000-4000-8000-000000000001', 'Party ramen'),
  ('e1041000-0000-4000-8000-000000000002', 'Loaded ramen'),
  ('e1041000-0000-4000-8000-000000000003', 'Plain noodles'),
  ('e1041000-0000-4000-8000-000000000004', 'Frozen dinner');
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit) values
  ('e1041000-0000-4000-8000-000000000001', 1, 'eligibility-ramen', 1, 'count'),
  ('e1041000-0000-4000-8000-000000000001', 2, 'eligibility-ramen', 3, 'count'),
  ('e1041000-0000-4000-8000-000000000002', 1, 'eligibility-ramen', 2, 'count'),
  ('e1041000-0000-4000-8000-000000000003', 1, 'eligibility-noodles', 1, 'count'),
  ('e1041000-0000-4000-8000-000000000004', 1, 'eligibility-frozen', 1, 'count');

insert into public.pantry_items (id, ingredient_id, pantry_kind, recipe_usage, quantity, unit, expires_on) values
  ('e1042000-0000-4000-8000-000000000001', 'eligibility-ramen', 'ready_meal', 'excluded', 10, 'count', current_date),
  ('e1042000-0000-4000-8000-000000000002', 'eligibility-ramen', 'ready_meal', 'addon_only', 2, 'count', current_date + 1),
  ('e1042000-0000-4000-8000-000000000003', 'eligibility-ramen', 'regular', 'ingredient', 1, 'count', current_date + 3),
  ('e1042000-0000-4000-8000-000000000004', 'eligibility-ramen', 'ready_meal', 'addon_only', 5, 'count', current_date - 1),
  ('e1042000-0000-4000-8000-000000000005', 'eligibility-ramen', 'ready_meal', 'addon_only', 9, 'g', null),
  ('e1042000-0000-4000-8000-000000000006', 'eligibility-frozen', 'ready_meal', 'excluded', 3, 'count', null);

select is(add_recipe_missing_to_grocery('e1041000-0000-4000-8000-000000000001', current_date), 1,
  'the exact ramen requirement still has a shortage when excluded stock is ignored');
select is((select quantity from public.grocery_items where ingredient_id = 'eligibility-ramen'), 1::numeric,
  'the shortage counts eligible ingredient and add-on lots across repeated lines');
select throws_ok(
  $$select complete_meal('e1041000-0000-4000-8000-000000000001','e1043000-0000-4000-8000-000000000001')$$,
  'P0001', 'insufficient_pantry', 'completion agrees with the grocery shortage'
);
select is((select quantity from public.pantry_items where id = 'e1042000-0000-4000-8000-000000000002'), 2::numeric,
  'insufficient completion rolls back eligible lot changes');
select lives_ok(
  $$select complete_meal('e1041000-0000-4000-8000-000000000002','e1043000-0000-4000-8000-000000000002')$$,
  'the add-on can complete an explicitly named ramen recipe'
);
select is_empty(
  $$select id from public.pantry_items where id = 'e1042000-0000-4000-8000-000000000002'$$,
  'the earliest eligible lot is consumed first'
);
select results_eq(
  $$select quantity from public.pantry_items where ingredient_id = 'eligibility-ramen' order by id$$,
  $$values (10::numeric), (1::numeric), (5::numeric), (9::numeric)$$,
  'excluded, later, expired and wrong-unit stock stays intact'
);
select is(add_recipe_missing_to_grocery('e1041000-0000-4000-8000-000000000003', current_date), 1,
  'ramen does not satisfy a different noodles ingredient');
select throws_ok(
  $$select complete_meal('e1041000-0000-4000-8000-000000000003','e1043000-0000-4000-8000-000000000003')$$,
  'P0001', 'insufficient_pantry', 'completion requires the same exact ingredient ID'
);
select is(add_recipe_missing_to_grocery('e1041000-0000-4000-8000-000000000004', current_date), 1,
  'excluded frozen meals contribute no stock even to an exact grocery requirement');
select throws_ok(
  $$select complete_meal('e1041000-0000-4000-8000-000000000004','e1043000-0000-4000-8000-000000000004')$$,
  'P0001', 'insufficient_pantry', 'excluded frozen meals cannot be deducted'
);
select is((select quantity from public.pantry_items where id = 'e1042000-0000-4000-8000-000000000006'), 3::numeric,
  'the frozen meal lot remains intact');

select * from finish();
rollback;
