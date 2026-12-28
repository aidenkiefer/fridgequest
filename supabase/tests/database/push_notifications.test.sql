begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

insert into auth.users (id) values
  ('30000000-0000-4000-8000-000000000001'),
  ('30000000-0000-4000-8000-000000000002');

select ok(
  not has_table_privilege('authenticated', 'public.expiration_nudges', 'SELECT'),
  'clients cannot read nudge receipts'
);
select ok(
  has_table_privilege('service_role', 'public.expiration_nudges', 'INSERT'),
  'the sending job can record a nudge'
);
select ok(
  has_table_privilege('service_role', 'public.profiles', 'SELECT'),
  'the sending job can read chef names'
);

set local role authenticated;
set local request.jwt.claims = '{"sub":"30000000-0000-4000-8000-000000000001","is_anonymous":false}';

insert into public.push_subscriptions (endpoint, p256dh, auth, time_zone)
values ('https://fcm.googleapis.com/fcm/send/one', 'p256dhKEY', 'authKEY12', 'America/Chicago');
select is(
  (select time_zone from public.push_subscriptions),
  'America/Chicago',
  'stores the cook time zone'
);
select throws_ok(
  $$insert into public.push_subscriptions (endpoint, p256dh, auth, time_zone)
    values ('https://fcm.googleapis.com/fcm/send/two', 'p256dhKEY', 'authKEY12', 'UTC+48 extra')$$,
  '23514',
  null,
  'rejects an invalid time zone'
);
select throws_ok(
  $$insert into public.expiration_nudges (pantry_item_id, nudged_on)
    values (gen_random_uuid(), current_date)$$,
  '42501',
  null,
  'clients cannot write nudge receipts'
);

set local request.jwt.claims = '{"sub":"30000000-0000-4000-8000-000000000002","is_anonymous":false}';
select is_empty('select * from public.push_subscriptions', 'subscription stays private');
select throws_ok(
  $$insert into public.push_subscriptions (user_id, endpoint, p256dh, auth)
    values ('30000000-0000-4000-8000-000000000001', 'https://fcm.googleapis.com/fcm/send/other', 'p256dhKEY', 'authKEY12')$$,
  '42501',
  null,
  'cannot store another cook subscription'
);

set local role service_role;
select isnt_empty('select * from public.push_subscriptions', 'service role can read subscriptions');

select * from finish();
rollback;
