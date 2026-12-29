begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(29);

insert into auth.users (id) values
  ('60000000-0000-4000-8000-000000000001'),
  ('60000000-0000-4000-8000-000000000002'),
  ('60000000-0000-4000-8000-000000000003');
insert into public.ingredients (id, name, category, icon_key, default_unit)
values
  ('clone-eggs', 'Clone eggs', 'protein', 'clone-eggs', 'count'),
  ('clone-tomato', 'Clone tomato', 'produce', 'clone-tomato', 'count');

insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution)
values
  ('70000000-0000-4000-8000-000000000002', null, 'Starter eggs', 'original', 'issue-52-original', null, 'FridgeQuest test kitchen'),
  ('70000000-0000-4000-8000-000000000003', null, 'Imported eggs', 'themealdb', 'issue-52-imported',
    'https://www.themealdb.com/meal/example', 'TheMealDB');
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit)
select id, 1, 'clone-eggs', 2, 'count' from public.recipes
where id in ('70000000-0000-4000-8000-000000000002', '70000000-0000-4000-8000-000000000003');
insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
select id, 1, 'Cook the eggs.', 60 from public.recipes
where id in ('70000000-0000-4000-8000-000000000002', '70000000-0000-4000-8000-000000000003');

select ok(not has_function_privilege('anon', 'public.clone_recipe(uuid)', 'execute'),
  'signed-out cooks cannot clone');

set local role authenticated;
set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
select is(length(ensure_friend_code()), 8, 'recipe owner gets a friend code');
insert into public.profiles (id, display_name)
values ('60000000-0000-4000-8000-000000000001', 'Miso')
on conflict (id) do update set display_name = excluded.display_name;
insert into public.recipes (id, title)
values ('70000000-0000-4000-8000-000000000001', 'Tomato eggs');
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit)
values
  ('70000000-0000-4000-8000-000000000001', 1, 'clone-eggs', 2, 'count'),
  ('70000000-0000-4000-8000-000000000001', 2, 'clone-tomato', 1, 'count');
insert into public.recipe_steps (recipe_id, position, instruction)
values ('70000000-0000-4000-8000-000000000001', 1, 'Cook the eggs with tomato.');

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is(length(ensure_friend_code()), 8, 'friend gets a friend code');
insert into public.profiles (id, display_name)
values ('60000000-0000-4000-8000-000000000002', 'Nori')
on conflict (id) do update set display_name = excluded.display_name;

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000003","is_anonymous":false}';
select is(length(ensure_friend_code()), 8, 'stranger gets a friend code');

reset role;
create temporary table codes as
select id, friend_code from public.profiles
where id in (
  '60000000-0000-4000-8000-000000000001',
  '60000000-0000-4000-8000-000000000002'
);
grant select on codes to authenticated;

set local role authenticated;
set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is_empty(
  $$select * from public.recipes where id = '70000000-0000-4000-8000-000000000001'$$,
  'a stranger cannot read a private personal recipe'
);
select throws_ok(
  $$select clone_recipe('70000000-0000-4000-8000-000000000001')$$,
  '42501',
  'recipe_unavailable',
  'a stranger cannot clone a private recipe'
);

select is(
  request_friend((select friend_code from codes where id = '60000000-0000-4000-8000-000000000001')),
  'pending',
  'the second cook can request friendship'
);
set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
select lives_ok(
  $$select accept_friend((select id from public.friendships))$$,
  'the owner can accept'
);
select throws_ok(
  $$select clone_recipe('70000000-0000-4000-8000-000000000001')$$,
  '42501',
  'recipe_unavailable',
  'a cook cannot clone their own recipe'
);

update public.recipes
set shared_at = now()
where id = '70000000-0000-4000-8000-000000000001';

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is(
  (select title from public.recipes where id = '70000000-0000-4000-8000-000000000001'),
  'Tomato eggs',
  'a friend can read a shared recipe'
);
select is(
  (select count(*) from public.recipe_ingredients where recipe_id = '70000000-0000-4000-8000-000000000001'),
  2::bigint,
  'a friend can read shared recipe ingredients'
);

