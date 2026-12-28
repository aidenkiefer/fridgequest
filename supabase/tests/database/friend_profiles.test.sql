begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(15);

insert into auth.users (id) values
  ('60000000-0000-4000-8000-000000000001'),
  ('60000000-0000-4000-8000-000000000002'),
  ('60000000-0000-4000-8000-000000000003');

insert into public.ingredients (id, name, category, icon_key, default_unit)
values ('friend-egg', 'Friend egg', 'protein', 'egg', 'count');

set local role authenticated;
set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
select is(length(ensure_friend_code()), 8, 'first cook receives a friend code');
insert into public.profiles (id, display_name)
values ('60000000-0000-4000-8000-000000000001', 'Miso')
on conflict (id) do update set display_name = excluded.display_name;
insert into public.recipes (id, user_id, title, source)
values (
  '70000000-0000-4000-8000-000000000001',
  '60000000-0000-4000-8000-000000000001',
  'Miso toast',
  'personal'
);
insert into public.recipe_steps (recipe_id, position, instruction)
values ('70000000-0000-4000-8000-000000000001', 1, 'Toast it');
insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit)
values ('70000000-0000-4000-8000-000000000001', 1, 'friend-egg', 1, 'count');
insert into public.meals (id, title)
values ('80000000-0000-4000-8000-000000000001', 'Private eggs');

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is(length(ensure_friend_code()), 8, 'second cook receives a friend code');
insert into public.profiles (id, display_name)
values ('60000000-0000-4000-8000-000000000002', 'Nori')
on conflict (id) do update set display_name = excluded.display_name;

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000003","is_anonymous":false}';
select is(length(ensure_friend_code()), 8, 'third cook receives a friend code');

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
  'strangers cannot read a personal recipe'
);
select is_empty(
  $$select * from public.recipe_steps where recipe_id = '70000000-0000-4000-8000-000000000001'$$,
  'strangers cannot read personal recipe steps'
);

select is(
  request_friend((select friend_code from codes where id = '60000000-0000-4000-8000-000000000001')),
  'pending',
  'a cook can request friendship by code'
);
set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
select lives_ok(
  $$select accept_friend((select id from public.friendships))$$,
  'the addressee can accept'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is(
  (select display_name from public.profiles where id = '60000000-0000-4000-8000-000000000001'),
  'Miso',
  'friends can read each other''s chef'
);
select is_empty(
  $$select * from public.recipes where id = '70000000-0000-4000-8000-000000000001'$$,
  'friends cannot read an unshared personal recipe'
);
select is_empty(
  $$select * from public.recipe_steps where recipe_id = '70000000-0000-4000-8000-000000000001'$$,
  'friends cannot read unshared personal recipe steps'
);
select is_empty(
  $$select * from public.recipe_ingredients where recipe_id = '70000000-0000-4000-8000-000000000001'$$,
  'friends cannot read unshared personal recipe ingredients'
);
select is_empty(
  $$update public.recipes set title = 'Stolen' where id = '70000000-0000-4000-8000-000000000001' returning id$$,
  'friends cannot edit a personal recipe'
);
select is_empty(
  'select * from public.meals where id = ''80000000-0000-4000-8000-000000000001''',
  'friends still cannot read an unposted meal'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000003","is_anonymous":false}';
select is_empty(
  $$select * from public.recipes where id = '70000000-0000-4000-8000-000000000001'$$,
  'a third cook still cannot read that personal recipe'
);
select is_empty(
  'select * from public.profiles where id = ''60000000-0000-4000-8000-000000000001''',
  'a third cook still cannot read that chef'
);

select * from finish();
rollback;
