begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(25);

insert into auth.users (id) values
  ('40000000-0000-4000-8000-000000000001'),
  ('40000000-0000-4000-8000-000000000002'),
  ('40000000-0000-4000-8000-000000000003');

select ok(not has_table_privilege('anon', 'public.friendships', 'SELECT'),
  'signed-out cooks cannot read friendships');
select ok(not has_function_privilege('anon', 'public.request_friend(text)', 'execute'),
  'no anonymous friend requests');
select ok(not has_table_privilege('authenticated', 'public.friendships', 'INSERT'),
  'clients cannot insert friendships directly');

set local role authenticated;
set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000001","is_anonymous":false}';
select is(length(ensure_friend_code()), 8, 'first cook receives a friend code');
insert into public.profiles (id, display_name)
values ('40000000-0000-4000-8000-000000000001', 'Miso')
on conflict (id) do update set display_name = excluded.display_name;
insert into public.meals (id, title, photo_path)
values (
  '50000000-0000-4000-8000-000000000001',
  'Skillet eggs',
  '40000000-0000-4000-8000-000000000001/dish.jpg'
);
insert into storage.objects (bucket_id, name, owner)
values (
  'meal-photos',
  '40000000-0000-4000-8000-000000000001/dish.jpg',
  '40000000-0000-4000-8000-000000000001'
);

set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is(length(ensure_friend_code()), 8, 'second cook receives a friend code');
insert into public.profiles (id, display_name)
values ('40000000-0000-4000-8000-000000000002', 'Nori')
on conflict (id) do update set display_name = excluded.display_name;

set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000003","is_anonymous":false}';
select is(length(ensure_friend_code()), 8, 'third cook receives a friend code');

-- Codes are known only after each cook is the current user, so look them up as postgres.
reset role;
create temporary table codes as
select id, friend_code from public.profiles
where id in (
  '40000000-0000-4000-8000-000000000001',
  '40000000-0000-4000-8000-000000000002',
  '40000000-0000-4000-8000-000000000003'
);
grant select on codes to authenticated;

set local role authenticated;
set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is_empty('select * from public.profiles where id = ''40000000-0000-4000-8000-000000000001''',
  'strangers cannot read another chef');
select is_empty('select * from public.meals', 'strangers cannot read a private meal');
select is_empty(
  $$select * from storage.objects where name = '40000000-0000-4000-8000-000000000001/dish.jpg'$$,
  'strangers cannot read a private meal photo'
);

select is(
  request_friend((select friend_code from codes where id = '40000000-0000-4000-8000-000000000001')),
  'pending',
  'a cook can request friendship by code'
);
select is(
  (select status::text from public.friendships),
  'pending',
  'the request stays pending until accepted'
);

select throws_ok(
  $$select accept_friend((select id from public.friendships))$$,
  '42501',
  'request_unavailable',
  'the requester cannot accept their own request'
);
set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000001","is_anonymous":false}';
select lives_ok(
  $$select accept_friend((select id from public.friendships))$$,
  'the addressee can accept'
);

set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000001","is_anonymous":false}';
select is_empty('select * from public.meals where posted_at is not null',
  'an unposted meal stays off the feed');
update public.meals
set posted_at = now(), photo_path = '40000000-0000-4000-8000-000000000001/dish.jpg'
where id = '50000000-0000-4000-8000-000000000001';

set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is(
  (select display_name from public.profiles where id = '40000000-0000-4000-8000-000000000001'),
  'Miso',
  'friends can read each other''s chef'
);
select is(
  (select title from public.meals where id = '50000000-0000-4000-8000-000000000001'),
  'Skillet eggs',
  'friends can read a posted meal'
);
select isnt_empty(
  $$select * from storage.objects where name = '40000000-0000-4000-8000-000000000001/dish.jpg'$$,
  'friends can read a posted meal photo'
);
select is_empty(
  $$update public.meals set title = 'Stolen' where id = '50000000-0000-4000-8000-000000000001' returning id$$,
  'friends cannot edit a posted meal'
);

set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000003","is_anonymous":false}';
select is_empty(
  'select * from public.meals where id = ''50000000-0000-4000-8000-000000000001''',
  'a third cook still cannot read a friends-only meal'
);
select is_empty(
  $$select * from storage.objects where name = '40000000-0000-4000-8000-000000000001/dish.jpg'$$,
  'a third cook still cannot read a friends-only photo'
);
select is_empty(
  'select * from public.profiles where id = ''40000000-0000-4000-8000-000000000001''',
  'a third cook still cannot read that chef'
);

set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000001","is_anonymous":false}';
update public.meals set posted_at = null
where id = '50000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is_empty(
  'select * from public.meals where id = ''50000000-0000-4000-8000-000000000001''',
  'unposting hides the meal from friends'
);
select is_empty(
  $$select * from storage.objects where name = '40000000-0000-4000-8000-000000000001/dish.jpg'$$,
  'unposting hides the photo from friends'
);

select is(
  request_friend((select friend_code from codes where id = '40000000-0000-4000-8000-000000000003')),
  'pending',
  'a second request can be sent'
);
set local request.jwt.claims = '{"sub":"40000000-0000-4000-8000-000000000003","is_anonymous":false}';
select is(
  request_friend((select friend_code from codes where id = '40000000-0000-4000-8000-000000000002')),
  'accepted',
  'a reverse request becomes a mutual friendship'
);

select * from finish();
rollback;