select lives_ok(
  $$select clone_recipe('70000000-0000-4000-8000-000000000001')$$,
  'a friend can clone a shared recipe'
);
select is(
  (select title from public.recipes where cloned_from = '70000000-0000-4000-8000-000000000001'),
  'Tomato eggs',
  'the clone lands in the friend''s library'
);
select is(
  clone_recipe('70000000-0000-4000-8000-000000000001'),
  (select id from public.recipes where cloned_from = '70000000-0000-4000-8000-000000000001'),
  'cloning again returns the existing copy'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
update public.recipes
set shared_at = null
where id = '70000000-0000-4000-8000-000000000001';

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is_empty(
  $$select id from public.recipes where id = '70000000-0000-4000-8000-000000000001'$$,
  'a friend cannot read the recipe after the owner unshares it'
);
update public.recipes set title = 'My version'
where cloned_from = '70000000-0000-4000-8000-000000000001';
select is(
  (select title from public.recipes where cloned_from = '70000000-0000-4000-8000-000000000001'),
  'My version',
  'the friend can edit their copy after the source is unshared'
);
select throws_ok(
  $$update public.recipes set cloned_from = null where title = 'My version'$$,
  '42501',
  'cloned_from_locked',
  'the friend cannot overwrite clone provenance directly'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
insert into public.meals (id, recipe_id, title, posted_at)
values (
  '80000000-0000-4000-8000-000000000001',
  '70000000-0000-4000-8000-000000000001',
  'Tomato eggs',
  now()
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000003","is_anonymous":false}';
select is_empty(
  $$select * from public.recipes where id = '70000000-0000-4000-8000-000000000001'$$,
  'a stranger still cannot read a posted friend recipe'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is(
  (select title from public.recipes where id = '70000000-0000-4000-8000-000000000001'),
  'Tomato eggs',
  'a friend can read a recipe from a posted meal'
);
select lives_ok(
  $$select clone_recipe('70000000-0000-4000-8000-000000000001')$$,
  'a friend can clone a recipe from a posted meal'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
select lives_ok(
  $$delete from public.recipes where id = '70000000-0000-4000-8000-000000000001'$$,
  'the owner can delete a recipe that a friend cloned'
);
set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000002","is_anonymous":false}';
select isnt_empty(
  $$select id from public.recipes where title = 'My version' and cloned_from is null$$,
  'deleting the source keeps the friend''s copy'
);

select lives_ok(
  $$select clone_recipe('70000000-0000-4000-8000-000000000002')$$,
  'a cook can save an original starter without a friend post'
);
select lives_ok(
  $$select clone_recipe('70000000-0000-4000-8000-000000000003')$$,
  'a cook can save an imported starter without a friend post'
);
select is(
  clone_recipe('70000000-0000-4000-8000-000000000003'),
  (select id from public.recipes where cloned_from = '70000000-0000-4000-8000-000000000003'),
  'saving the same starter again opens the existing personal copy'
);
select results_eq(
  $$select source::text, attribution, source_url, shared_at from public.recipes
    where cloned_from = '70000000-0000-4000-8000-000000000003'$$,
  $$values ('personal'::text, 'TheMealDB'::text, 'https://www.themealdb.com/meal/example'::text,
    null::timestamptz)$$,
  'the copy is private and preserves attribution and source URL'
);
select is(
  (select timer_seconds from public.recipe_steps join public.recipes
    on recipes.id = recipe_steps.recipe_id
    where recipes.cloned_from = '70000000-0000-4000-8000-000000000003'),
  60,
  'the copy retains the starter step timer'
);
update public.recipes set title = 'My starter eggs'
where cloned_from = '70000000-0000-4000-8000-000000000003';
select is(
  (select title from public.recipes where cloned_from = '70000000-0000-4000-8000-000000000003'),
  'My starter eggs',
  'a cook can edit the saved starter'
);
select is(
  (select title from public.recipes where id = '70000000-0000-4000-8000-000000000003'),
  'Imported eggs',
  'edits leave the starter unchanged'
);

select * from finish();
rollback;
