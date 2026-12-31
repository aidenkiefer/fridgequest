begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(17);

insert into auth.users (id) values ('99999999-2222-4000-8000-000000000001');
insert into cosmetics (id, slot, name, price, starter, distribution, rarity, shape, shiny_of) values
  ('shark-bite-hood-shiny-test-red', 'hat', 'Test Red Shark', 1125, false, 'reward', 'shiny', 'shark-bite-hood', 'shark-bite-hood'),
  ('shark-bite-hood-shiny-test-blue', 'hat', 'Test Blue Shark', 1125, false, 'reward', 'shiny', 'shark-bite-hood', 'shark-bite-hood');
select ok(not has_function_privilege('anon', 'public.unlock_shiny(text,uuid)', 'execute'), 'anon cannot make a Shiny');
select throws_ok($$update cosmetics set distribution = 'shop' where id = 'shark-bite-hood-shiny-test-red'$$, '23514', null, 'a Shiny is never sold');
select throws_ok($$update cosmetics set shiny_of = 'tiger-hood' where id = 'shark-bite-hood'$$, '23514', null, 'and its rarity is always shiny');

set local role authenticated;
set local request.jwt.claims = '{"sub":"99999999-2222-4000-8000-000000000001","is_anonymous":false}';
select quest_board('UTC');
reset role;
insert into owned_cosmetics (user_id, cosmetic_id, quantity) values
  ('99999999-2222-4000-8000-000000000001', 'shark-bite-hood', 5),
  ('99999999-2222-4000-8000-000000000001', 'dart-frog-hood', 5);
insert into profiles (id, display_name) values ('99999999-2222-4000-8000-000000000001', 'Recycler') on conflict (id) do nothing;
set local role authenticated;
select equip_cosmetics('white', 'shark-bite-hood', 'cream');

select throws_ok($$select unlock_shiny('shark-bite-hood', gen_random_uuid())$$, '22023', 'invalid_shiny', 'the plain Legendary is not a Shiny');
select throws_ok($$select unlock_shiny('no-such-shiny', gen_random_uuid())$$, '22023', 'invalid_shiny', 'nor is an unknown id');
select throws_ok($$select unlock_shiny('shark-bite-hood-shiny-test-red', null)$$, '22023', 'request_required', 'a request id is needed');

create temp table made on commit drop as
  select unlock_shiny('shark-bite-hood-shiny-test-red', '99999999-2222-4000-8000-000000000010') as prize;
select is((select prize ->> 'id' from made), 'shark-bite-hood-shiny-test-red', 'the player gets the color they picked');
select is((select quantity from owned_cosmetics where cosmetic_id = 'shark-bite-hood'), 2, 'for three copies');
select is(unlock_shiny('shark-bite-hood-shiny-test-red', '99999999-2222-4000-8000-000000000010'), (select prize from made), 'a retry returns the same Shiny');
select throws_ok($$select unlock_shiny('shark-bite-hood-shiny-test-blue', '99999999-2222-4000-8000-000000000010')$$, '22023', 'request_id_reused', 'and cannot switch the color');
select is((select quantity from owned_cosmetics where cosmetic_id = 'shark-bite-hood'), 2, 'or use more copies');
select throws_ok($$select unlock_shiny('shark-bite-hood-shiny-test-blue', gen_random_uuid())$$, '22023', 'recycle_unavailable', 'two copies are not enough');
select throws_ok($$select recycle_cosmetics(array_fill('shark-bite-hood-shiny-test-red'::text, array[3]), gen_random_uuid())$$, '22023', 'invalid_recycle', 'a Shiny cannot be recycled');

reset role;
update owned_cosmetics set quantity = 3 where cosmetic_id = 'shark-bite-hood' and user_id = '99999999-2222-4000-8000-000000000001';
set local role authenticated;
select lives_ok($$select unlock_shiny('shark-bite-hood-shiny-test-blue', gen_random_uuid())$$, 'the last three copies can go');
select is((select hat from profiles where id = auth.uid()), 'toque', 'and a worn one comes off');
select lives_ok($$select equip_cosmetics('white', 'shark-bite-hood-shiny-test-blue', 'cream')$$, 'a Shiny can be worn');

-- With one plain Legendary left, any other prize would have to be a Shiny.
reset role;
update cosmetics set rarity = 'rare' where rarity = 'legendary' and id <> 'shark-bite-hood';
set local role authenticated;
select is(recycle_cosmetics(array_fill('dart-frog-hood'::text, array[5]), gen_random_uuid()) ->> 'id', 'shark-bite-hood', 'a Shiny is never a random prize');

select * from finish();
rollback;
