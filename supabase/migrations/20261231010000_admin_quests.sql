-- Quests become rows an admin can edit. Each one is a shape the kitchen knows how to
-- check, plus its numbers, one reward, who gets it and when. Shapes, their titles and
-- the suggested rewards are in src/lib/quests/shapes.ts.
create table private.quests (
  id text primary key check (id ~ '^[a-z0-9-]{1,64}$'),
  position bigint generated always as identity,
  shape text not null check (shape in (
    'cook-meals', 'quick-meals', 'big-meals', 'flavor-meals', 'ingredient-meals', 'recipe-meals',
    'cook-days', 'new-recipes', 'rescue-items', 'share-meals', 'add-friends', 'trade-friends'
  )),
  target integer not null check (target between 1 and 50),
  -- Minutes, a number of ingredients, a flavor, an ingredient id or a recipe id.
  detail text,
  title text not null check (char_length(trim(title)) between 1 and 80),
  cadence text not null check (cadence in ('daily', 'weekly', 'special')),
  reward_kind text not null check (reward_kind in ('crumbs', 'cosmetic', 'crate', 'background')),
  reward_crumbs integer not null default 0,
  reward_cosmetic text references public.cosmetics(id),
  reward_crate text references private.cosmetic_crates(id),
  -- False means only the players in private.quest_players.
  everyone boolean not null default true,
  enabled boolean not null default true,
  -- Whole days on the player's own calendar.
  starts_on date,
  ends_on date,
  constraint quest_dates check (ends_on >= starts_on),
  constraint quest_detail check (coalesce(case shape
    when 'quick-meals' then detail ~ '^[1-9][0-9]{0,2}$'
    when 'big-meals' then detail ~ '^[1-9][0-9]?$'
    when 'flavor-meals' then detail in ('sweet', 'savory', 'salty', 'sour', 'spicy', 'umami')
    when 'ingredient-meals' then detail <> ''
    when 'recipe-meals' then detail <> ''
    else detail is null
  end, false)),
  -- A day only has one day in it.
  constraint quest_cadence check (not (shape = 'cook-days' and cadence = 'daily')),
  constraint quest_reward check (coalesce(case reward_kind
    when 'crumbs' then reward_crumbs between 1 and 1000 and num_nonnulls(reward_cosmetic, reward_crate) = 0
    when 'cosmetic' then reward_crumbs = 0 and reward_cosmetic is not null and reward_crate is null
    when 'crate' then reward_crumbs = 0 and reward_crate is not null and reward_cosmetic is null
    else reward_crumbs = 0 and num_nonnulls(reward_cosmetic, reward_crate) = 0
  end, false))
);

