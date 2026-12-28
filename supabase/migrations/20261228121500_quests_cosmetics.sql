-- Daily and weekly quests pay crumbs. The weekly shop spends crumbs on
-- aprons, hats, and kitchen backgrounds. Streak payouts can credit the
-- same wallet later without changing this schema.

alter table public.profiles
  add column kitchen_background text not null default 'cream'
    check (length(trim(kitchen_background)) between 1 and 64);

create table public.cosmetics (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  slot text not null check (slot in ('apron', 'hat', 'background')),
  name text not null check (trim(name) <> ''),
  price integer not null check (price >= 0),
  starter boolean not null default false
);

create table public.wallets (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  crumbs integer not null default 0 check (crumbs >= 0)
);

create table public.owned_cosmetics (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  cosmetic_id text not null references public.cosmetics(id),
  acquired_at timestamptz not null default now(),
  primary key (user_id, cosmetic_id)
);
create index owned_cosmetics_by_cosmetic on public.owned_cosmetics (cosmetic_id);

create table public.quest_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  quest_id text not null check (quest_id in ('cook-meal', 'quick-meal', 'rescue-expiring', 'cook-three')),
  period_key text not null check (period_key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' or period_key ~ '^[0-9]{4}-W[0-9]{2}$'),
  progress integer not null default 0 check (progress >= 0),
  target integer not null check (target > 0),
  reward integer not null check (reward > 0),
  completed_at timestamptz,
  rewarded_at timestamptz,
  primary key (user_id, quest_id, period_key)
);

insert into public.cosmetics (id, slot, name, price, starter) values
  ('white', 'apron', 'White apron', 0, true),
  ('strawberry', 'apron', 'Strawberry apron', 12, false),
  ('mint', 'apron', 'Mint apron', 12, false),
  ('gingham', 'apron', 'Gingham apron', 12, false),
  ('cocoa', 'apron', 'Cocoa apron', 12, false),
  ('toque', 'hat', 'White chef hat', 0, true),
  ('berry', 'hat', 'Berry chef hat', 12, false),
  ('mint-toque', 'hat', 'Mint chef hat', 12, false),
  ('baker', 'hat', 'Baker cap', 12, false),
  ('bandana', 'hat', 'Kitchen bandana', 12, false),
  ('cream', 'background', 'Cream kitchen', 0, true),
  ('butter-tile', 'background', 'Butter tile', 16, false),
  ('mint-check', 'background', 'Mint check', 16, false),
  ('berry-kitchen', 'background', 'Berry kitchen', 16, false),
  ('night-pantry', 'background', 'Night pantry', 16, false);

alter table public.cosmetics enable row level security;
alter table public.wallets enable row level security;
alter table public.owned_cosmetics enable row level security;
alter table public.quest_progress enable row level security;

revoke all on public.cosmetics, public.wallets, public.owned_cosmetics, public.quest_progress
  from public, anon, authenticated, service_role;
grant select on public.cosmetics to authenticated;
grant select on public.wallets, public.owned_cosmetics, public.quest_progress to authenticated;

create policy read_cosmetics on public.cosmetics for select to authenticated using (true);
create policy own_wallet on public.wallets for select to authenticated
  using (user_id = (select auth.uid()));
create policy own_cosmetics on public.owned_cosmetics for select to authenticated
  using (user_id = (select auth.uid()));
create policy own_quests on public.quest_progress for select to authenticated
  using (user_id = (select auth.uid()));

create function private.require_cook() returns uuid
language plpgsql stable security definer
set search_path = ''
as $$
declare
  cook_id uuid := auth.uid();
begin
  if cook_id is null or auth.jwt() ->> 'is_anonymous' = 'true' then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  return cook_id;
end;
$$;

create function private.kitchen_today(p_time_zone text) returns date
language plpgsql stable
set search_path = ''
as $$
begin
  if p_time_zone is null or not exists (
    select 1 from pg_timezone_names where name = p_time_zone
  ) then
    raise exception 'invalid_time_zone' using errcode = '22023';
  end if;
  return (now() at time zone p_time_zone)::date;
end;
$$;

create function private.week_key(p_day date) returns text
language sql immutable
set search_path = ''
as $$
  select to_char(p_day, 'IYYY-"W"IW');
