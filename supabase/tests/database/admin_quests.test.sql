begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(58);

-- 71 is an admin. 72 plays, with 73 and 74 as company.
insert into auth.users (id, email) select ('88888888-0000-4000-8000-0000000000' || n)::uuid, 'cook-' || n || '@example.test'
  from generate_series(71, 74) as n;
insert into private.admins (user_id) values ('88888888-0000-4000-8000-000000000071');
insert into private.reward_calendars (user_id, time_zone) select id, 'UTC' from auth.users where email like 'cook-7%';
insert into friendships (requester_id, addressee_id, status) values
  ('88888888-0000-4000-8000-000000000072', '88888888-0000-4000-8000-000000000073', 'accepted');

-- Recipe 1 is quick and sour by its ingredient. Recipe 2 is slow, spicy and has three ingredients.
insert into ingredients (id, name, category, icon_key, default_unit, flavor_sour) values
  ('quest-lime', 'Quest lime', 'produce', 'lime', 'count', 4), ('quest-rice', 'Quest rice', 'pantry', 'rice', 'count', 0),
  ('quest-chili', 'Quest chili', 'produce', 'chili', 'count', 0);
insert into recipes (id, title, source, source_id, attribution, flavor_spicy) values
  ('99999999-0000-4000-8000-000000000071', 'Quest limeade', 'original', 'quest-1', 'FridgeQuest', null),
  ('99999999-0000-4000-8000-000000000072', 'Quest chili rice', 'original', 'quest-2', 'FridgeQuest', 5);
insert into recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit) values
  ('99999999-0000-4000-8000-000000000071', 1, 'quest-lime', 1, 'count'),
  ('99999999-0000-4000-8000-000000000072', 1, 'quest-lime', 1, 'count'),
  ('99999999-0000-4000-8000-000000000072', 2, 'quest-rice', 1, 'count'),
  ('99999999-0000-4000-8000-000000000072', 3, 'quest-chili', 1, 'count');
insert into recipe_steps (recipe_id, position, instruction, timer_seconds) values
  ('99999999-0000-4000-8000-000000000071', 1, 'Squeeze.', 600), ('99999999-0000-4000-8000-000000000072', 1, 'Simmer.', 2400);
insert into pantry_items (user_id, ingredient_id, quantity, unit)
select '88888888-0000-4000-8000-000000000072', food, 50, 'count' from unnest(array['quest-lime', 'quest-rice', 'quest-chili']) as food;

create function pg_temp.act_as(p_cook integer) returns void language sql as $$
  select set_config('request.jwt.claims', '{"sub":"88888888-0000-4000-8000-0000000000' || p_cook || '","is_anonymous":false}', true);
$$;
-- Saves as the admin, then goes back to whoever was playing.
create function pg_temp.save(p_quest jsonb, p_players uuid[] default null) returns void language plpgsql as $$
declare
  claims text := current_setting('request.jwt.claims');
begin
  perform pg_temp.act_as(71);
  perform admin_save_quest('{"target": 1, "title": "Test quest", "cadence": "weekly", "reward_kind": "crumbs",
    "reward_crumbs": 5, "everyone": true, "enabled": true}'::jsonb || p_quest, p_players);
  perform set_config('request.jwt.claims', claims, true);
end;
$$;
create function pg_temp.card(p_id text) returns jsonb language sql as $$
  select card from jsonb_array_elements(quest_board('UTC') -> 'quests') as card where card ->> 'id' = p_id;
$$;
create function pg_temp.cook(p_recipe integer) returns uuid language sql as $$
  select complete_meal(('99999999-0000-4000-8000-00000000007' || p_recipe)::uuid, gen_random_uuid());
$$;
create function pg_temp.crumbs() returns integer language sql as $$ select (quest_board('UTC') ->> 'crumbs')::integer; $$;

-- Who can do what.
select ok(not has_function_privilege('anon', 'public.admin_save_quest(jsonb,uuid[])', 'execute')
  and not has_function_privilege('anon', 'public.admin_quests()', 'execute')
  and not has_function_privilege('anon', 'public.admin_delete_quest(text)', 'execute'), 'signed-out visitors cannot manage quests');
select ok(not has_table_privilege('authenticated', 'private.quests', 'select')
  and not has_function_privilege('authenticated', 'private.advance_quests(uuid,text,numeric,date)', 'execute'),
  'players cannot reach the table or give themselves progress');
