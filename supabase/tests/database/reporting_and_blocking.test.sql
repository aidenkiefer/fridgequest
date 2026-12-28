begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(54);

insert into auth.users (id) values ('95000000-0000-4000-8000-000000000001'), ('95000000-0000-4000-8000-000000000002'), ('95000000-0000-4000-8000-000000000003'), ('95000000-0000-4000-8000-000000000004');
insert into public.profiles (id, display_name, friend_code) values
  ('95000000-0000-4000-8000-000000000001', 'Miso', 'AAAAAAAA'),
  ('95000000-0000-4000-8000-000000000002', 'Nori', 'BBBBBBBB'),
  ('95000000-0000-4000-8000-000000000003', 'Soba', 'CCCCCCCC'),
  ('95000000-0000-4000-8000-000000000004', 'Tea', 'DDDDDDDD');

insert into public.friendships (requester_id, addressee_id, status) values
  ('95000000-0000-4000-8000-000000000001', '95000000-0000-4000-8000-000000000002', 'accepted'),
  ('95000000-0000-4000-8000-000000000001', '95000000-0000-4000-8000-000000000003', 'accepted'),
  ('95000000-0000-4000-8000-000000000002', '95000000-0000-4000-8000-000000000003', 'accepted'),
  ('95000000-0000-4000-8000-000000000004', '95000000-0000-4000-8000-000000000003', 'accepted');

insert into public.meals (id, user_id, title, photo_path, posted_at) values
  ('95100000-0000-4000-8000-000000000001', '95000000-0000-4000-8000-000000000001', 'Private tofu', '95000000-0000-4000-8000-000000000001/private.jpg', null),
  ('95100000-0000-4000-8000-000000000002', '95000000-0000-4000-8000-000000000001', 'Posted tofu', '95000000-0000-4000-8000-000000000001/posted.jpg', now()),
  ('95100000-0000-4000-8000-000000000003', '95000000-0000-4000-8000-000000000002', 'Private eggs', '95000000-0000-4000-8000-000000000002/private.jpg', null),
  ('95100000-0000-4000-8000-000000000004', '95000000-0000-4000-8000-000000000002', 'Posted eggs', '95000000-0000-4000-8000-000000000002/posted.jpg', now()),
  ('95100000-0000-4000-8000-000000000005', '95000000-0000-4000-8000-000000000003', 'Posted noodles', null, now());

insert into storage.objects (bucket_id, name, owner)
select 'meal-photos', photo_path, user_id from public.meals where photo_path is not null;

insert into public.recipes (id, user_id, title, shared_at)
values ('95300000-0000-4000-8000-000000000001', '95000000-0000-4000-8000-000000000001', 'Shared tofu recipe', now());

select ok(not has_table_privilege('authenticated', 'public.content_reports', 'SELECT'), 'reports stay private');
select ok(not has_table_privilege('authenticated', 'public.content_reports', 'INSERT'), 'only the report RPC can submit');
select ok(not has_table_privilege('authenticated', 'public.cook_blocks', 'SELECT'), 'blocks are not publicly enumerable');
select ok(not has_function_privilege('anon', 'public.report_content(text, uuid, text)', 'EXECUTE'), 'signed-out cooks cannot report');
select ok(not has_function_privilege('anon', 'public.block_cook(uuid)', 'EXECUTE'), 'signed-out cooks cannot block');

set local role authenticated;
set local request.jwt.claims = '{"sub":"95000000-0000-4000-8000-000000000001","is_anonymous":false}';
select tag_cook_along('95100000-0000-4000-8000-000000000001', '95000000-0000-4000-8000-000000000002');
insert into public.meal_comments (id, meal_id, body) values ('95200000-0000-4000-8000-000000000001', '95100000-0000-4000-8000-000000000005', 'First comment');
select throws_ok($$select report_content('photo', '95100000-0000-4000-8000-000000000002', 'privacy')$$,
  '42501', 'content_unavailable', 'cooks cannot report their own photos');
select throws_ok($$select block_cook('95000000-0000-4000-8000-000000000004')$$,
  '42501', 'cook_unavailable', 'a hidden profile cannot be looked up by blocking it');

