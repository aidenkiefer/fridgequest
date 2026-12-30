alter table public.quest_progress alter column progress type numeric(10,2);
alter table public.meals add column meal_kind text not null default 'homemade'
  check (meal_kind in ('homemade', 'ready_meal', 'leftover'));

create table private.reward_calendars (
  user_id uuid primary key references auth.users(id) on delete cascade,
  time_zone text not null
);

-- Capture the cook's browser zone the first time they open the board or log
-- a rewarded meal. A later client request cannot reset their earning window.
create function private.reward_zone(p_cook uuid, p_time_zone text) returns text
language plpgsql set search_path = ''
as $$
declare
  zone text;
begin
  select time_zone into zone from private.reward_calendars where user_id = p_cook;
  if found then return zone; end if;
  perform private.kitchen_today(p_time_zone);
  insert into private.reward_calendars (user_id, time_zone) values (p_cook, p_time_zone)
    on conflict (user_id) do nothing;
  select time_zone into strict zone from private.reward_calendars where user_id = p_cook;
  return zone;
end;
$$;

create function public.crumb_calendar() returns text
language sql stable security definer set search_path = ''
as $$
  select time_zone from private.reward_calendars where user_id = private.require_cook();
$$;

create table private.rewarded_meals (
  meal_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  local_day date not null,
  weight integer not null check (weight in (100, 40, 15))
);
create index rewarded_meals_by_day on private.rewarded_meals (user_id, local_day);

-- An expiring lot counts at most once, even if it supplies several portions.
create table private.rewarded_rescues (
  user_id uuid not null references auth.users(id) on delete cascade,
  lot_id uuid not null,
  primary key (user_id, lot_id)
);

create function private.record_lot_rescue(p_cook uuid, p_lot uuid) returns boolean
language plpgsql set search_path = ''
as $$
begin
  insert into private.rewarded_rescues (user_id, lot_id) values (p_cook, p_lot)
    on conflict do nothing;
  return found;
end;
$$;

create function private.meal_reward_weight(p_kind text) returns integer
language sql immutable set search_path = ''
as $$
  select case p_kind when 'homemade' then 100 when 'ready_meal' then 40 when 'leftover' then 15 end;
$$;

create function private.bump_weighted_quest(
  p_cook_id uuid, p_quest_id text, p_period_key text,
  p_amount numeric, p_target integer, p_reward integer
) returns integer
language plpgsql set search_path = ''
as $$
declare
  progress_row public.quest_progress%rowtype;
begin
  if p_amount <= 0 then return 0; end if;
  insert into public.quest_progress (user_id, quest_id, period_key, progress, target, reward)
  values (p_cook_id, p_quest_id, p_period_key, least(p_amount, p_target), p_target, p_reward)
  on conflict (user_id, quest_id, period_key) do update
    set progress = least(quest_progress.target, quest_progress.progress + p_amount)
  returning * into progress_row;

  if progress_row.progress < progress_row.target or progress_row.rewarded_at is not null then return 0; end if;
  if private.apply_crumb_event(p_cook_id, 'quest', p_quest_id || '/' || p_period_key, progress_row.reward * 100) then
    update public.quest_progress set completed_at = now(), rewarded_at = now()
    where user_id = p_cook_id and quest_id = p_quest_id and period_key = p_period_key;
    return progress_row.reward;
  end if;
  return 0;
end;
$$;

create or replace function private.bump_quest(
  p_cook_id uuid, p_quest_id text, p_period_key text,
  p_amount integer, p_target integer, p_reward integer
) returns integer
language sql security definer set search_path = ''
as $$
  select private.bump_weighted_quest(p_cook_id, p_quest_id, p_period_key, p_amount, p_target, p_reward);
$$;

create function private.record_rewarded_meal(
  p_cook uuid, p_meal_id uuid, p_day date, p_kind text
) returns void
language plpgsql set search_path = ''
as $$
declare
  weight integer := private.meal_reward_weight(p_kind);
  number_today integer;
  streak_days integer := 0;
  day_units integer;
  period text := private.week_key(p_day);
begin
  perform private.ensure_rewards(p_cook);
  perform 1 from public.wallets where user_id = p_cook for update;
  insert into private.rewarded_meals (meal_id, user_id, local_day, weight)
  values (p_meal_id, p_cook, p_day, weight)
  on conflict do nothing;
  if not found then return; end if;

  select count(*) into number_today from private.rewarded_meals
  where user_id = p_cook and local_day = p_day;
  if number_today <= 3 then
    perform private.apply_crumb_event(p_cook, 'meal', p_meal_id::text,
      (array[8, 4, 2])[number_today] * weight);
  end if;

  -- Count a streak day once the cook reaches one homemade-equivalent. Paid
  -- milestones are limited to once each per local ISO week.
  for offset_days in 0..6 loop
    select coalesce(sum(meal.weight), 0) into day_units
    from private.rewarded_meals as meal
    where meal.user_id = p_cook and meal.local_day = p_day - offset_days;
    exit when day_units < 100;
    streak_days := streak_days + 1;
  end loop;
  if streak_days >= 3 then
    perform private.apply_crumb_event(p_cook, 'streak', period || '/3', 800);
  end if;
  if streak_days >= 7 then
    perform private.apply_crumb_event(p_cook, 'streak', period || '/7', 2000);
  end if;
end;
$$;

