-- One grocery list per cook. Checked rows leave the list and become pantry lots.
create table public.grocery_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid() references auth.users(id) on delete cascade,
  share_token text unique check (share_token is null or share_token ~ '^[a-f0-9]{64}$')
);

create table public.grocery_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.grocery_lists(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ingredient_id text not null references public.ingredients(id),
  quantity numeric(14, 4) not null check (quantity > 0 and quantity <> 'NaN'),
  unit public.quantity_unit not null,
  unique (list_id, ingredient_id, unit)
);
create index grocery_items_by_user on public.grocery_items (user_id);
create index grocery_items_by_list on public.grocery_items (list_id);
create index grocery_items_by_ingredient on public.grocery_items (ingredient_id);

-- Remember which recipes already contributed missing amounts, so a second tap
-- does not inflate the list.
create table public.grocery_recipe_adds (
  list_id uuid not null references public.grocery_lists(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  primary key (list_id, recipe_id)
);
create index grocery_recipe_adds_by_user on public.grocery_recipe_adds (user_id);
create index grocery_recipe_adds_by_recipe on public.grocery_recipe_adds (recipe_id);

alter table public.grocery_lists enable row level security;
alter table public.grocery_items enable row level security;
alter table public.grocery_recipe_adds enable row level security;

revoke all on public.grocery_lists, public.grocery_items, public.grocery_recipe_adds
  from public, anon, authenticated, service_role;
grant select, insert, update, delete on public.grocery_lists, public.grocery_items
  to authenticated;
grant select, insert, delete on public.grocery_recipe_adds to authenticated;

create policy own_grocery_list on public.grocery_lists to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy require_account_list on public.grocery_lists as restrictive to authenticated
  using (((select auth.jwt()) ->> 'is_anonymous') is distinct from 'true');

create policy own_grocery_items on public.grocery_items to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy require_account_items on public.grocery_items as restrictive to authenticated
  using (((select auth.jwt()) ->> 'is_anonymous') is distinct from 'true');

create policy own_grocery_adds on public.grocery_recipe_adds to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy require_account_adds on public.grocery_recipe_adds as restrictive to authenticated
  using (((select auth.jwt()) ->> 'is_anonymous') is distinct from 'true');

create schema if not exists private;

create function private.clear_grocery_adds_when_empty() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.grocery_items where list_id = old.list_id
  ) then
    delete from public.grocery_recipe_adds where list_id = old.list_id;
  end if;
  return old;
end;
$$;

create trigger grocery_items_clear_adds
after delete on public.grocery_items
for each row execute function private.clear_grocery_adds_when_empty();

create function private.require_cook() returns uuid
language plpgsql stable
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

create function private.ensure_grocery_list() returns uuid
language plpgsql
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
  list_id uuid;
begin
  insert into public.grocery_lists (user_id) values (cook_id)
  on conflict (user_id) do update set user_id = excluded.user_id
  returning id into list_id;
  return list_id;
end;
$$;

create function private.add_recipe_missing_to_grocery(p_recipe_id uuid, p_today date)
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

create function private.stock_grocery_item(p_item_id uuid) returns uuid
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

  insert into public.pantry_items (user_id, ingredient_id, quantity, unit)
  values (cook_id, item.ingredient_id, item.quantity, item.unit)
  returning id into lot_id;

  delete from public.grocery_items where id = item.id and user_id = cook_id;
  return lot_id;
end;
$$;

create function private.create_grocery_share() returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
  list_id uuid;
  token text;
begin
  list_id := private.ensure_grocery_list();
  select share_token into token from public.grocery_lists
  where id = list_id and user_id = cook_id
  for update;
  if token is null then
    token := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
    update public.grocery_lists set share_token = token
    where id = list_id and user_id = cook_id;
  end if;
  return token;
end;
$$;

create function private.shared_grocery_list_exists(p_token text) returns boolean
language sql stable security definer
set search_path = ''
as $$
  select p_token ~ '^[a-f0-9]{64}$'
    and exists (select 1 from public.grocery_lists where share_token = p_token);
$$;

create function private.read_shared_grocery_list(p_token text)
returns table (name text, quantity numeric, unit public.quantity_unit)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  if p_token is null or p_token !~ '^[a-f0-9]{64}$' then
    return;
  end if;
  return query
    select ingredients.name, grocery_items.quantity, grocery_items.unit
    from public.grocery_lists
    join public.grocery_items on grocery_items.list_id = grocery_lists.id
    join public.ingredients on ingredients.id = grocery_items.ingredient_id
    where grocery_lists.share_token = p_token
    order by ingredients.name, grocery_items.unit;
end;
$$;

create function public.add_recipe_missing_to_grocery(p_recipe_id uuid, p_today date)
returns integer
language sql security invoker
set search_path = ''
as $$
  select private.add_recipe_missing_to_grocery(p_recipe_id, p_today);
$$;

create function public.stock_grocery_item(p_item_id uuid) returns uuid
language sql security invoker
set search_path = ''
as $$
  select private.stock_grocery_item(p_item_id);
$$;

create function public.create_grocery_share() returns text
language sql security invoker
set search_path = ''
as $$
  select private.create_grocery_share();
$$;

create function public.shared_grocery_list_exists(p_token text) returns boolean
language sql stable security invoker
set search_path = ''
as $$
  select private.shared_grocery_list_exists(p_token);
$$;

create function public.read_shared_grocery_list(p_token text)
returns table (name text, quantity numeric, unit public.quantity_unit)
language sql stable security invoker
set search_path = ''
as $$
  select * from private.read_shared_grocery_list(p_token);
$$;

revoke execute on function private.clear_grocery_adds_when_empty(),
  private.require_cook(),
  private.ensure_grocery_list(),
  private.add_recipe_missing_to_grocery(uuid, date),
  private.stock_grocery_item(uuid),
  private.create_grocery_share(),
  private.shared_grocery_list_exists(text),
  private.read_shared_grocery_list(text),
  public.add_recipe_missing_to_grocery(uuid, date),
  public.stock_grocery_item(uuid),
  public.create_grocery_share(),
  public.shared_grocery_list_exists(text),
  public.read_shared_grocery_list(text)
  from public, anon, authenticated, service_role;

grant usage on schema private to authenticated, anon;
grant execute on function private.require_cook(),
  private.ensure_grocery_list(),
  private.add_recipe_missing_to_grocery(uuid, date),
  private.stock_grocery_item(uuid),
  private.create_grocery_share(),
  public.add_recipe_missing_to_grocery(uuid, date),
  public.stock_grocery_item(uuid),
  public.create_grocery_share()
  to authenticated;
grant execute on function private.shared_grocery_list_exists(text),
  private.read_shared_grocery_list(text),
  public.shared_grocery_list_exists(text),
  public.read_shared_grocery_list(text)
  to anon, authenticated;

comment on function public.add_recipe_missing_to_grocery(uuid, date) is
  'Add the signed-in cook''s missing recipe amounts to their grocery list. Pass the kitchen local date.';
comment on function public.stock_grocery_item(uuid) is
  'Move one grocery item into the pantry as a new lot and remove it from the list.';
comment on function public.create_grocery_share() is
  'Return a stable share token for the signed-in cook''s grocery list.';
comment on function public.read_shared_grocery_list(text) is
  'Read a shared grocery list by token. Returns names and amounts only.';