set local request.jwt.claims = '{"sub":"95000000-0000-4000-8000-000000000002","is_anonymous":false}';
select tag_cook_along('95100000-0000-4000-8000-000000000003', '95000000-0000-4000-8000-000000000001');
insert into public.meal_comments (id, meal_id, body) values ('95200000-0000-4000-8000-000000000002', '95100000-0000-4000-8000-000000000005', 'Second comment');
insert into public.meal_likes (meal_id) values ('95100000-0000-4000-8000-000000000005');
insert into public.meal_stickers (meal_id, sticker) values ('95100000-0000-4000-8000-000000000005', 'egg');
select isnt_empty($$select 1 from public.meals where id = '95100000-0000-4000-8000-000000000001'$$, 'explicit tag shares an unposted meal');
select isnt_empty($$select 1 from storage.objects where name = '95000000-0000-4000-8000-000000000001/private.jpg'$$, 'explicit tag shares an unposted photo');
select lives_ok($$select report_content('photo', '95100000-0000-4000-8000-000000000001', 'privacy')$$, 'tagged cooks can report visible unposted photos');
select lives_ok($$select report_content('photo', '95100000-0000-4000-8000-000000000001', 'other')$$, 'retrying a report succeeds without a duplicate');
select lives_ok($$select report_content('profile', '95000000-0000-4000-8000-000000000001', 'spam')$$, 'friends can report a visible profile');
select lives_ok($$select report_content('comment', '95200000-0000-4000-8000-000000000001', 'harassment')$$, 'cooks can report a visible comment');
select throws_ok($$select report_content('comment', '95200000-0000-4000-8000-000000000001', 'invalid')$$,
  '22023', 'invalid_report_reason', 'report reasons are validated');

set local request.jwt.claims = '{"sub":"95000000-0000-4000-8000-000000000003","is_anonymous":false}';
select is_empty($$select 1 from storage.objects where name = '95000000-0000-4000-8000-000000000001/private.jpg'$$, 'an untagged friend cannot see the unposted photo');
select isnt_empty($$select 1 from storage.objects where name = '95000000-0000-4000-8000-000000000001/posted.jpg'$$, 'an ordinary friend can see a posted photo');
select throws_ok($$select report_content('photo', '95100000-0000-4000-8000-000000000001', 'privacy')$$,
  '42501', 'content_unavailable', 'an untagged friend cannot report an invisible photo');

set local request.jwt.claims = '{"sub":"95000000-0000-4000-8000-000000000004","is_anonymous":false}';
select throws_ok($$select report_content('profile', '95000000-0000-4000-8000-000000000001', 'spam')$$,
  '42501', 'content_unavailable', 'nonfriends cannot report a hidden profile');

reset role;
select is((select count(*) from public.content_reports where reporter_id = '95000000-0000-4000-8000-000000000002'), 3::bigint, 'the three reports are stored once');
select is((select reason from public.content_reports where target_id = '95100000-0000-4000-8000-000000000001'), 'privacy', 'retains the first report reason');

set local role authenticated;
set local request.jwt.claims = '{"sub":"95000000-0000-4000-8000-000000000001","is_anonymous":false}';
select lives_ok($$select block_cook('95000000-0000-4000-8000-000000000002')$$, 'an accepted friend can be blocked');
select lives_ok($$select block_cook('95000000-0000-4000-8000-000000000002')$$, 'repeating a block is idempotent');
select is((select display_name from list_blocked_cooks() where id = '95000000-0000-4000-8000-000000000002'), 'Nori', 'only the blocker can list the cook they blocked');
select is_empty($$select 1 from public.meals where id in ('95100000-0000-4000-8000-000000000003', '95100000-0000-4000-8000-000000000004')$$, 'block hides both unposted and posted meals');
select is_empty($$select 1 from storage.objects where name in ('95000000-0000-4000-8000-000000000002/private.jpg', '95000000-0000-4000-8000-000000000002/posted.jpg')$$, 'block denies new access to both photos');
select isnt_empty($$select 1 from storage.objects where name = '95000000-0000-4000-8000-000000000001/private.jpg'$$, 'blocking preserves access to the owner’s photo');
select is_empty($$select 1 from public.meal_comments where id = '95200000-0000-4000-8000-000000000002'$$, 'blocked comments disappear on a third cook’s post');
select is_empty($$select 1 from public.meal_likes where user_id = '95000000-0000-4000-8000-000000000002' and meal_id = '95100000-0000-4000-8000-000000000005'$$, 'blocked likes disappear on a third cook’s post');
select is_empty($$select 1 from public.meal_stickers where user_id = '95000000-0000-4000-8000-000000000002' and meal_id = '95100000-0000-4000-8000-000000000005'$$, 'blocked stickers disappear on a third cook’s post');
select is_empty($$select * from lookup_cook('BBBBBBBB')$$, 'the blocker cannot look up the blocked cook');
select throws_ok($$select tag_cook_along('95100000-0000-4000-8000-000000000001', '95000000-0000-4000-8000-000000000002')$$,
  '42501', 'friend_required', 'a blocked cook cannot be retagged');

