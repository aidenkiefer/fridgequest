-- Run with supabase test db <absolute path to this file> against an isolated local
-- database at 20261229020000. This test applies and rolls back the real migration.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(4);

insert into auth.users (id) values
  ('e1030000-0000-4000-8000-000000000001'),
  ('e1030000-0000-4000-8000-000000000002');

insert into public.ingredients (id, name, category, icon_key, default_unit) values
  ('salt', 'Salt', 'pantry', 'salt', 'g'),
  ('oil', 'Oil', 'pantry', 'oil', 'ml'),
  ('eggs', 'Eggs', 'protein', 'eggs', 'count'),
  ('rice', 'Rice', 'pantry', 'rice', 'g'),
  ('milk', 'Milk', 'dairy', 'milk', 'ml'),
  ('bread', 'Bread', 'pantry', 'bread', 'count'),
  ('upgrade-test-butter', 'Butter', 'dairy', 'butter', 'g')
on conflict (id) do nothing;

insert into public.pantry_items
  (id, user_id, ingredient_id, quantity, unit, expires_on, use_count)
select gen_random_uuid(),
       'e1030000-0000-4000-8000-000000000001',
       id, 2, default_unit,
       case when id = 'milk' then date '2026-12-30' end,
       3
from public.ingredients
where id in ('salt', 'oil', 'eggs', 'rice', 'milk', 'bread', 'upgrade-test-butter');

insert into public.pantry_items
  (id, user_id, ingredient_id, custom_name, custom_category, quantity, unit, expires_on, use_count)
values
  ('e1031000-0000-4000-8000-000000000001', 'e1030000-0000-4000-8000-000000000001',
   null, 'Milk', 'dairy', 125.5, 'ml', '2026-12-31', 0),
  ('e1031000-0000-4000-8000-000000000002', 'e1030000-0000-4000-8000-000000000002',
   'milk', null, null, 235.5, 'ml', '2027-01-02', 4);

create temporary table original_pantry as
select id, to_jsonb(lot) as original
from public.pantry_items lot
where user_id in ('e1030000-0000-4000-8000-000000000001', 'e1030000-0000-4000-8000-000000000002');

\ir ../migrations/20261229030000_pantry_item_kinds.sql

select results_eq(
  $$select ingredient_id from public.pantry_items where id in (select id from original_pantry)
    and pantry_kind = 'staple' order by ingredient_id$$,
  $$values ('bread'::text), ('eggs'), ('milk'), ('milk'), ('oil'), ('rice'), ('salt')$$,
  'all six exact starter IDs become staples, across both accounts'
);
select results_eq(
  $$select coalesce(ingredient_id, custom_name) from public.pantry_items
    where id in (select id from original_pantry) and pantry_kind = 'regular'
    order by coalesce(ingredient_id, custom_name) collate "C"$$,
  $$values ('Milk'::text), ('upgrade-test-butter')$$,
  'custom names and catalog IDs outside the list become regular lots'
);
select is_empty(
  $$select id from public.pantry_items where id in (select id from original_pantry)
    and recipe_usage is distinct from 'ingredient'::public.recipe_usage$$,
  'all old lots remain eligible ingredients'
);
select is_empty(
  $$select before.id from original_pantry before left join public.pantry_items after using (id)
    where before.original is distinct from (to_jsonb(after) - 'pantry_kind' - 'recipe_usage')$$,
  'the migration preserves every existing lot field, including quantities, expiry dates, and owners'
);

select * from finish();
rollback;