set local role anon;
select is(jsonb_array_length(quest_list()), 5, 'visitors see the five quests everyone gets');
set local role authenticated;
select pg_temp.act_as(72);
select throws_ok('select admin_quests()', '42501', 'admin_required', 'a player cannot open the quest page');
select throws_ok($$select admin_save_quest('{}'::jsonb, null)$$, '42501', 'admin_required', 'or save a quest');
select throws_ok($$select admin_delete_quest('cook-meal')$$, '42501', 'admin_required', 'or delete one');

-- The first five are the same quests as before.
select is((select array_agg(card ->> 'id') from jsonb_array_elements(quest_board('UTC') -> 'quests') as card),
  array['cook-meal', 'quick-meal', 'rescue-expiring', 'cook-three', 'new-recipes'], 'every player starts with the first five');

-- Bad quests are refused.
select throws_ok($$select pg_temp.save('{"id": "bad", "shape": "fly-to-mars"}')$$, '22023', 'invalid_quest', 'a shape the kitchen cannot check');
select throws_ok($$select pg_temp.save('{"id": "bad", "shape": "quick-meals"}')$$, '22023', 'invalid_quest', 'a blank left empty');
select throws_ok($$select pg_temp.save('{"id": "bad", "shape": "cook-meals", "target": 0}')$$, '22023', 'invalid_quest', 'a target of nothing');
select throws_ok($$select pg_temp.save('{"id": "bad", "shape": "cook-days", "cadence": "daily"}')$$, '22023', 'invalid_quest', 'several days in one day');
select throws_ok($$select pg_temp.save('{"id": "bad", "shape": "cook-meals", "reward_crumbs": 0}')$$, '22023', 'invalid_quest', 'no reward');
select throws_ok($$select pg_temp.save('{"id": "bad", "shape": "cook-meals", "reward_cosmetic": "mint"}')$$, '22023', 'invalid_quest', 'two rewards');
select throws_ok($$select pg_temp.save('{"id": "bad", "shape": "cook-meals", "starts_on": "2030-02-02", "ends_on": "2030-02-01"}')$$,
  '22023', 'invalid_quest', 'an end before the start');
select throws_ok($$select pg_temp.save('{"id": "bad", "shape": "cook-meals", "reward_kind": "cosmetic", "reward_crumbs": 0, "reward_cosmetic": "white"}')$$,
  '22023', 'invalid_reward', 'starter clothes');
select throws_ok($$select pg_temp.save('{"id": "bad", "shape": "recipe-meals", "detail": "nope"}')$$, '22023', 'invalid_goal', 'a recipe that does not exist');
select throws_ok($$select pg_temp.save('{"id": "bad", "shape": "cook-meals", "everyone": false}')$$, '22023', 'no_players', 'nobody to play it');
select throws_ok($$select pg_temp.save('{"id": "cook-meal", "shape": "add-friends"}')$$, '22023', 'shape_fixed', 'a new shape on an old quest');

-- One quest of each kind of meal, against two recipes.
reset role;
update private.quests set enabled = false;
set local role authenticated;
select is(quest_board('UTC') -> 'quests', '[]'::jsonb, 'with every quest off the board still opens');
select pg_temp.save('{"id": "t-meals", "shape": "cook-meals", "target": 3}');
select pg_temp.save('{"id": "t-quick", "shape": "quick-meals", "detail": "10"}');
select pg_temp.save('{"id": "t-big", "shape": "big-meals", "detail": "3"}');
select pg_temp.save('{"id": "t-sour", "shape": "flavor-meals", "detail": "sour"}');
select pg_temp.save('{"id": "t-spicy", "shape": "flavor-meals", "detail": "spicy"}');
select pg_temp.save('{"id": "t-chili", "shape": "ingredient-meals", "detail": "quest-chili"}');
select pg_temp.save('{"id": "t-dish", "shape": "recipe-meals", "detail": "99999999-0000-4000-8000-000000000072", "cadence": "special"}');
select pg_temp.save('{"id": "t-days", "shape": "cook-days", "target": 2}');
create function pg_temp.done() returns text[] language sql as $$
  select array_agg(card ->> 'id' order by card ->> 'id') from jsonb_array_elements(quest_board('UTC') -> 'quests') as card
  where (card ->> 'complete')::boolean;
$$;
select pg_temp.cook(1);
select is(pg_temp.done(), array['t-quick', 't-sour'], 'a quick meal counts its timers and takes its flavor from its ingredients');
select is(pg_temp.crumbs(), 18, 'each pays once, on top of the meal');
select ok((pg_temp.card('t-quick') ->> 'from_last_meal')::boolean, 'the meal page knows this meal finished it');
select pg_temp.cook(2);
select is(pg_temp.done(), array['t-big', 't-chili', 't-dish', 't-quick', 't-sour', 't-spicy'],
  'a slow, spicy recipe with three ingredients finishes the others');
