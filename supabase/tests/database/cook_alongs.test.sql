begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(19);

insert into auth.users (id) values
  ('60000000-0000-4000-8000-000000000001'),
  ('60000000-0000-4000-8000-000000000002'),
  ('60000000-0000-4000-8000-000000000003');

select ok(not has_table_privilege('anon', 'public.cook_alongs', 'SELECT'),
  'signed-out cooks cannot read cook-along tags');
select ok(not has_function_privilege('anon', 'public.tag_cook_along(uuid, uuid)', 'execute'),
  'no anonymous cook-along tags');
select ok(not has_table_privilege('authenticated', 'public.cook_alongs', 'INSERT'),
  'clients cannot insert cook-along tags directly');

set local role authenticated;
set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
select is(length(ensure_friend_code()), 8, 'owner receives a friend code');
insert into public.profiles (id, display_name)
values ('60000000-0000-4000-8000-000000000001', 'Miso')
on conflict (id) do update set display_name = excluded.display_name;
insert into public.meals (id, title, photo_path)
values (
  '70000000-0000-4000-8000-000000000001',
  'Skillet eggs',
  '60000000-0000-4000-8000-000000000001/dish.jpg'
);
insert into storage.objects (bucket_id, name, owner)
values (
  'meal-photos',
  '60000000-0000-4000-8000-000000000001/dish.jpg',
  '60000000-0000-4000-8000-000000000001'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is(length(ensure_friend_code()), 8, 'friend receives a friend code');
insert into public.profiles (id, display_name)
values ('60000000-0000-4000-8000-000000000002', 'Nori')
on conflict (id) do update set display_name = excluded.display_name;

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000003","is_anonymous":false}';
select is(length(ensure_friend_code()), 8, 'stranger receives a friend code');

reset role;
create temporary table codes as
select id, friend_code from public.profiles
where id in (
  '60000000-0000-4000-8000-000000000001',
  '60000000-0000-4000-8000-000000000002',
  '60000000-0000-4000-8000-000000000003'
);
grant select on codes to authenticated;

set local role authenticated;
set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
select throws_ok(
  $$select tag_cook_along(
    '70000000-0000-4000-8000-000000000001',
    '60000000-0000-4000-8000-000000000002'
  )$$,
  '42501',
  'friend_required',
  'a stranger cannot be tagged'
);

select is(
  request_friend((select friend_code from codes where id = '60000000-0000-4000-8000-000000000002')),
  'pending',
  'the owner can request the friend'
);
set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000002","is_anonymous":false}';
select lives_ok(
  $$select accept_friend((select id from public.friendships))$$,
  'the friend can accept'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
select lives_ok(
  $$select tag_cook_along(
    '70000000-0000-4000-8000-000000000001',
    '60000000-0000-4000-8000-000000000002'
  )$$,
  'the owner can tag a mutual friend'
);
select lives_ok(
  $$select tag_cook_along(
    '70000000-0000-4000-8000-000000000001',
    '60000000-0000-4000-8000-000000000002'
  )$$,
  'tagging the same friend again is ignored'
);
select is(
  (select count(*)::integer from public.cook_alongs),
  1,
  'the meal keeps one tag for that friend'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is(
  (select title from public.meals where id = '70000000-0000-4000-8000-000000000001'),
  'Skillet eggs',
  'the tagged friend can read the unposted meal'
);
select isnt_empty(
  $$select * from storage.objects where name = '60000000-0000-4000-8000-000000000001/dish.jpg'$$,
  'the tagged friend can read the meal photo'
);
select is(
  (select cook_id from public.cook_alongs),
  '60000000-0000-4000-8000-000000000002'::uuid,
  'the tagged friend can read the tag'
);
select throws_ok(
  $$select tag_cook_along(
    '70000000-0000-4000-8000-000000000001',
    '60000000-0000-4000-8000-000000000003'
  )$$,
  '42501',
  'meal_unavailable',
  'a tagged friend cannot tag someone else'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000003","is_anonymous":false}';
select is_empty(
  'select * from public.meals where id = ''70000000-0000-4000-8000-000000000001''',
  'a stranger still cannot read the unposted meal'
);
select is_empty(
  $$select * from storage.objects where name = '60000000-0000-4000-8000-000000000001/dish.jpg'$$,
  'a stranger still cannot read the meal photo'
);
select is_empty(
  'select * from public.cook_alongs',
  'a stranger cannot read cook-along tags'
);

select * from finish();
rollback;
