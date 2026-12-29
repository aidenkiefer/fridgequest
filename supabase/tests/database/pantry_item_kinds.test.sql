begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(11);

insert into auth.users (id) values
  ('f1030000-0000-4000-8000-000000000001'),
  ('f1030000-0000-4000-8000-000000000002');
insert into public.ingredients (id, name, category, icon_key, default_unit)
values ('milk', 'Milk', 'dairy', 'milk', 'ml')
on conflict (id) do nothing;

set local role authenticated;
set local request.jwt.claims = '{"sub":"f1030000-0000-4000-8000-000000000001","is_anonymous":false}';

insert into public.pantry_items (id, custom_name, quantity, unit)
values ('f1031000-0000-4000-8000-000000000001', 'Custom pantry item', 1, 'count');
insert into public.pantry_items (id, ingredient_id, quantity, unit, expires_on)
values ('f1031000-0000-4000-8000-000000000002', 'milk', 150, 'ml', '2027-01-02');
insert into public.pantry_items (custom_name, pantry_kind, quantity, unit, expires_on) values
  ('Leftover stew', 'leftover', 2, 'count', '2027-01-01'),
  ('Frozen dinner', 'ready_meal', 1, 'count', null);
insert into public.pantry_items (custom_name, pantry_kind, recipe_usage, quantity, unit) values
  ('Instant ramen', 'ready_meal', 'addon_only', 1, 'count'),
  ('Remix stew', 'leftover', 'addon_only', 1, 'count'),
  ('Optional topping', 'regular', 'excluded', 1, 'count');
insert into public.pantry_items (id, ingredient_id, pantry_kind, quantity, unit)
values ('f1031000-0000-4000-8000-000000000003', 'milk', 'regular', 100, 'ml');

select results_eq(
  $$select pantry_kind::text, recipe_usage::text from public.pantry_items
    where id = 'f1031000-0000-4000-8000-000000000001'$$,
  $$values ('regular'::text, 'ingredient'::text)$$,
  'legacy custom insert defaults to a regular ingredient'
);
select results_eq(
  $$select pantry_kind::text, recipe_usage::text, expires_on from public.pantry_items
    where id = 'f1031000-0000-4000-8000-000000000002'$$,
  $$values ('staple'::text, 'ingredient'::text, '2027-01-02'::date)$$,
  'legacy inserts infer staples from catalog IDs and preserve perishable expiry'
);
select results_eq(
  $$select pantry_kind::text, recipe_usage::text, expires_on from public.pantry_items
    where custom_name in ('Leftover stew', 'Frozen dinner') order by pantry_kind$$,
  $$values ('leftover'::text, 'excluded'::text, '2027-01-01'::date),
           ('ready_meal', 'excluded', null)$$,
  'leftovers and ready meals default to excluded and keep supplied or cleared dates'
);
select results_eq(
  $$select custom_name from public.pantry_items where recipe_usage = 'addon_only' order by custom_name$$,
  $$values ('Instant ramen'::text), ('Remix stew')$$,
  'both quick kinds accept explicit add-on usage'
);
select is(
  (select recipe_usage::text from public.pantry_items where custom_name = 'Optional topping'),
  'excluded', 'storing an explicit usage is independent of pantry kind'
);
select is(
  (select pantry_kind::text from public.pantry_items where id = 'f1031000-0000-4000-8000-000000000003'),
  'regular', 'an explicit kind overrides a catalog default'
);

update public.pantry_items set quantity = 3 where custom_name = 'Instant ramen';
select is(
  (select recipe_usage::text from public.pantry_items where custom_name = 'Instant ramen'),
  'addon_only', 'unrelated updates preserve explicit usage'
);
select throws_ok(
  $$update public.pantry_items set recipe_usage = null where custom_name = 'Instant ramen'$$,
  '23502', null, 'usage cannot be cleared on update'
);
select throws_ok(
  $$update public.pantry_items set pantry_kind = 'unknown' where custom_name = 'Instant ramen'$$,
  '22P02', null, 'unknown kinds are rejected'
);

set local request.jwt.claims = '{"sub":"f1030000-0000-4000-8000-000000000002","is_anonymous":false}';
select is_empty(
  $$select pantry_kind, recipe_usage from public.pantry_items$$,
  'another account cannot read these lots by kind or usage'
);
select is_empty(
  $$update public.pantry_items set recipe_usage = 'ingredient'
    where id = 'f1031000-0000-4000-8000-000000000001' returning id$$,
  'another account cannot change usage'
);

select * from finish();
rollback;