create table private.quest_players (
  quest_id text not null references private.quests(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (quest_id, user_id)
);

-- Things that count once: a friendship or a shared meal ever, and a trade partner once
-- per quest and period. Unfriending or sharing again never counts twice.
create table private.quest_credits (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  credit_key text not null,
  primary key (user_id, kind, credit_key)
);
revoke all on private.quests, private.quest_players, private.quest_credits from public, anon, authenticated;

insert into private.quest_credits (user_id, kind, credit_key)
select requester_id, 'friend', addressee_id::text from public.friendships where status = 'accepted'
union all
select addressee_id, 'friend', requester_id::text from public.friendships where status = 'accepted'
union all
select user_id, 'share', id::text from public.meals where posted_at is not null;

-- The five quests every player already had keep their ids, so progress carries over.
insert into private.quests (id, shape, target, detail, title, cadence, reward_kind, reward_crumbs) values
  ('cook-meal', 'cook-meals', 1, null, 'Cook a meal today', 'daily', 'crumbs', 8),
  ('quick-meal', 'quick-meals', 1, '20', 'Cook a meal in under 20 minutes today', 'daily', 'crumbs', 10),
  ('rescue-expiring', 'rescue-items', 2, null, 'Use 2 expiring items this week', 'weekly', 'crumbs', 20),
  ('cook-three', 'cook-meals', 3, null, 'Cook 3 meals this week', 'weekly', 'crumbs', 16),
  ('new-recipes', 'new-recipes', 2, null, 'Try 2 new recipes this week', 'weekly', 'background', 0);

-- A finished row keeps what it asked for and paid. An unfinished one follows the quest.
alter table public.quest_progress
  drop constraint quest_progress_quest_id_check,
  drop constraint quest_progress_reward_check,
  drop constraint quest_progress_period_key_check,
  add column prize_crate text references private.cosmetic_crates(id),
  add constraint quest_progress_quest_id_fkey foreign key (quest_id) references private.quests(id),
  add constraint quest_progress_reward_check check (reward >= 0),
  add constraint quest_progress_period_key_check
    check (period_key ~ '^[0-9]{4}-([0-9]{2}-[0-9]{2}|W[0-9]{2})$' or period_key = 'once');
create index quest_progress_by_quest on public.quest_progress (quest_id);

drop function private.bump_new_recipes(uuid, text);
drop function private.bump_quest(uuid, text, text, integer, integer, integer);
drop function private.bump_weighted_quest(uuid, text, text, numeric, integer, integer);
drop function private.record_meal_quests(uuid, uuid, date, integer);
drop function private.quest_card(uuid, text, text, integer, integer, text, text);

-- Playing a quest ----------------------------------------------------------

create function private.quest_period(p_cadence text, p_today date) returns text
language sql stable set search_path = ''
as $$
  select case p_cadence
    when 'daily' then to_char(p_today, 'YYYY-MM-DD')
    when 'weekly' then private.week_key(p_today)
    else 'once'
  end;
$$;

-- The player's local day. Falls back to the shop's zone, without saving it, for someone
-- who has not opened their board yet.
create function private.cook_today(p_cook uuid) returns date
language sql stable set search_path = ''
as $$
  select private.kitchen_today(coalesce(
    (select time_zone from private.reward_calendars where user_id = p_cook), 'America/Chicago'
  ));
$$;

-- A null cook gets what every player gets.
create function private.open_quests(p_cook uuid, p_today date) returns setof private.quests
language sql stable set search_path = ''
as $$
  select quest.* from private.quests as quest
  where quest.enabled
    and (quest.starts_on is null or quest.starts_on <= p_today)
    and (quest.ends_on is null or quest.ends_on >= p_today)
    and (quest.everyone or exists (
      select 1 from private.quest_players where quest_id = quest.id and user_id = p_cook
    ));
$$;

-- Pays a quest once its progress reaches the target the quest has now.
create function private.pay_quest(p_cook uuid, p_quest private.quests, p_period text) returns void
language plpgsql set search_path = ''
as $$
declare
  won text := p_quest.reward_cosmetic;
begin
  perform private.ensure_rewards(p_cook);
  perform 1 from public.wallets where user_id = p_cook for update;
  if not exists (
    select 1 from public.quest_progress
    where user_id = p_cook and quest_id = p_quest.id and period_key = p_period
      and rewarded_at is null and progress >= p_quest.target
  ) then return; end if;

  if p_quest.reward_kind = 'background' then
    -- One the player does not have, or a spare to gift once they have them all.
    select item.id into strict won from public.cosmetics as item
    where item.slot = 'background' and item.distribution = 'reward'
    order by exists (
      select 1 from public.owned_cosmetics where user_id = p_cook and cosmetic_id = item.id
    ), random()
    limit 1;
  end if;
  if p_quest.reward_kind = 'crumbs' then
    perform private.apply_crumb_event(p_cook, 'quest', p_quest.id || '/' || p_period, p_quest.reward_crumbs * 100);
  elsif p_quest.reward_kind = 'crate' then
    insert into private.cosmetic_crate_purchases (user_id, request_id, crate_id)
    values (p_cook, gen_random_uuid(), p_quest.reward_crate);
  else
    insert into public.owned_cosmetics (user_id, cosmetic_id) values (p_cook, won)
    on conflict (user_id, cosmetic_id) do update set quantity = owned_cosmetics.quantity + 1;
  end if;

  update public.quest_progress
  set target = p_quest.target, reward = p_quest.reward_crumbs, prize = won, prize_crate = p_quest.reward_crate,
    completed_at = now(), rewarded_at = now()
  where user_id = p_cook and quest_id = p_quest.id and period_key = p_period;
end;
$$;

create function private.advance_quest(p_cook uuid, p_quest private.quests, p_amount numeric, p_today date) returns void
language plpgsql set search_path = ''
as $$
declare
  period text := private.quest_period(p_quest.cadence, p_today);
begin
  if coalesce(p_amount, 0) <= 0 then return; end if;
  -- Everything that pays a player takes their wallet first, so nothing deadlocks.
  perform private.ensure_rewards(p_cook);
  perform 1 from public.wallets where user_id = p_cook for update;
  insert into public.quest_progress (user_id, quest_id, period_key, progress, target, reward)
  values (p_cook, p_quest.id, period, least(p_amount, p_quest.target), p_quest.target, p_quest.reward_crumbs)
  on conflict (user_id, quest_id, period_key) do update
    set progress = least(excluded.target, quest_progress.progress + p_amount),
      target = excluded.target, reward = excluded.reward
    where quest_progress.rewarded_at is null;
  perform private.pay_quest(p_cook, p_quest, period);
end;
$$;

create function private.advance_quests(p_cook uuid, p_shape text, p_amount numeric, p_today date) returns void
language plpgsql set search_path = ''
as $$
declare
  quest private.quests%rowtype;
begin
  for quest in select * from private.open_quests(p_cook, p_today) where shape = p_shape loop
    perform private.advance_quest(p_cook, quest, p_amount, p_today);
  end loop;
end;
$$;

-- 0 to 5. A recipe without its own flavors takes the strongest of its ingredients, as
-- src/lib/tags/derive.ts does. The app shows a flavor from 3 up.
create function private.recipe_flavor(p_recipe uuid, p_flavor text) returns integer
language sql stable set search_path = ''
as $$
  select case
    when greatest(recipe.flavor_sweet, recipe.flavor_savory, recipe.flavor_salty,
      recipe.flavor_sour, recipe.flavor_spicy, recipe.flavor_umami) > 0
      then (to_jsonb(recipe) ->> ('flavor_' || p_flavor))::integer
    else (
      select max((to_jsonb(food) ->> ('flavor_' || p_flavor))::integer)
      from public.recipe_ingredients as line
      join public.ingredients as food on food.id = line.ingredient_id
      where line.recipe_id = recipe.id
    )
  end
  from public.recipes as recipe where recipe.id = p_recipe;
$$;

-- What one cooked recipe adds to a quest.
create function private.meal_quest_amount(
  p_quest private.quests, p_cook uuid, p_recipe uuid, p_today date, p_rescued integer
) returns integer
language sql stable set search_path = ''
as $$
  select case p_quest.shape
    when 'cook-meals' then 1
    when 'rescue-items' then p_rescued
    when 'quick-meals' then (
      select (coalesce(sum(timer_seconds), 0) between 1 and p_quest.detail::integer * 60)::integer
      from public.recipe_steps where recipe_id = p_recipe
    )
    when 'big-meals' then (
      select (count(distinct coalesce(ingredient_id, custom_name_key)) >= p_quest.detail::integer)::integer
      from public.recipe_ingredients where recipe_id = p_recipe
    )
    when 'flavor-meals' then (coalesce(private.recipe_flavor(p_recipe, p_quest.detail), 0) >= 3)::integer
    when 'ingredient-meals' then exists (
      select 1 from public.recipe_ingredients where recipe_id = p_recipe and ingredient_id = p_quest.detail
    )::integer
    -- A player's own version of the recipe counts too.
    when 'recipe-meals' then exists (
      select 1 from public.recipes where id = p_recipe and p_quest.detail in (id::text, cloned_from::text)
    )::integer
    -- This meal is already saved, so one row means the first.
    when 'new-recipes' then (
      select (count(*) = 1)::integer from private.meal_completions where user_id = p_cook and recipe_id = p_recipe
    )
    when 'cook-days' then (
      select (count(*) = 1)::integer from private.rewarded_meals
      where user_id = p_cook and local_day = p_today and weight = 100
    )
    else 0
  end;
$$;

create function private.record_meal_quests(p_cook uuid, p_recipe uuid, p_today date, p_rescued integer) returns void
language plpgsql set search_path = ''
as $$
declare
  quest private.quests%rowtype;
begin
  for quest in select * from private.open_quests(p_cook, p_today) loop
    perform private.advance_quest(
      p_cook, quest, private.meal_quest_amount(quest, p_cook, p_recipe, p_today, p_rescued), p_today
    );
  end loop;
end;
$$;

-- Same as 20261230012000, with the quests read from the table.
create or replace function public.log_standalone_meal(
  p_lot_id uuid, p_quantity numeric, p_request_id uuid, p_time_zone text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  today date;
  reward_day date;
  saved private.standalone_meal_receipts%rowtype;
  lot public.pantry_items%rowtype;
  title text;
  weight numeric;
  rescued boolean := false;
begin
  if p_lot_id is null or p_request_id is null or p_quantity is null
    or p_quantity <= 0 or p_quantity in ('NaN', 'Infinity')
    or p_quantity > 9999999999.9999 or p_quantity <> round(p_quantity, 4) then
    raise exception 'invalid_portion' using errcode = '22023';
  end if;

  insert into private.standalone_meal_receipts (user_id, request_id, lot_id, quantity)
  values (cook, p_request_id, p_lot_id, p_quantity) on conflict do nothing returning * into saved;
  if not found then
    select * into strict saved from private.standalone_meal_receipts
      where user_id = cook and request_id = p_request_id;
    if saved.lot_id <> p_lot_id or saved.quantity <> p_quantity then
      raise exception 'request_id_reused' using errcode = '22023';
    end if;
    return saved.meal_id;
  end if;

  today := private.kitchen_today(p_time_zone);
  reward_day := private.kitchen_today(private.reward_zone(cook, p_time_zone));
  select * into lot from public.pantry_items
  where id = p_lot_id and user_id = cook and pantry_kind in ('ready_meal', 'leftover')
    and (expires_on is null or expires_on >= today)
  for update;
  if not found or lot.quantity < p_quantity then
    raise exception 'portion_unavailable' using errcode = '22023';
  end if;

  select coalesce(lot.custom_name, (select name from public.ingredients where id = lot.ingredient_id))
    into title;
  if lot.expires_on <= today + 3 then
    rescued := private.record_lot_rescue(cook, lot.id);
  end if;
  if lot.quantity = p_quantity then
    delete from public.pantry_items where id = lot.id;
  else
    update public.pantry_items set quantity = quantity - p_quantity, use_count = use_count + 1 where id = lot.id;
  end if;

  insert into public.meals (id, user_id, title, meal_kind)
  values (saved.meal_id, cook, title, lot.pantry_kind::text);
  perform private.record_rewarded_meal(cook, saved.meal_id, reward_day, lot.pantry_kind::text);
  weight := private.meal_reward_weight(lot.pantry_kind::text) / 100.0;
  perform private.advance_quests(cook, 'cook-meals', weight, reward_day);
  if rescued then perform private.advance_quests(cook, 'rescue-items', weight, reward_day); end if;
  return saved.meal_id;
end;
$$;

-- A meal counts the first time it is ever shared, at the same weight as its bonus.
create function private.quest_meal_shared() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  meal_weight integer;
begin
  select weight into meal_weight from private.rewarded_meals where meal_id = new.id and user_id = new.user_id;
  if not found then return new; end if;
  insert into private.quest_credits (user_id, kind, credit_key) values (new.user_id, 'share', new.id::text)
  on conflict do nothing;
  if found then
    perform private.advance_quests(new.user_id, 'share-meals', meal_weight / 100.0, private.cook_today(new.user_id));
  end if;
  return new;
end;
$$;
create trigger quest_meal_shared after update of posted_at on public.meals
  for each row when (old.posted_at is null and new.posted_at is not null)
  execute function private.quest_meal_shared();

-- Both sides count, always in the same order so two of these never deadlock.
create function private.quest_friends_made() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  side record;
begin
  for side in
    select * from (values (new.requester_id, new.addressee_id), (new.addressee_id, new.requester_id)) as pair(cook, friend)
    order by cook
  loop
    insert into private.quest_credits (user_id, kind, credit_key) values (side.cook, 'friend', side.friend::text)
    on conflict do nothing;
    if found then
      perform private.advance_quests(side.cook, 'add-friends', 1, private.cook_today(side.cook));
    end if;
  end loop;
  return new;
end;
$$;
create trigger quest_friend_added after insert on public.friendships
  for each row when (new.status = 'accepted') execute function private.quest_friends_made();
create trigger quest_friend_accepted after update of status on public.friendships
  for each row when (old.status <> 'accepted' and new.status = 'accepted') execute function private.quest_friends_made();

create function private.quest_trade_done() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  side record;
  quest private.quests%rowtype;
  today date;
begin
  for side in
    select * from (values (new.initiator_id, new.recipient_id), (new.recipient_id, new.initiator_id)) as pair(cook, friend)
    order by cook
  loop
    today := private.cook_today(side.cook);
    for quest in select * from private.open_quests(side.cook, today) where shape = 'trade-friends' loop
      insert into private.quest_credits (user_id, kind, credit_key)
      values (side.cook, 'trade/' || quest.id || '/' || private.quest_period(quest.cadence, today), side.friend::text)
      on conflict do nothing;
      if found then perform private.advance_quest(side.cook, quest, 1, today); end if;
    end loop;
  end loop;
  return new;
end;
$$;
create trigger quest_trade_done after update of status on private.trade_lobbies
  for each row when (old.status <> 'completed' and new.status = 'completed')
  execute function private.quest_trade_done();

-- The board ----------------------------------------------------------------

-- `reward` is 0 unless the quest pays Crumbs. `prize` is the piece a finished quest paid.
create function private.quest_card(p_quest private.quests, p_cook uuid, p_today date) returns jsonb
language sql stable set search_path = ''
as $$
  select jsonb_build_object(
    'id', p_quest.id,
    'shape', p_quest.shape,
    'cadence', p_quest.cadence,
    'title', p_quest.title,
    'period', key.period,
    'ends_on', p_quest.ends_on,
    'target', case when paid.done then saved.target else p_quest.target end,
    'progress', trim_scale(coalesce(saved.progress, 0)),
    'complete', paid.done,
    -- A meal and the quests it finishes share one timestamp.
    'from_last_meal', paid.done and saved.completed_at = (select max(cooked_at) from public.meals where user_id = p_cook),
    'reward', case when paid.done then saved.reward else p_quest.reward_crumbs end,
    'reward_kind', case when not paid.done then p_quest.reward_kind when saved.prize_crate is not null then 'crate'
      when saved.prize is not null then 'cosmetic' else 'crumbs' end,
    'reward_item', case when paid.done then coalesce(saved.prize_crate, saved.prize)
      else coalesce(p_quest.reward_crate, p_quest.reward_cosmetic) end,
    'reward_name', (select name from private.cosmetic_crates
      where id = case when paid.done then saved.prize_crate else p_quest.reward_crate end),
    'prize', saved.prize
  )
  from (select private.quest_period(p_quest.cadence, p_today) as period) as key
  left join public.quest_progress as saved
    on saved.user_id = p_cook and saved.quest_id = p_quest.id and saved.period_key = key.period
  cross join lateral (select saved.rewarded_at is not null as done) as paid;
$$;

-- A finished special stays up for a day, then makes room.
create function private.quest_cards(p_cook uuid, p_today date) returns jsonb
language sql stable set search_path = ''
as $$
  select coalesce(jsonb_agg(private.quest_card(quest, p_cook, p_today)
    order by array_position(array['daily', 'weekly', 'special'], quest.cadence), quest.position), '[]'::jsonb)
  from private.open_quests(p_cook, p_today) as quest
  where not exists (
    select 1 from public.quest_progress
    where user_id = p_cook and quest_id = quest.id and period_key = 'once' and rewarded_at < now() - interval '1 day'
  );
$$;

-- What a visitor sees before signing in: the quests everyone gets.
create function public.quest_list() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select private.quest_cards(null, private.kitchen_today('America/Chicago'));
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
  quest private.quests%rowtype;
begin
  perform private.ensure_rewards(cook_id);
  -- An admin can lower a target to what someone has already done. It pays here, before
  -- the balance is read.
  for quest in
    select open.* from private.open_quests(cook_id, today) as open
    join public.quest_progress as saved on saved.user_id = cook_id and saved.quest_id = open.id
      and saved.period_key = private.quest_period(open.cadence, today)
    where saved.rewarded_at is null and saved.progress >= open.target
  loop
    perform private.pay_quest(cook_id, quest, private.quest_period(quest.cadence, today));
  end loop;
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
    'quests', private.quest_cards(cook_id, today),
    -- Names for the player's Crumb activity, which can be older than the quests above.
    'quest_titles', (
      select coalesce(jsonb_object_agg(id, title), '{}'::jsonb) from private.quests
      where id in (select quest_id from public.quest_progress where user_id = cook_id)
    )
  );
end;
$$;

-- The admin page -----------------------------------------------------------

create function public.admin_quests() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  return jsonb_build_object(
    'quests', (
      select coalesce(jsonb_agg(to_jsonb(quest) || jsonb_build_object(
        'players', (select coalesce(jsonb_agg(user_id), '[]'::jsonb) from private.quest_players where quest_id = quest.id),
        'started', (select count(distinct user_id) from public.quest_progress where quest_id = quest.id),
        'finished', (select count(rewarded_at) from public.quest_progress where quest_id = quest.id)
      ) order by quest.position), '[]'::jsonb)
      from private.quests as quest
    ),
    -- The starter recipes, to show how many of them a goal can be met with.
    'recipes', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', recipe.id, 'title', recipe.title,
        'seconds', (select coalesce(sum(timer_seconds), 0) from public.recipe_steps where recipe_id = recipe.id),
        'ingredients', (select coalesce(jsonb_agg(distinct ingredient_id), '[]'::jsonb)
          from public.recipe_ingredients where recipe_id = recipe.id),
        'flavors', (select coalesce(jsonb_agg(flavor), '[]'::jsonb)
          from unnest(array['sweet', 'savory', 'salty', 'sour', 'spicy', 'umami']) as flavor
          where private.recipe_flavor(recipe.id, flavor) >= 3)
      ) order by recipe.title, recipe.id), '[]'::jsonb)
      from public.recipes as recipe where recipe.user_id is null
    ),
    'ingredients', (
      select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name) order by lower(name), id), '[]'::jsonb)
      from public.ingredients
    )
  );
