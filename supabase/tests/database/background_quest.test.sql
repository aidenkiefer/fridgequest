begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(16);

select is((select count(*) from cosmetics where slot = 'background' and distribution = 'reward' and rarity = 'uncommon'),
  10::bigint, 'ten backgrounds are quest prizes');
select ok(not has_function_privilege('authenticated', 'private.pay_quest(uuid,private.quests,text)', 'execute'), 'a cook cannot call the prize function');
select throws_ok($$update private.quests set reward_kind = 'crumbs' where id = 'new-recipes'$$, '23514', null,
  'a quest that pays Crumbs has to say how many');

insert into auth.users (id) values ('77777777-0000-4000-8000-000000000031');
insert into ingredients (id, name, category, icon_key, default_unit) values ('wall-eggs', 'Wall eggs', 'protein', 'egg', 'count');
insert into recipes (id, user_id, title, source)
select ('88888888-0000-4000-8000-00000000003' || place)::uuid, '77777777-0000-4000-8000-000000000031', 'Wall eggs ' || place, 'personal'
from generate_series(1, 5) as place;
insert into recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit)
select id, 1, 'wall-eggs', 1, 'count' from recipes where title like 'Wall eggs %';
insert into recipe_steps (recipe_id, position, instruction)
select id, 1, 'Cook.' from recipes where title like 'Wall eggs %';
insert into pantry_items (user_id, ingredient_id, quantity, unit) values ('77777777-0000-4000-8000-000000000031', 'wall-eggs', 50, 'count');

create function pg_temp.cook(p_recipe integer, p_request uuid default gen_random_uuid()) returns void language sql as $$
  select complete_meal(('88888888-0000-4000-8000-00000000003' || p_recipe)::uuid, p_request);
$$;
create function pg_temp.quest() returns jsonb language sql as $$
  select card from jsonb_array_elements(quest_board('UTC') -> 'quests') as card where card ->> 'id' = 'new-recipes';
$$;
create function pg_temp.walls() returns bigint language sql as $$
  select coalesce(sum(quantity), 0) from owned_cosmetics where cosmetic_id in (select id from cosmetics where distribution = 'reward');
$$;

set local role authenticated;
set local request.jwt.claims = '{"sub":"77777777-0000-4000-8000-000000000031","is_anonymous":false}';
select is(pg_temp.quest() - 'period', '{"id": "new-recipes", "shape": "new-recipes", "cadence": "weekly",
  "title": "Try 2 new recipes this week", "target": 2, "progress": 0, "complete": false, "from_last_meal": false,
  "ends_on": null, "reward": 0, "reward_kind": "background", "reward_item": null, "reward_name": null, "prize": null}'::jsonb, 'the quest starts empty');
select pg_temp.cook(1, '99999999-0000-4000-8000-000000000031');
select is((pg_temp.quest() ->> 'progress')::integer, 1, 'a first cook counts');
select pg_temp.cook(1, '99999999-0000-4000-8000-000000000031');
select pg_temp.cook(1);
select is((pg_temp.quest() ->> 'progress')::integer, 1, 'neither a retry nor a second cook of the same recipe counts');
select is(pg_temp.walls(), 0::bigint, 'one new recipe wins nothing yet');
select pg_temp.cook(2);
select ok((pg_temp.quest() ->> 'complete')::boolean, 'a second new recipe finishes the quest');
select is(pg_temp.walls(), 1::bigint, 'and wins one background');
select is(pg_temp.quest() ->> 'prize', (select cosmetic_id from owned_cosmetics
  where cosmetic_id in (select id from cosmetics where distribution = 'reward')), 'the board names the background won');
select lives_ok($$select equip_cosmetics('white', 'toque', pg_temp.quest() ->> 'prize')$$, 'the prize can be used');
select is((select count(*) from crumb_activity where event_key like 'new-recipes%'), 0::bigint, 'it pays no crumbs');
select pg_temp.cook(3);
select is(pg_temp.walls(), 1::bigint, 'a third new recipe wins nothing more this week');

-- Later weeks: every background once, then spares.
reset role;
create function pg_temp.later_week(p_week integer) returns void language plpgsql as $$
declare
  quest private.quests;
begin
  select * into quest from private.quests where id = 'new-recipes';
  perform private.advance_quest('77777777-0000-4000-8000-000000000031', quest, 1, date '2031-01-01' + 7 * p_week);
  perform private.advance_quest('77777777-0000-4000-8000-000000000031', quest, 1, date '2031-01-01' + 7 * p_week);
end;
$$;
select pg_temp.later_week(week) from generate_series(1, 9) as week;
select is((select count(*) from owned_cosmetics where user_id = '77777777-0000-4000-8000-000000000031' and quantity = 1
  and cosmetic_id in (select id from cosmetics where distribution = 'reward')), 10::bigint,
  'ten weeks win ten different backgrounds');
select pg_temp.later_week(10);
select is((select sum(quantity) from owned_cosmetics where user_id = '77777777-0000-4000-8000-000000000031'
  and cosmetic_id in (select id from cosmetics where distribution = 'reward')), 11::bigint, 'after that a spare');
select is((select count(*) from owned_cosmetics where user_id = '77777777-0000-4000-8000-000000000031' and cosmetic_id = 'cream'
  and quantity > 1), 0::bigint, 'the starter background is never a prize');

select * from finish();
rollback;
