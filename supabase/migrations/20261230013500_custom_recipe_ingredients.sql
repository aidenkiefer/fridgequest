-- Keep catalog lines and their existing foreign keys and unique constraint.
-- Generate the same identity for recipes, grocery rows, and existing pantry lots.
create function private.clean_custom_ingredient_name(p_name text) returns text
language sql immutable strict set search_path = ''
as $$
  select btrim(regexp_replace(p_name, '[[:space:]]+', ' ', 'g'));
$$;

create function private.custom_ingredient_key(p_name text) returns text
language sql immutable strict set search_path = ''
as $$
  select lower(private.clean_custom_ingredient_name(p_name));
$$;

revoke execute on function private.clean_custom_ingredient_name(text),
  private.custom_ingredient_key(text) from public;
grant execute on function private.clean_custom_ingredient_name(text),
  private.custom_ingredient_key(text) to authenticated, service_role;

alter table public.recipe_ingredients
  alter column ingredient_id drop not null,
  add column custom_name text,
  add column custom_name_key text generated always as
    (private.custom_ingredient_key(custom_name)) stored,
  add constraint catalog_or_custom check (
    (ingredient_id is not null and custom_name is null)
    or (ingredient_id is null and custom_name is not null
      and length(custom_name) <= 100 and custom_name_key <> '')
  );

alter table public.grocery_items
  alter column ingredient_id drop not null,
  add column custom_name text,
  add column custom_name_key text generated always as
    (private.custom_ingredient_key(custom_name)) stored,
  add constraint catalog_or_custom check (
    (ingredient_id is not null and custom_name is null)
    or (ingredient_id is null and custom_name is not null
      and length(custom_name) <= 100 and custom_name_key <> '')
  ),
  add constraint grocery_items_list_custom_name_unit_key unique (list_id, custom_name_key, unit);

alter table public.pantry_items
  add column custom_name_key text generated always as
    (private.custom_ingredient_key(custom_name)) stored;

create index pantry_items_by_custom_name on public.pantry_items (user_id, custom_name_key, unit)
where ingredient_id is null;

-- Direct writes must target the caller’s list as well as the caller’s row.
alter policy own_grocery_items on public.grocery_items
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.grocery_lists where id = grocery_items.list_id)
  );

