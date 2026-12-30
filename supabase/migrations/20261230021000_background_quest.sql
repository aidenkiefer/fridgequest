-- Kitchen backgrounds leave the loot boxes and become the prize of a new weekly
-- quest: cook two recipes for the first time and win a random background. Six new
-- backgrounds join the four. Ids match src/lib/quests/catalog.ts.
insert into public.cosmetics (id, slot, name, price, starter, distribution, rarity, shape) values
  ('diner-check', 'background', 'Diner checkerboard', 85, false, 'reward', 'uncommon', 'background'),
  ('teal-subway-tile', 'background', 'Teal subway tile', 85, false, 'reward', 'uncommon', 'background'),
  ('terracotta-hex', 'background', 'Terracotta hexagons', 85, false, 'reward', 'uncommon', 'background'),
  ('painted-tile', 'background', 'Painted tile', 85, false, 'reward', 'uncommon', 'background'),
  ('lemon-grove', 'background', 'Lemon grove', 85, false, 'reward', 'uncommon', 'background'),
  ('cozy-cabin', 'background', 'Cozy cabin', 85, false, 'reward', 'uncommon', 'background');
update public.cosmetics set distribution = 'reward' where slot = 'background' and not starter;

-- Nobody is playing yet, so the pools change in place instead of moving to version 3.
delete from private.cosmetic_crate_loot
where cosmetic_id in (select id from public.cosmetics where slot = 'background');

-- A quest can now pay a cosmetic instead of crumbs.
alter table public.quest_progress
  drop constraint quest_progress_quest_id_check,
  drop constraint quest_progress_reward_check,
  add column prize text references public.cosmetics(id),
  add constraint quest_progress_quest_id_check
    check (quest_id in ('cook-meal', 'quick-meal', 'rescue-expiring', 'cook-three', 'new-recipes')),
  add constraint quest_progress_reward_check check (reward > 0 or (reward = 0 and quest_id = 'new-recipes'));

-- Counts one first-time recipe. The second one wins a background the cook does not
-- have, or a spare to gift once they have them all.
create function private.bump_new_recipes(p_cook_id uuid, p_week_key text) returns void
language plpgsql set search_path = ''
as $$
declare
  won text;
begin
  insert into public.quest_progress (user_id, quest_id, period_key, progress, target, reward)
  values (p_cook_id, 'new-recipes', p_week_key, 1, 2, 0)
  on conflict (user_id, quest_id, period_key) do update
    set progress = least(quest_progress.target, quest_progress.progress + 1);

  select item.id into strict won from public.cosmetics as item
  where item.slot = 'background' and item.distribution = 'reward'
  order by exists (
    select 1 from public.owned_cosmetics where user_id = p_cook_id and cosmetic_id = item.id
  ), random()
  limit 1;
  update public.quest_progress set completed_at = now(), rewarded_at = now(), prize = won
  where user_id = p_cook_id and quest_id = 'new-recipes' and period_key = p_week_key
    and progress >= target and rewarded_at is null;
  if found then
    insert into public.owned_cosmetics (user_id, cosmetic_id) values (p_cook_id, won)
    on conflict (user_id, cosmetic_id) do update set quantity = owned_cosmetics.quantity + 1;
  end if;
end;
$$;
revoke execute on function private.bump_new_recipes(uuid, text) from public, anon;

create or replace function private.record_meal_quests(
  p_cook_id uuid,
  p_recipe_id uuid,
  p_today date,
  p_rescued integer
) returns integer
language plpgsql security definer
set search_path = ''
as $$
declare
  day_key text := to_char(p_today, 'YYYY-MM-DD');
  week_key text := private.week_key(p_today);
  timer_seconds integer;
  earned integer := 0;