$$;

create function private.shop_week_start(p_day date) returns date
language sql immutable
set search_path = ''
as $$
  select p_day - ((extract(isodow from p_day)::integer + 6) % 7);
$$;

create function private.ensure_rewards(p_cook_id uuid) returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.wallets (user_id) values (p_cook_id)
  on conflict (user_id) do nothing;
  insert into public.owned_cosmetics (user_id, cosmetic_id)
  select p_cook_id, id from public.cosmetics where starter
  on conflict do nothing;
end;
$$;

create function private.shop_pick(p_slot text, p_week_no integer, p_offset integer)
returns text
language sql stable
set search_path = ''
as $$
  select id from (
    select id,
      row_number() over (order by id) as slot_rank,
      count(*) over () as slot_count
    from public.cosmetics
    where slot = p_slot and not starter
  ) ranked
  where slot_rank = ((p_week_no + p_offset) % slot_count) + 1;
$$;

create function private.shop_stock(p_week_start date) returns text[]
language plpgsql stable
set search_path = ''
as $$
declare
  week_no integer := extract(week from p_week_start)::integer;
begin
  -- Four weekly offers: one of each slot, plus a second apron.
  return array[
    private.shop_pick('apron', week_no, 0),
    private.shop_pick('hat', week_no, 1),
    private.shop_pick('background', week_no, 2),
    private.shop_pick('apron', week_no, 1)
  ];
end;
$$;

create function private.bump_quest(
  p_cook_id uuid,
  p_quest_id text,
  p_period_key text,
  p_amount integer,
  p_target integer,
  p_reward integer
) returns integer
language plpgsql security definer
set search_path = ''
as $$
declare
  row public.quest_progress%rowtype;
  earned integer := 0;
begin
  if p_amount <= 0 then
    return 0;
  end if;

  insert into public.quest_progress (
    user_id, quest_id, period_key, progress, target, reward
  ) values (
    p_cook_id, p_quest_id, p_period_key, least(p_amount, p_target), p_target, p_reward
  )
  on conflict (user_id, quest_id, period_key) do update
    set progress = least(public.quest_progress.target, public.quest_progress.progress + p_amount)
  returning * into row;

  if row.progress >= row.target and row.rewarded_at is null then
    update public.quest_progress
      set completed_at = coalesce(completed_at, now()),
          rewarded_at = now()
      where user_id = p_cook_id
        and quest_id = p_quest_id
        and period_key = p_period_key
        and rewarded_at is null
      returning reward into earned;
    if earned is not null then
      update public.wallets
        set crumbs = crumbs + earned
        where user_id = p_cook_id;
      return earned;
    end if;
  end if;
  return 0;
end;
$$;

create function private.record_meal_quests(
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

  return earned;
end;
$$;

-- Replace meal completion so a successful cook also advances quests.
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
        and (expires_on is null or expires_on >= today)
      order by expires_on nulls last, id
      for update
    loop
      if lot.expires_on is not null and lot.expires_on <= today + 3 then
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

  perform private.record_meal_quests(cook_id, p_recipe_id, today, rescued);
  return receipt.meal_id;
end;
$$;

create function public.quest_board(p_time_zone text default 'UTC')
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
  today date := private.kitchen_today(p_time_zone);
  day_key text := to_char(today, 'YYYY-MM-DD');
  week_key text := private.week_key(today);
  week_start date := private.shop_week_start((now() at time zone 'UTC')::date);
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
    'owned', to_jsonb(owned),
    'equipped', equipped,
    'shop', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', cosmetics.id,
        'slot', cosmetics.slot,
        'name', cosmetics.name,
        'price', cosmetics.price,
        'owned', cosmetics.id = any(owned)
      ) order by cosmetics.slot, cosmetics.id), '[]'::jsonb)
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

create function private.quest_card(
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
    'progress', coalesce(progress.progress, 0),
    'complete', coalesce(progress.progress, 0) >= p_target,
    'period', p_period_key
  )
  from (select 1) as dummy
  left join public.quest_progress as progress
    on progress.user_id = p_cook_id
   and progress.quest_id = p_quest_id
   and progress.period_key = p_period_key;
$$;