create or replace function public.save_personal_recipe(
  p_title text, p_ingredients jsonb, p_steps jsonb, p_recipe_id uuid default null
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_id uuid;
begin
  if auth.uid() is null or auth.jwt() ->> 'is_anonymous' = 'true' then
    raise exception 'Sign in to save a recipe' using errcode = '42501';
  end if;

  if coalesce(jsonb_array_length(p_ingredients), 0) not between 1 and 100
    or coalesce(jsonb_array_length(p_steps), 0) not between 1 and 100 then
    raise exception 'Expected 1–100 ingredients and steps' using errcode = '22023';
  end if;

  if p_recipe_id is null then
    insert into public.recipes (title) values (trim(p_title)) returning id into saved_id;
  else
    -- The update locks the parent before any children are replaced.
    update public.recipes set title = trim(p_title)
    where id = p_recipe_id and user_id = auth.uid() and source = 'personal'
    returning id into saved_id;
    if not found then
      raise exception 'Recipe unavailable' using errcode = '42501';
    end if;
    delete from public.recipe_ingredients where recipe_id = saved_id;
    delete from public.recipe_steps where recipe_id = saved_id;
  end if;

  -- The line constraint enforces exactly one ingredient identity.
  insert into public.recipe_ingredients (recipe_id, position, ingredient_id, custom_name, quantity, unit)
  select saved_id, ordinality, item ->> 'ingredient_id',
    private.clean_custom_ingredient_name(item ->> 'custom_name'), (item ->> 'quantity')::numeric,
    (item ->> 'unit')::public.quantity_unit
  from jsonb_array_elements(p_ingredients) with ordinality as ingredients(item, ordinality);

  insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
  select saved_id, ordinality, trim(step ->> 'instruction'), (step ->> 'timer_seconds')::integer
  from jsonb_array_elements(p_steps) with ordinality as steps(step, ordinality);

  return saved_id;
end;
$$;

create or replace function private.clone_recipe(p_recipe_id uuid) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
  source public.recipes%rowtype;
  saved_id uuid;
begin
  if p_recipe_id is null then
    raise exception 'recipe_unavailable' using errcode = '22023';
  end if;
  if not private.recipe_is_cloneable(p_recipe_id, cook_id) then
    raise exception 'recipe_unavailable' using errcode = '42501';
  end if;

  select * into strict source from public.recipes where id = p_recipe_id;

  insert into public.recipes (
    user_id, title, source, source_url, attribution, image_url, cloned_from
  ) values (
    cook_id, source.title, 'personal', source.source_url, source.attribution,
    source.image_url, source.id
  )
  on conflict (user_id, cloned_from) where cloned_from is not null do nothing
  returning id into saved_id;

  if saved_id is null then
    select id into strict saved_id
    from public.recipes
    where user_id = cook_id and cloned_from = p_recipe_id;
    return saved_id;
  end if;

  insert into public.recipe_ingredients (
    recipe_id, position, ingredient_id, custom_name, quantity, unit, raw_measure
  )
  select saved_id, position, ingredient_id, custom_name, quantity, unit, raw_measure
  from public.recipe_ingredients
  where recipe_id = source.id
  order by position;

  insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
  select saved_id, position, instruction, timer_seconds
  from public.recipe_steps
  where recipe_id = source.id
  order by position;

  if not exists (
    select 1 from public.recipe_ingredients where recipe_id = saved_id
  ) or not exists (
    select 1 from public.recipe_steps where recipe_id = saved_id
  ) then
    raise exception 'recipe_unavailable' using errcode = '22023';
  end if;

  return saved_id;
end;
$$;

-- Includes the weighted meal rewards from 20261230012000. An undated lot must not
-- use up its one rescue credit.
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
    select ingredient_id, custom_name_key, unit, sum(quantity) as quantity
    from (
      select ingredient_id, custom_name_key, unit, quantity from public.recipe_ingredients
      where recipe_id = p_recipe_id for share
    ) as lines
    group by ingredient_id, custom_name_key, unit
    order by ingredient_id, custom_name_key, unit
  loop
    remaining := requirement.quantity;
    for lot in
      select id, quantity, expires_on from public.pantry_items
      where user_id = cook_id
        and (
          ingredient_id = requirement.ingredient_id
          or (requirement.ingredient_id is null and ingredient_id is null
            and custom_name_key = requirement.custom_name_key)
        )
        and unit = requirement.unit
        and recipe_usage in ('ingredient', 'addon_only')
        and (expires_on is null or expires_on >= today)
      order by expires_on nulls last, id
      for update
    loop
      if lot.expires_on is not null and lot.expires_on <= today + 3
        and private.record_lot_rescue(cook_id, lot.id) then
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

create or replace function private.add_recipe_missing_to_grocery(p_recipe_id uuid, p_today date)
returns integer
language plpgsql security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
  owned_list uuid;
  added integer := 0;
  requirement record;
  available numeric;
  missing numeric;
begin
  if p_recipe_id is null or p_today is null or not isfinite(p_today) then
    raise exception 'recipe_and_date_required' using errcode = '22023';
  end if;

  if not exists (
    select 1 from public.recipes
    where id = p_recipe_id and (user_id is null or user_id = cook_id)
  ) then
    raise exception 'recipe_unavailable' using errcode = '42501';
  end if;

  owned_list := private.ensure_grocery_list();

  if exists (
    select 1 from public.grocery_recipe_adds
    where grocery_recipe_adds.list_id = owned_list
      and grocery_recipe_adds.recipe_id = p_recipe_id
  ) then
    raise exception 'already_on_list' using errcode = '23505';
  end if;

  for requirement in
    select ingredient_id, custom_name_key, unit, sum(quantity) as quantity,
      (array_agg(custom_name order by position))[1] as custom_name
    from public.recipe_ingredients
    where recipe_id = p_recipe_id
    group by ingredient_id, custom_name_key, unit
    order by ingredient_id, custom_name_key, unit
  loop
    select coalesce(sum(quantity), 0) into available
    from public.pantry_items
    where user_id = cook_id
      and (
        ingredient_id = requirement.ingredient_id
        or (requirement.ingredient_id is null and ingredient_id is null
          and custom_name_key = requirement.custom_name_key)
      )
      and unit = requirement.unit
      and recipe_usage in ('ingredient', 'addon_only')
      and (expires_on is null or expires_on >= p_today);

    missing := requirement.quantity - available;
    if missing <= 0 then
      continue;
    end if;

    if requirement.ingredient_id is not null then
      insert into public.grocery_items (list_id, user_id, ingredient_id, quantity, unit)
      values (owned_list, cook_id, requirement.ingredient_id, missing, requirement.unit)
      on conflict (list_id, ingredient_id, unit) do update
        set quantity = public.grocery_items.quantity + excluded.quantity;
    else
      insert into public.grocery_items (list_id, user_id, custom_name, quantity, unit)
      values (owned_list, cook_id, requirement.custom_name, missing, requirement.unit)
      on conflict (list_id, custom_name_key, unit) do update
        set quantity = public.grocery_items.quantity + excluded.quantity;
    end if;
    added := added + 1;
  end loop;

  if added = 0 then
    raise exception 'nothing_missing' using errcode = '22023';
  end if;

  insert into public.grocery_recipe_adds (list_id, recipe_id, user_id)
  values (owned_list, p_recipe_id, cook_id);
  return added;
end;
$$;

create or replace function private.stock_grocery_item(p_item_id uuid) returns uuid
language plpgsql security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
  item public.grocery_items%rowtype;
  lot_id uuid;
begin
  if p_item_id is null then
    raise exception 'item_required' using errcode = '22023';
  end if;

  select * into item from public.grocery_items
  where id = p_item_id and user_id = cook_id
  for update;
  if not found then
    raise exception 'item_unavailable' using errcode = '42501';
  end if;

  insert into public.pantry_items (user_id, ingredient_id, custom_name, quantity, unit)
  values (cook_id, item.ingredient_id, item.custom_name, item.quantity, item.unit)
  returning id into lot_id;

  delete from public.grocery_items where id = item.id and user_id = cook_id;
  return lot_id;
end;
$$;

create or replace function private.read_shared_grocery_list(p_token text)
returns table (name text, quantity numeric, unit public.quantity_unit)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  if p_token is null or p_token !~ '^[a-f0-9]{64}$' then
    return;
  end if;
  return query
    select coalesce(ingredients.name, grocery_items.custom_name),
      grocery_items.quantity, grocery_items.unit
    from public.grocery_lists
    join public.grocery_items on grocery_items.list_id = grocery_lists.id
    left join public.ingredients on ingredients.id = grocery_items.ingredient_id
    where grocery_lists.share_token = p_token
    order by 1, grocery_items.unit;
end;
$$;