select is((pg_temp.card('t-days') ->> 'progress')::numeric, 1::numeric, 'two meals in a day are one day');
select is((pg_temp.card('t-meals') ->> 'progress')::numeric, 2::numeric, 'and two meals');
select is(pg_temp.card('t-dish') ->> 'period', 'once', 'a special has one period');

-- Edits are live at once.
select is(pg_temp.crumbs(), 42, 'Crumbs before the edit');
select pg_temp.save('{"id": "t-meals", "shape": "cook-meals", "target": 2, "reward_crumbs": 30, "title": "Two will do"}');
select is(pg_temp.crumbs(), 72, 'lowering a target pays players who already reached it, at the new reward');
select ok((pg_temp.card('t-meals') ->> 'complete')::boolean, 'and finishes the quest');
select is(pg_temp.crumbs(), 72, 'only once');
select pg_temp.save('{"id": "t-meals", "shape": "cook-meals", "target": 9, "reward_crumbs": 1, "title": "Nine"}');
select is(pg_temp.card('t-meals') - array['period', 'from_last_meal'], '{"id": "t-meals", "shape": "cook-meals", "cadence": "weekly", "title": "Nine",
  "target": 2, "progress": 2, "complete": true, "ends_on": null, "reward": 30, "reward_kind": "crumbs",
  "reward_item": null, "reward_name": null, "prize": null}'::jsonb, 'raising it later takes nothing back');
select pg_temp.save('{"id": "t-days", "shape": "cook-days", "target": 5}');
select is((pg_temp.card('t-days') ->> 'target')::integer, 5, 'an unfinished quest shows its new target');
select pg_temp.save('{"id": "t-quick", "shape": "quick-meals", "detail": "10", "enabled": false}');
select is(pg_temp.card('t-quick'), null, 'a quest that is off leaves the board');
select is(quest_board('UTC') -> 'quest_titles' ->> 't-quick', 'Test quest', 'its name stays for Crumb activity');
select pg_temp.save('{"id": "t-quick", "shape": "quick-meals", "detail": "10"}');
select pg_temp.cook(1);
select is(pg_temp.crumbs(), 74, 'turning it off and on again never pays twice');

-- Rewards other than Crumbs.
select pg_temp.save('{"id": "t-hat", "shape": "cook-meals", "reward_kind": "cosmetic", "reward_crumbs": 0, "reward_cosmetic": "baker", "cadence": "special"}');
select pg_temp.save('{"id": "t-box", "shape": "cook-meals", "reward_kind": "crate", "reward_crumbs": 0, "reward_crate": "castle-1", "cadence": "special"}');
select is(pg_temp.card('t-box') ->> 'reward_item', 'castle-1', 'the card names the box');
select isnt(pg_temp.card('t-box') ->> 'reward_name', null, 'and what it is called');
select pg_temp.cook(1);
select is((select quantity from owned_cosmetics where cosmetic_id = 'baker'), 1, 'a piece goes to the inventory');
select is(pg_temp.card('t-hat') ->> 'prize', 'baker', 'and the card shows it');
select is(saved_crates() -> 0 ->> 'crate_id', 'castle-1', 'a box waits unopened');
select is(pg_temp.crumbs(), 74, 'neither pays Crumbs');

-- A box that was retired after the quest was made.
reset role;
update private.cosmetic_crates set available = false where id = 'castle-1';
set local role authenticated;
select throws_ok($$select pg_temp.save('{"id": "t-box", "shape": "cook-meals", "reward_kind": "crate", "reward_crumbs": 0, "reward_crate": "castle-1"}')$$,
  '22023', 'invalid_reward', 'a retired box cannot be promised');
select lives_ok($$select pg_temp.save('{"id": "t-box", "shape": "cook-meals", "reward_kind": "crate", "reward_crumbs": 0, "reward_crate": "castle-1", "enabled": false}')$$,
  'but its quest can still be turned off');

-- Who and when.
select pg_temp.save('{"id": "t-only", "shape": "cook-meals"}', null);
select pg_temp.save('{"id": "t-only", "shape": "cook-meals", "everyone": false}', array['88888888-0000-4000-8000-000000000073']::uuid[]);
select is(pg_temp.card('t-only'), null, 'a quest for someone else stays hidden');
select pg_temp.act_as(73);
select ok(pg_temp.card('t-only') is not null, 'the chosen player sees it');
select pg_temp.save(jsonb_build_object('id', 't-later', 'shape', 'cook-meals', 'starts_on', (now() at time zone 'UTC')::date + 1));
select pg_temp.save(jsonb_build_object('id', 't-today', 'shape', 'cook-meals', 'starts_on', (now() at time zone 'UTC')::date,
  'ends_on', (now() at time zone 'UTC')::date));
