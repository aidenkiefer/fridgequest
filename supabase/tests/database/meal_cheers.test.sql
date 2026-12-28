begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(25);

insert into auth.users (id) values
  ('60000000-0000-4000-8000-000000000001'),
  ('60000000-0000-4000-8000-000000000002'),
  ('60000000-0000-4000-8000-000000000003');

select ok(not has_table_privilege('anon', 'public.meal_likes', 'SELECT'),
  'signed-out cooks cannot read likes');
select ok(not has_table_privilege('anon', 'public.meal_comments', 'SELECT'),
  'signed-out cooks cannot read comments');
select ok(not has_table_privilege('anon', 'public.meal_stickers', 'SELECT'),
  'signed-out cooks cannot read stickers');
select ok(not has_table_privilege('authenticated', 'public.meal_comments', 'UPDATE'),
  'comments stay append-only');

set local role authenticated;
set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
select is(length(ensure_friend_code()), 8, 'first cook receives a friend code');
insert into public.profiles (id, display_name)
values ('60000000-0000-4000-8000-000000000001', 'Miso')
on conflict (id) do update set display_name = excluded.display_name;
insert into public.meals (id, title)
values ('70000000-0000-4000-8000-000000000001', 'Skillet eggs');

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
select throws_ok(
  $$insert into public.meal_likes (meal_id) values ('70000000-0000-4000-8000-000000000001')$$,
  '42501',
  null,
  'friends cannot like an unposted meal'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
update public.meals
set posted_at = now()
where id = '70000000-0000-4000-8000-000000000001';

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000002","is_anonymous":false}';
select lives_ok(
  $$insert into public.meal_likes (meal_id) values ('70000000-0000-4000-8000-000000000001')$$,
  'a friend can like a posted meal'
);
select lives_ok(
  $$insert into public.meal_comments (meal_id, body)
    values ('70000000-0000-4000-8000-000000000001', 'Looks cozy')$$,
  'a friend can comment on a posted meal'
);
select is(
  (select author_name from public.meal_comments),
  'Nori',
  'comment author names come from the cook profile'
);
select lives_ok(
  $$insert into public.meal_stickers (meal_id, sticker)
    values ('70000000-0000-4000-8000-000000000001', 'chili')$$,
  'a friend can react with a food sticker'
);
select throws_ok(
  $$insert into public.meal_likes (meal_id, user_id)
    values (
      '70000000-0000-4000-8000-000000000001',
      '60000000-0000-4000-8000-000000000001'
    )$$,
  '42501',
  null,
  'a cook cannot like as someone else'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
select is(
  (select count(*)::integer from public.meal_likes),
  1,
  'the cook can see a friend like on a posted meal'
);
select is(
  (select body from public.meal_comments),
  'Looks cozy',
  'the cook can read a friend comment'
);
select is(
  (select sticker::text from public.meal_stickers),
  'chili',
  'the cook can see a friend sticker'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000003","is_anonymous":false}';
select is_empty('select * from public.meal_likes',
  'a stranger cannot read likes');
select is_empty('select * from public.meal_comments',
  'a stranger cannot read comments');
select is_empty('select * from public.meal_stickers',
  'a stranger cannot read stickers');
select throws_ok(
  $$insert into public.meal_likes (meal_id) values ('70000000-0000-4000-8000-000000000001')$$,
  '42501',
  null,
  'a stranger cannot like a friends-only meal'
);

set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000001","is_anonymous":false}';
update public.meals
set posted_at = null
where id = '70000000-0000-4000-8000-000000000001';
set local request.jwt.claims = '{"sub":"60000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is_empty('select * from public.meal_likes',
  'unposting hides likes from friends');
select is_empty('select * from public.meal_comments',
  'unposting hides comments from friends');
select is_empty('select * from public.meal_stickers',
  'unposting hides stickers from friends');

select * from finish();
rollback;
