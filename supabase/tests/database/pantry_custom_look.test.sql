begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(11);

insert into auth.users (id) values
  ('f1040000-0000-4000-8000-000000000001'),
  ('f1040000-0000-4000-8000-000000000002');
insert into public.ingredients (id, name, category, icon_key, default_unit)
values ('milk', 'Milk', 'dairy', 'milk', 'ml')
on conflict (id) do nothing;

set local role authenticated;
set local request.jwt.claims = '{"sub":"f1040000-0000-4000-8000-000000000001","is_anonymous":false}';

insert into public.pantry_items (custom_name, custom_look, quantity, unit) values
  ('Dragonfruit jam', 'jar:pink:flecks:red', 1, 'count'),
  ('Mint', null, 1, 'count');
select is(
  (select custom_look from public.pantry_items where custom_name = 'Dragonfruit jam'),
  'jar:pink:flecks:red', 'a custom item keeps its picture'
);
select is(
  (select custom_look from public.pantry_items where custom_name = 'Mint'),
  null, 'a picture is optional'
);
select throws_ok(
  $$update public.pantry_items set custom_look = '<svg>' where custom_name = 'Mint'$$,
  '23514', null, 'only look text is stored'
);
select throws_ok(
  $$insert into public.pantry_items (ingredient_id, custom_look, quantity, unit)
    values ('milk', 'jar:pink:flecks:red', 1, 'ml')$$,
  '23514', null, 'a catalog item keeps the catalog picture'
);
select lives_ok(
  $$update public.pantry_items set ingredient_id = 'milk', custom_name = null, custom_look = null
    where custom_name = 'Dragonfruit jam'$$,
  'a custom item can become a catalog item'
);

select throws_ok(
  $$update public.pantry_items
    set custom_look = repeat('a', 55) || ':a:a:a' where custom_name = 'Mint'$$,
  '23514', null, 'a picture is limited to 60 characters'
);
update public.pantry_items set custom_look = 'bag:green:plain:none'
where custom_name = 'Mint';
select is(
  (select custom_look from public.pantry_items where custom_name = 'Mint'),
  'bag:green:plain:none', 'the owner can edit the picture'
);
select is(
  (select custom_look from public.pantry_items where ingredient_id = 'milk'),
  null, 'converting a custom lot clears its picture'
);
select lives_ok(
  $$insert into public.pantry_items (ingredient_id, quantity, unit)
    values ('milk', 250, 'ml')$$,
  'catalog items still save without a custom picture'
);

set local request.jwt.claims = '{"sub":"f1040000-0000-4000-8000-000000000002","is_anonymous":false}';
select is(
  (select count(*) from public.pantry_items where custom_name = 'Mint'),
  0::bigint, 'another cook cannot read the custom item'
);
with changed as (
  update public.pantry_items set custom_look = null
  where custom_name = 'Mint' returning id
)
select is(
  (select count(*) from changed),
  0::bigint, 'another cook cannot clear the picture'
);

select * from finish();
rollback;