select pg_temp.save(jsonb_build_object('id', 't-over', 'shape', 'cook-meals', 'ends_on', (now() at time zone 'UTC')::date - 1));
select is((select array_agg(card ->> 'id') from jsonb_array_elements(quest_board('UTC') -> 'quests') as card
  where card ->> 'id' in ('t-later', 't-today', 't-over')), array['t-today'], 'dates include their first and last day');
reset role;
select ok(not quest_list() @> '[{"id": "t-only"}]', 'visitors never see a quest meant for someone');

-- Friends, shares and trades.
set local role authenticated;
select pg_temp.save('{"id": "t-friend", "shape": "add-friends", "target": 2}');
select pg_temp.save('{"id": "t-share", "shape": "share-meals", "target": 2}');
select pg_temp.save('{"id": "t-trade", "shape": "trade-friends", "target": 2}');
reset role;
delete from friendships where addressee_id = '88888888-0000-4000-8000-000000000073';
insert into friendships (requester_id, addressee_id, status) values
  ('88888888-0000-4000-8000-000000000072', '88888888-0000-4000-8000-000000000073', 'accepted'),
  ('88888888-0000-4000-8000-000000000074', '88888888-0000-4000-8000-000000000072', 'pending');
create function pg_temp.progress(p_quest text, p_cook integer) returns numeric language sql as $$
  select progress from public.quest_progress where quest_id = p_quest and user_id = ('88888888-0000-4000-8000-0000000000' || p_cook)::uuid;
$$;
select is(pg_temp.progress('t-friend', 72), null, 'unfriending and adding again is not a new friend');
update friendships set status = 'accepted' where status = 'pending' and requester_id = '88888888-0000-4000-8000-000000000074';
select is(pg_temp.progress('t-friend', 72), 1::numeric, 'a new friend counts for the one who accepts');
select is(pg_temp.progress('t-friend', 74), 1::numeric, 'and the one who asked');
create temp table shared as select id from meals where user_id = '88888888-0000-4000-8000-000000000072' limit 1;
update meals set posted_at = now() where id in (select id from shared);
update meals set posted_at = null where id in (select id from shared);
update meals set posted_at = now() where id in (select id from shared);
select is(pg_temp.progress('t-share', 72), 1::numeric, 'sharing the same meal again adds nothing');
insert into private.trade_lobbies (initiator_id, recipient_id, status) values
  ('88888888-0000-4000-8000-000000000072', '88888888-0000-4000-8000-000000000073', 'open');
update private.trade_lobbies set status = 'completed' where initiator_id = '88888888-0000-4000-8000-000000000072';
insert into private.trade_lobbies (initiator_id, recipient_id, status) values
  ('88888888-0000-4000-8000-000000000073', '88888888-0000-4000-8000-000000000072', 'open');
update private.trade_lobbies set status = 'completed' where initiator_id = '88888888-0000-4000-8000-000000000073';
select is(pg_temp.progress('t-trade', 72), 1::numeric, 'two trades with one friend are one friend');
select is(pg_temp.progress('t-trade', 73), 1::numeric, 'for both sides');

-- The admin page.
set local role authenticated;
select pg_temp.act_as(71);
create temp table page as select admin_quests() as data;
select is((select quest -> 'players' from page, jsonb_array_elements(data -> 'quests') as quest where quest ->> 'id' = 't-only'),
  '["88888888-0000-4000-8000-000000000073"]'::jsonb, 'the page lists who gets a quest');
select is((select (quest ->> 'finished')::integer from page, jsonb_array_elements(data -> 'quests') as quest where quest ->> 'id' = 't-meals'),
  1, 'and how often it was finished');
select is((select recipe - 'id' from page, jsonb_array_elements(data -> 'recipes') as recipe where recipe ->> 'title' = 'Quest limeade'),
  '{"title": "Quest limeade", "seconds": 600, "ingredients": ["quest-lime"], "flavors": ["sour"]}'::jsonb, 'with what each recipe can count for');
select throws_ok($$select admin_delete_quest('t-meals')$$, '22023', 'quest_started', 'a quest someone started cannot be deleted');
select lives_ok($$select admin_delete_quest('t-later')$$, 'an untouched one can');

select * from finish();
rollback;
