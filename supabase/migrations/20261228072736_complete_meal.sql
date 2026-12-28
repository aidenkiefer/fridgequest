-- Keep receipts separate from the editable log. Even after a recipe or meal
-- is deleted, retrying an old request must not consume the pantry again.
create schema if not exists private;
create table private.meal_completions (
  user_id uuid not null references auth.users (id) on delete cascade,
  request_id uuid not null,
  recipe_id uuid not null,
  meal_id uuid not null default gen_random_uuid(),
  primary key (user_id, request_id)
);

alter table private.meal_completions enable row level security;
create policy rpc_only on private.meal_completions as restrictive
  using (false) with check (false);
revoke all on private.meal_completions from public, anon, authenticated;

-- Only this operation can write receipts. It must enforce ownership itself
-- because the definer also has access to other cooks' recipes and lots.
create function private.complete_meal(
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
begin
  if cook_id is null or auth.jwt() ->> 'is_anonymous' = 'true' then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if p_recipe_id is null or p_request_id is null then
    raise exception 'recipe_and_request_required' using errcode = '22023';
  end if;

  -- Concurrent retries wait on the unique key. A failed cook rolls back
  -- this reservation along with every lot change, freeing the key for retry.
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

  if not exists (select 1 from pg_timezone_names where name = p_time_zone) then
    raise exception 'invalid_time_zone' using errcode = '22023';
  end if;
  today := (now() at time zone p_time_zone)::date;

  -- Match the cook-now calculation: combine repeated lines in the same
  -- unit. All cooks lock ingredients and then lots in the same order.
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
      select id, quantity from public.pantry_items
      where user_id = cook_id
        and ingredient_id = requirement.ingredient_id
        and unit = requirement.unit
        and (expires_on is null or expires_on >= today)
      order by expires_on nulls last, id
      for update
    loop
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
  return receipt.meal_id;
end;
$$;

create function public.complete_meal(
  p_recipe_id uuid, p_request_id uuid,
  p_time_zone text default 'UTC', p_photo_path text default null
) returns uuid
language sql security invoker
set search_path = ''
as $$
  select private.complete_meal(p_recipe_id, p_request_id, p_time_zone, p_photo_path);
$$;

revoke execute on function private.complete_meal(uuid, uuid, text, text),
  public.complete_meal(uuid, uuid, text, text) from public, anon, service_role;
grant usage on schema private to authenticated;
grant execute on function private.complete_meal(uuid, uuid, text, text),
  public.complete_meal(uuid, uuid, text, text) to authenticated;

comment on function public.complete_meal(uuid, uuid, text, text) is
  'Confirm the listed recipe quantities. Supply the kitchen time zone and reuse the request UUID on retries to receive the original meal UUID.';