create function private.reward_meal_post() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  meal private.rewarded_meals%rowtype;
begin
  select * into meal from private.rewarded_meals where meal_id = new.id and user_id = new.user_id;
  if found and meal.local_day = private.kitchen_today((
    select time_zone from private.reward_calendars where user_id = meal.user_id
  )) then
    -- One qualifying post a day. Deleting or reposting does not clear it.
    perform private.apply_crumb_event(meal.user_id, 'post', meal.local_day::text, 3 * meal.weight);
  end if;
  return new;
end;
$$;
create trigger reward_first_meal_post after update of posted_at on public.meals
  for each row when (old.posted_at is null and new.posted_at is not null)
  execute function private.reward_meal_post();

create table private.standalone_meal_receipts (
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  lot_id uuid not null,
  quantity numeric(14,4) not null,
  meal_id uuid not null default gen_random_uuid(),
  primary key (user_id, request_id)
);

create function public.log_standalone_meal(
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
  perform private.bump_weighted_quest(cook, 'cook-meal', reward_day::text, weight, 1, 8);
  perform private.bump_weighted_quest(cook, 'cook-three', private.week_key(reward_day), weight, 3, 16);
  if rescued then
    perform private.bump_weighted_quest(cook, 'rescue-expiring', private.week_key(reward_day), weight, 2, 20);
  end if;
  return saved.meal_id;
end;
$$;

revoke all on private.reward_calendars, private.rewarded_meals, private.rewarded_rescues,
  private.standalone_meal_receipts
  from public, anon, authenticated;
revoke execute on function private.reward_zone(uuid, text), private.meal_reward_weight(text),
  private.record_lot_rescue(uuid, uuid),
  private.bump_weighted_quest(uuid, text, text, numeric, integer, integer),
  private.record_rewarded_meal(uuid, uuid, date, text), private.reward_meal_post(),
  public.crumb_calendar(), public.log_standalone_meal(uuid, numeric, uuid, text) from public, anon;
grant execute on function public.crumb_calendar(), public.log_standalone_meal(uuid, numeric, uuid, text) to authenticated;

create or replace function private.complete_meal(
  p_recipe_id uuid, p_request_id uuid, p_time_zone text, p_photo_path text
) returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  cook_id uuid := auth.uid();
  receipt private.meal_completions%rowtype;
  recipe_title text;
  today date;
  reward_day date;
  requirement record;
  lot record;
  remaining numeric;
  rescued integer := 0;
begin
  if cook_id is null or auth.jwt() ->> 'is_anonymous' = 'true' then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if p_recipe_id is null or p_request_id is null then
    raise exception 'recipe_and_request_required' using errcode = '22023';
  end if;

  insert into private.meal_completions (user_id, request_id, recipe_id)
  values (cook_id, p_request_id, p_recipe_id)
  on conflict do nothing returning * into receipt;

  if not found then
    select * into strict receipt from private.meal_completions
    where user_id = cook_id and request_id = p_request_id;
    if receipt.recipe_id <> p_recipe_id then
      raise exception 'request_id_reused' using errcode = '22023';
    end if;
    return receipt.meal_id;
  end if;

  select title into recipe_title from public.recipes
  where id = p_recipe_id and (user_id is null or user_id = cook_id)
  for share;
  if not found then
    raise exception 'recipe_unavailable' using errcode = '42501';
  end if;

  today := private.kitchen_today(p_time_zone);
  reward_day := private.kitchen_today(private.reward_zone(cook_id, p_time_zone));

  for requirement in
    select ingredient_id, unit, sum(quantity) as quantity
    from (
      select ingredient_id, unit, quantity from public.recipe_ingredients
      where recipe_id = p_recipe_id for share
    ) as lines
    group by ingredient_id, unit
    order by ingredient_id, unit
  loop
    remaining := requirement.quantity;
    for lot in
      select id, quantity, expires_on from public.pantry_items
      where user_id = cook_id
        and ingredient_id = requirement.ingredient_id
        and unit = requirement.unit
        and recipe_usage in ('ingredient', 'addon_only')
        and (expires_on is null or expires_on >= today)
      order by expires_on nulls last, id
      for update
    loop
      if lot.expires_on <= today + 3 and private.record_lot_rescue(cook_id, lot.id) then
        rescued := rescued + 1;
      end if;
      if lot.quantity <= remaining then
        delete from public.pantry_items where user_id = cook_id and id = lot.id;
        remaining := remaining - lot.quantity;
      else
        update public.pantry_items
        set quantity = quantity - remaining, use_count = use_count + 1
        where user_id = cook_id and id = lot.id;
        remaining := 0;
      end if;
      exit when remaining = 0;
    end loop;
    if remaining > 0 then
      raise exception 'insufficient_pantry';
    end if;
  end loop;
  if not found then
    raise exception 'empty_recipe' using errcode = '22023';
  end if;

  insert into public.meals (id, user_id, recipe_id, title, photo_path)
  values (receipt.meal_id, cook_id, p_recipe_id, recipe_title, p_photo_path);

  perform private.record_rewarded_meal(cook_id, receipt.meal_id, reward_day, 'homemade');
  perform private.record_meal_quests(cook_id, p_recipe_id, reward_day, rescued);
  return receipt.meal_id;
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
    'period', p_period_key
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
      private.quest_card(cook_id, 'cook-three', week_key, 3, 16, 'weekly', 'Cook 3 meals this week')
    )
  );
end;
$$;