set local request.jwt.claims = '{"sub":"95000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is_empty($$select * from list_blocked_cooks()$$, 'a blocked cook cannot see who blocked them');
select is_empty($$select * from lookup_cook('AAAAAAAA')$$, 'the blocked cook cannot look up the blocker');
select throws_ok($$select request_friend('AAAAAAAA')$$,
  'P0002', 'cook_not_found', 'the blocked cook cannot send a friend request');
select is_empty($$select 1 from public.cook_alongs where meal_id = '95100000-0000-4000-8000-000000000001'$$, 'a block removes the existing cook-along tag');
select is_empty($$select 1 from public.meals where id in ('95100000-0000-4000-8000-000000000001', '95100000-0000-4000-8000-000000000002')$$, 'meal access is restricted in both directions');
select is_empty($$select 1 from storage.objects where name in ('95000000-0000-4000-8000-000000000001/private.jpg', '95000000-0000-4000-8000-000000000001/posted.jpg')$$, 'photo access is restricted in both directions');
select is_empty($$select 1 from public.recipes where id = '95300000-0000-4000-8000-000000000001'$$, 'blocked cooks lose access to shared recipes');
select is_empty($$select 1 from public.meal_comments where id = '95200000-0000-4000-8000-000000000001'$$, 'the blocker’s comments are also hidden from the blocked cook');
select throws_ok($$select report_content('comment', '95200000-0000-4000-8000-000000000001', 'spam')$$,
  '42501', 'content_unavailable', 'blocked content cannot be reported by guessing its ID');
select unblock_cook('95000000-0000-4000-8000-000000000001');
select is_empty($$select * from lookup_cook('AAAAAAAA')$$, 'a cook cannot remove the other account’s block');

set local request.jwt.claims = '{"sub":"95000000-0000-4000-8000-000000000003","is_anonymous":false}';
select isnt_empty($$select 1 from public.meal_comments where id = '95200000-0000-4000-8000-000000000002'$$, 'the unrelated meal owner still sees the comment');
select isnt_empty($$select 1 from storage.objects where name = '95000000-0000-4000-8000-000000000001/posted.jpg'$$, 'unrelated friends keep posted photo access');

set local request.jwt.claims = '{"sub":"95000000-0000-4000-8000-000000000001","is_anonymous":false}';
select unblock_cook('95000000-0000-4000-8000-000000000002');
select is_empty($$select * from list_blocked_cooks()$$, 'block removed from the blocker’s list');
select is_empty($$select 1 from public.meals where id = '95100000-0000-4000-8000-000000000004'$$, 'unblocking does not restore friendship');
select is(request_friend('BBBBBBBB'), 'pending', 'unblocking allows a fresh request');

set local request.jwt.claims = '{"sub":"95000000-0000-4000-8000-000000000002","is_anonymous":false}';
select lives_ok($$select block_cook('95000000-0000-4000-8000-000000000001')$$, 'a recipient can block a pending request');
select is_empty($$select 1 from public.friendships where requester_id = '95000000-0000-4000-8000-000000000001' or addressee_id = '95000000-0000-4000-8000-000000000001'$$, 'blocking removes the pending request');
select unblock_cook('95000000-0000-4000-8000-000000000001');
select is(request_friend('AAAAAAAA'), 'pending', 'a new request is required');

set local request.jwt.claims = '{"sub":"95000000-0000-4000-8000-000000000001","is_anonymous":false}';
select accept_friend((select id from public.friendships where requester_id = '95000000-0000-4000-8000-000000000002'));
select isnt_empty($$select 1 from storage.objects where name = '95000000-0000-4000-8000-000000000002/posted.jpg'$$, 'a new friendship restores normal posted access');
select is_empty($$select 1 from storage.objects where name = '95000000-0000-4000-8000-000000000002/private.jpg'$$, 'a new friendship does not restore an old cook-along tag');

set local request.jwt.claims = '{"sub":"95000000-0000-4000-8000-000000000004","is_anonymous":false}';
insert into public.meal_comments (id, meal_id, body) values ('95200000-0000-4000-8000-000000000003', '95100000-0000-4000-8000-000000000005', 'Third comment');
set local request.jwt.claims = '{"sub":"95000000-0000-4000-8000-000000000001","is_anonymous":false}';
select lives_ok($$select block_cook('95000000-0000-4000-8000-000000000004')$$, 'a visible commenter can be blocked without being a friend');
select is((select display_name from list_blocked_cooks() where id = '95000000-0000-4000-8000-000000000004'), 'Tea', 'the list keeps the visible author name');
select is_empty($$select 1 from public.meal_comments where id = '95200000-0000-4000-8000-000000000003'$$, 'blocked nonfriend comment disappears');

select * from finish();
rollback;
