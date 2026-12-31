begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(25);

insert into auth.users (id) values ('99999999-1111-4000-8000-000000000001'), ('99999999-1111-4000-8000-000000000002');
select ok(not has_function_privilege('anon', 'public.recycle_cosmetics(text[],uuid)', 'execute'), 'anon cannot recycle');

set local role authenticated;
set local request.jwt.claims = '{"sub":"99999999-1111-4000-8000-000000000001","is_anonymous":false}';
select throws_ok($$select 1 from private.cosmetic_recycles$$, '42501', null, 'receipts are private');
select quest_board('UTC');
reset role;
insert into owned_cosmetics (user_id, cosmetic_id, quantity) values
  ('99999999-1111-4000-8000-000000000001', 'mint', 5),
  ('99999999-1111-4000-8000-000000000001', 'cocoa', 1),
  ('99999999-1111-4000-8000-000000000001', 'copper-colander', 2),
  ('99999999-1111-4000-8000-000000000001', 'night-pantry', 1),
  ('99999999-1111-4000-8000-000000000001', 'dart-frog-hood', 3),
  ('99999999-1111-4000-8000-000000000001', 'tiger-hood', 2),
  ('99999999-1111-4000-8000-000000000001', 'shark-bite-hood', 5),
  ('99999999-1111-4000-8000-000000000002', 'berry', 3);
insert into profiles (id, display_name) values ('99999999-1111-4000-8000-000000000001', 'Recycler') on conflict (id) do nothing;
set local role authenticated;
select equip_cosmetics('cocoa', 'toque', 'cream');

-- What cannot go in.
select throws_ok($$select recycle_cosmetics(array['mint', 'mint'], gen_random_uuid())$$, '22023', 'invalid_recycle', 'two Commons are not enough');
select throws_ok($$select recycle_cosmetics(array['mint', 'mint', 'mint', 'mint'], gen_random_uuid())$$, '22023', 'invalid_recycle', 'four are too many');
select throws_ok($$select recycle_cosmetics(array['mint', 'mint', 'copper-colander'], gen_random_uuid())$$, '22023', 'invalid_recycle', 'rarities do not mix');
select throws_ok($$select recycle_cosmetics(array['dart-frog-hood', 'dart-frog-hood', 'dart-frog-hood'], gen_random_uuid())$$, '22023', 'invalid_recycle', 'three Rares are not enough');
select throws_ok($$select recycle_cosmetics(array_fill('shark-bite-hood'::text, array[5]), gen_random_uuid())$$, '22023', 'invalid_recycle', 'Legendaries stay as they are');
select throws_ok($$select recycle_cosmetics(array['white', 'mint', 'mint'], gen_random_uuid())$$, '22023', 'invalid_recycle', 'nor do starter clothes go in');
select throws_ok($$select recycle_cosmetics(null, gen_random_uuid())$$, '22023', 'invalid_recycle', 'nor nothing');
select throws_ok($$select recycle_cosmetics(array['mint', 'mint', 'mint'], null)$$, '22023', 'request_required', 'a request id is needed');
select throws_ok($$select recycle_cosmetics(array['cocoa', 'cocoa', 'mint'], gen_random_uuid())$$, '22023', 'recycle_unavailable', 'one copy cannot be used twice');
select throws_ok($$select recycle_cosmetics(array['berry', 'berry', 'berry'], gen_random_uuid())$$, '22023', 'recycle_unavailable', 'nor can someone else''s pieces');
select is((select sum(quantity) from owned_cosmetics where cosmetic_id in ('mint', 'cocoa')), 6::bigint, 'a refused recycle uses nothing');

-- Commons, with a retry.
create temp table prizes on commit drop as
  select recycle_cosmetics(array['mint', 'mint', 'mint'], '99999999-1111-4000-8000-000000000010') as prize;
select is((select prize ->> 'rarity' from prizes), 'uncommon', 'three Commons make an Uncommon');
select is((select quantity from owned_cosmetics where cosmetic_id = 'mint'), 2, 'each use takes one copy from the stack');
select is(recycle_cosmetics(array['mint', 'mint', 'mint'], '99999999-1111-4000-8000-000000000010'), (select prize from prizes), 'a retry returns the same prize');
select is((select quantity from owned_cosmetics where cosmetic_id = 'mint'), 2, 'and uses nothing more');
select throws_ok($$select recycle_cosmetics(array['mint', 'mint', 'cocoa'], '99999999-1111-4000-8000-000000000010')$$, '22023', 'request_id_reused', 'a request id belongs to one recycle');

-- A worn last copy.
select lives_ok($$select recycle_cosmetics(array['cocoa', 'mint', 'mint'], gen_random_uuid())$$, 'different pieces of one rarity go together');
select is((select count(*) from owned_cosmetics where cosmetic_id in ('mint', 'cocoa')), 0::bigint, 'last copies leave the inventory');
select is((select apron from profiles where id = auth.uid()), 'white', 'and a worn one comes off');

-- The other two rates.
select is(recycle_cosmetics(array['copper-colander', 'copper-colander', 'night-pantry'], gen_random_uuid()) ->> 'rarity', 'rare',
  'three Uncommons make a Rare, and a kitchen background counts');
select is((select count(*) from owned_cosmetics as owned join cosmetics as item on item.id = owned.cosmetic_id
  where item.rarity = 'rare' and owned.cosmetic_id = 'night-pantry'), 0::bigint, 'the background is gone');
select is(recycle_cosmetics(array['dart-frog-hood', 'dart-frog-hood', 'dart-frog-hood', 'tiger-hood', 'tiger-hood'], gen_random_uuid()) ->> 'rarity', 'legendary',
  'five Rares make a Legendary');
reset role;
select is((select count(*) from private.cosmetic_recycles as done join cosmetics as item on item.id = done.cosmetic_id where item.slot = 'background'),
  0::bigint, 'a background is never the prize');

select * from finish();
rollback;