end;
$$;

-- Adds or replaces a quest, live at once. The page makes the id, so a retry never adds
-- a second one. The shape stays, because progress on one can't count for another.
create function public.admin_save_quest(p_quest jsonb, p_player_ids uuid[]) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  quest private.quests%rowtype;
begin
  perform private.require_admin();
  quest := jsonb_populate_record(null::private.quests, p_quest);
  -- A quest can always be turned off, even after its recipe, box or players are gone.
  if quest.enabled and ((quest.shape = 'recipe-meals' and not exists (
      select 1 from public.recipes where user_id is null and id::text = quest.detail
    )) or (quest.shape = 'ingredient-meals' and not exists (
      select 1 from public.ingredients where id = quest.detail
    ))) then
    raise exception 'invalid_goal' using errcode = '22023';
  end if;
  if quest.enabled and ((quest.reward_cosmetic is not null and not exists (
      select 1 from public.cosmetics where id = quest.reward_cosmetic and not starter
    )) or (quest.reward_crate is not null and not coalesce(private.crate_ready(quest.reward_crate), false))) then
    raise exception 'invalid_reward' using errcode = '22023';
  end if;

  begin
    insert into private.quests (id, shape, target, detail, title, cadence, reward_kind, reward_crumbs,
      reward_cosmetic, reward_crate, everyone, enabled, starts_on, ends_on)
    values (quest.id, quest.shape, quest.target, quest.detail, trim(quest.title), quest.cadence, quest.reward_kind,
      coalesce(quest.reward_crumbs, 0), quest.reward_cosmetic, quest.reward_crate, quest.everyone, quest.enabled,
      quest.starts_on, quest.ends_on)
    on conflict (id) do update set
      target = excluded.target, detail = excluded.detail, title = excluded.title, cadence = excluded.cadence,
      reward_kind = excluded.reward_kind, reward_crumbs = excluded.reward_crumbs,
      reward_cosmetic = excluded.reward_cosmetic, reward_crate = excluded.reward_crate,
      everyone = excluded.everyone, enabled = excluded.enabled,
      starts_on = excluded.starts_on, ends_on = excluded.ends_on
    where quests.shape = excluded.shape;
  exception when check_violation or not_null_violation then
    raise exception 'invalid_quest' using errcode = '22023';
  end;
  if not found then raise exception 'shape_fixed' using errcode = '22023'; end if;

  delete from private.quest_players where quest_id = quest.id;
  if not quest.everyone then
    insert into private.quest_players (quest_id, user_id)
    select quest.id, id from auth.users where id = any(p_player_ids);
    if not found and quest.enabled then raise exception 'no_players' using errcode = '22023'; end if;
  end if;
