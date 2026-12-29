-- Recipe requirements are exact catalog IDs in a specific unit. Add-on lots
-- can satisfy those requirements. Excluded lots supply no recipe stock.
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
        and recipe_usage in ('ingredient', 'addon_only')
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
    select ingredient_id, unit, sum(quantity) as quantity
    from public.recipe_ingredients
    where recipe_id = p_recipe_id
    group by ingredient_id, unit
    order by ingredient_id, unit
  loop
    select coalesce(sum(quantity), 0) into available
    from public.pantry_items
    where user_id = cook_id
      and ingredient_id = requirement.ingredient_id
      and unit = requirement.unit
      and recipe_usage in ('ingredient', 'addon_only')
      and (expires_on is null or expires_on >= p_today);

    missing := requirement.quantity - available;
    if missing > 0 then
      insert into public.grocery_items (list_id, user_id, ingredient_id, quantity, unit)
      values (owned_list, cook_id, requirement.ingredient_id, missing, requirement.unit)
      on conflict (list_id, ingredient_id, unit) do update
        set quantity = public.grocery_items.quantity + excluded.quantity;
      added := added + 1;
    end if;
  end loop;

  if added = 0 then
    raise exception 'nothing_missing' using errcode = '22023';
  end if;

  insert into public.grocery_recipe_adds (list_id, recipe_id, user_id)
  values (owned_list, p_recipe_id, cook_id);
  return added;
end;
$$;