begin
  perform private.ensure_rewards(p_cook_id);

  earned := earned + private.bump_quest(p_cook_id, 'cook-meal', day_key, 1, 1, 8);
  earned := earned + private.bump_quest(p_cook_id, 'cook-three', week_key, 1, 3, 16);
  earned := earned + private.bump_quest(
    p_cook_id, 'rescue-expiring', week_key, greatest(p_rescued, 0), 2, 20
  );

  select coalesce(sum(recipe_steps.timer_seconds), 0) into timer_seconds
  from public.recipe_steps
  where recipe_steps.recipe_id = p_recipe_id;
  if timer_seconds > 0 and timer_seconds <= 1200 then
    earned := earned + private.bump_quest(p_cook_id, 'quick-meal', day_key, 1, 1, 10);
  end if;

  -- This meal's own completion is already saved, so one row means a first cook.
  if (select count(*) from private.meal_completions
      where user_id = p_cook_id and recipe_id = p_recipe_id) = 1 then
    perform private.bump_new_recipes(p_cook_id, week_key);
  end if;

  return earned;
end;
$$;

create or replace function private.quest_card(
  p_cook_id uuid,
  p_quest_id text,
  p_period_key text,
  p_target integer,
  p_reward integer,
  p_cadence text,
  p_title text
) returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', p_quest_id,
    'cadence', p_cadence,
    'title', p_title,
    'target', p_target,
    'reward', p_reward,
    'progress', trim_scale(coalesce(progress.progress, 0)),
    'complete', coalesce(progress.progress, 0) >= p_target,
    'period', p_period_key,
    'prize', progress.prize
  )
  from (select 1) as dummy
  left join public.quest_progress as progress
    on progress.user_id = p_cook_id
   and progress.quest_id = p_quest_id
   and progress.period_key = p_period_key;
$$;

create or replace function public.quest_board(p_time_zone text default 'UTC')
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
  today date := private.kitchen_today(private.reward_zone(cook_id, p_time_zone));
  day_key text := to_char(today, 'YYYY-MM-DD');
  week_key text := private.week_key(today);
  week_start date := private.shop_week_at(now());
  stock text[] := private.shop_stock(week_start);
  crumbs integer;
  owned text[];
  equipped jsonb;
begin
  perform private.ensure_rewards(cook_id);
  select wallets.crumbs into crumbs from public.wallets where user_id = cook_id;
  select coalesce(array_agg(cosmetic_id order by cosmetic_id), '{}')
    into owned from public.owned_cosmetics where user_id = cook_id;
  select jsonb_build_object(
    'apron', coalesce(nullif(apron, 'default'), 'white'),
    'hat', coalesce(nullif(hat, 'default'), 'toque'),
    'background', kitchen_background
  ) into equipped from public.profiles where id = cook_id;
  if equipped is null then
    equipped := jsonb_build_object('apron', 'white', 'hat', 'toque', 'background', 'cream');
  end if;

  return jsonb_build_object(
    'crumbs', crumbs,
    'today', day_key,
    'week', week_key,
    'week_start', week_start,
    'shop_resets_at', ((week_start + 7)::timestamp at time zone 'America/Chicago'),
    'inventory', (
      select jsonb_object_agg(cosmetic_id, quantity) from public.owned_cosmetics where user_id = cook_id
    ),
    'owned', to_jsonb(owned),
    'equipped', equipped,
    'shop', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', cosmetics.id,
        'slot', cosmetics.slot,
        'name', cosmetics.name,
        'price', cosmetics.price,
        'rarity', cosmetics.rarity,
        'owned', cosmetics.id = any(owned)
      ) order by cosmetics.price, cosmetics.id), '[]'::jsonb)
      from public.cosmetics
      where cosmetics.id = any(stock)
    ),
    'quests', jsonb_build_array(
      private.quest_card(cook_id, 'cook-meal', day_key, 1, 8, 'daily', 'Cook a meal today'),
      private.quest_card(cook_id, 'quick-meal', day_key, 1, 10, 'daily', 'Cook a meal under 20 minutes'),
      private.quest_card(cook_id, 'rescue-expiring', week_key, 2, 20, 'weekly', 'Rescue 2 expiring items this week'),
      private.quest_card(cook_id, 'cook-three', week_key, 3, 16, 'weekly', 'Cook 3 meals this week'),
      private.quest_card(cook_id, 'new-recipes', week_key, 2, 0, 'weekly', 'Try 2 new recipes this week')
    )
  );
end;
$$;