end;
$$;

-- Only a quest nobody has started. Any other is part of someone's history, so it is
-- turned off instead.
create function public.admin_delete_quest(p_quest_id text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  delete from private.quests where id = p_quest_id;
exception when foreign_key_violation then
  raise exception 'quest_started' using errcode = '22023';
end;
$$;

revoke execute on function private.quest_period(text, date), private.cook_today(uuid), private.open_quests(uuid, date),
  private.pay_quest(uuid, private.quests, text), private.advance_quest(uuid, private.quests, numeric, date),
  private.advance_quests(uuid, text, numeric, date), private.recipe_flavor(uuid, text),
  private.meal_quest_amount(private.quests, uuid, uuid, date, integer),
  private.record_meal_quests(uuid, uuid, date, integer), private.quest_meal_shared(), private.quest_friends_made(),
  private.quest_trade_done(), private.quest_card(private.quests, uuid, date), private.quest_cards(uuid, date),
  public.quest_list(), public.admin_quests(), public.admin_save_quest(jsonb, uuid[]), public.admin_delete_quest(text)
  from public, anon;
grant execute on function public.quest_list() to anon, authenticated;
grant execute on function public.admin_quests(), public.admin_save_quest(jsonb, uuid[]), public.admin_delete_quest(text)
  to authenticated;