create function public.buy_cosmetic(p_cosmetic_id text)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
  item public.cosmetics%rowtype;
  today date := (now() at time zone 'UTC')::date;
  stock text[] := private.shop_stock(private.shop_week_start(today));
  crumbs integer;
begin
  perform private.ensure_rewards(cook_id);
  select * into item from public.cosmetics where id = p_cosmetic_id;
  if not found then
    raise exception 'cosmetic_unavailable' using errcode = '22023';
  end if;
  if item.starter then
    raise exception 'already_owned' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.owned_cosmetics
    where user_id = cook_id and cosmetic_id = item.id
  ) then
    raise exception 'already_owned' using errcode = '22023';
  end if;
  if not (item.id = any(stock)) then
    raise exception 'not_in_shop' using errcode = '22023';
  end if;

  update public.wallets
    set crumbs = wallets.crumbs - item.price
    where user_id = cook_id and wallets.crumbs >= item.price
    returning wallets.crumbs into crumbs;
  if crumbs is null then
    raise exception 'not_enough_crumbs' using errcode = '22023';
  end if;

  insert into public.owned_cosmetics (user_id, cosmetic_id)
  values (cook_id, item.id);

  return jsonb_build_object('id', item.id, 'crumbs', crumbs);
end;
$$;

create function public.equip_cosmetics(
  p_apron text, p_hat text, p_background text
) returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
begin
  perform private.ensure_rewards(cook_id);
  if not exists (
    select 1 from public.cosmetics
    where id = p_apron and slot = 'apron'
  ) or not exists (
    select 1 from public.owned_cosmetics
    where user_id = cook_id and cosmetic_id = p_apron
  ) then
    raise exception 'apron_locked' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.cosmetics
    where id = p_hat and slot = 'hat'
  ) or not exists (
    select 1 from public.owned_cosmetics
    where user_id = cook_id and cosmetic_id = p_hat
  ) then
    raise exception 'hat_locked' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.cosmetics
    where id = p_background and slot = 'background'
  ) or not exists (
    select 1 from public.owned_cosmetics
    where user_id = cook_id and cosmetic_id = p_background
  ) then
    raise exception 'background_locked' using errcode = '42501';
  end if;

  insert into public.profiles (id, apron, hat, kitchen_background)
  values (cook_id, p_apron, p_hat, p_background)
  on conflict (id) do update
    set apron = excluded.apron,
        hat = excluded.hat,
        kitchen_background = excluded.kitchen_background;

  return jsonb_build_object(
    'apron', p_apron, 'hat', p_hat, 'background', p_background
  );
end;
$$;

revoke execute on function
  private.require_cook(),
  private.kitchen_today(text),
  private.week_key(date),
  private.shop_week_start(date),
  private.ensure_rewards(uuid),
  private.shop_pick(text, integer, integer),
  private.shop_stock(date),
  private.bump_quest(uuid, text, text, integer, integer, integer),
  private.record_meal_quests(uuid, uuid, date, integer),
  private.quest_card(uuid, text, text, integer, integer, text, text)
  from public, anon, authenticated, service_role;

revoke execute on function
  public.quest_board(text),
  public.buy_cosmetic(text),
  public.equip_cosmetics(text, text, text)
  from public, anon, service_role;
grant execute on function
  public.quest_board(text),
  public.buy_cosmetic(text),
  public.equip_cosmetics(text, text, text)
  to authenticated;

comment on function public.quest_board(text) is
  'Daily and weekly quests, crumb balance, owned cosmetics, and this week’s shop stock.';
comment on function public.buy_cosmetic(text) is
  'Spend crumbs on a cosmetic currently in the weekly shop. Owned cosmetics stay after rotation.';
comment on function public.equip_cosmetics(text, text, text) is
  'Wear an owned apron, hat, and kitchen background.';

-- Appearance saves keep writing the chef look. Clothes change only through equip_cosmetics.
revoke insert, update on public.profiles from authenticated;
grant insert (
  id, display_name, hairstyle, expression, onboarded_at,
  presentation, skin_color, hair_color, eye_color, name_color, personality
) on public.profiles to authenticated;
grant update (
  id, display_name, hairstyle, expression, onboarded_at,
  presentation, skin_color, hair_color, eye_color, name_color, personality
) on public.profiles to authenticated;
