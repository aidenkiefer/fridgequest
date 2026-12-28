-- Share personal recipes with friends, expose recipes used in posted meals,
-- and clone a friend's shared or posted recipe into the personal library.

alter table public.recipes
  add column shared_at timestamptz check (shared_at is null or isfinite(shared_at)),
  add column cloned_from uuid references public.recipes (id) on delete set null;

alter table public.recipes
  add constraint shared_personal_only check (
    shared_at is null or (source = 'personal' and user_id is not null)
  ),
  add constraint cloned_personal_only check (
    cloned_from is null or (source = 'personal' and user_id is not null)
  );

create index recipes_shared_friends on public.recipes (user_id, shared_at desc)
  where shared_at is not null;
create unique index recipes_cloned_from on public.recipes (user_id, cloned_from)
  where cloned_from is not null;

create function private.guard_recipe_share() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    -- A foreign key action sets the origin to null when the source is deleted.
    if new.cloned_from is distinct from old.cloned_from
      and (new.cloned_from is not null or pg_trigger_depth() = 1) then
      raise exception 'cloned_from_locked' using errcode = '42501';
    end if;
    if new.user_id is distinct from old.user_id
      or new.source is distinct from old.source then
      raise exception 'recipe_identity_locked' using errcode = '42501';
    end if;
  end if;

  if tg_op = 'INSERT' and new.cloned_from is not null then
    if new.cloned_from = new.id then
      raise exception 'recipe_unavailable' using errcode = '22023';
    end if;
    if not exists (
      select 1 from public.recipes where id = new.cloned_from
    ) then
      raise exception 'recipe_unavailable' using errcode = '42501';
    end if;
  end if;

  if new.shared_at is not null
    and (new.source is distinct from 'personal' or new.user_id is null) then
    raise exception 'share_personal_only' using errcode = '22023';
  end if;

  return new;
end;
$$;

create trigger recipes_guard_share
before insert or update on public.recipes
for each row execute function private.guard_recipe_share();

-- Read posted meals without re-entering meals RLS, which already looks up recipes.
create function private.recipe_posted_by_owner(p_recipe_id uuid, p_owner uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.meals
    where recipe_id = p_recipe_id
      and user_id = p_owner
      and posted_at is not null
  );
$$;

create function private.recipe_posted_by_friend(p_recipe_id uuid, cook_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.meals
    where recipe_id = p_recipe_id
      and posted_at is not null
      and private.are_friends(cook_id, user_id)
  );
$$;

create function private.recipe_is_cloneable(p_recipe_id uuid, cook_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.recipes as recipe
    where recipe.id = p_recipe_id
      and recipe.user_id is distinct from cook_id
      and (
        (
          recipe.user_id is not null
          and private.are_friends(cook_id, recipe.user_id)
          and (
            recipe.shared_at is not null
            or private.recipe_posted_by_owner(recipe.id, recipe.user_id)
          )
        )
        or (
          recipe.user_id is null
          and private.recipe_posted_by_friend(recipe.id, cook_id)
        )
      )
  );
$$;

create function private.clone_recipe(p_recipe_id uuid) returns uuid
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
    recipe_id, position, ingredient_id, quantity, unit, raw_measure
  )
  select saved_id, position, ingredient_id, quantity, unit, raw_measure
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

create function public.clone_recipe(p_recipe_id uuid) returns uuid
language sql security invoker set search_path = ''
as $$ select private.clone_recipe(p_recipe_id); $$;

revoke execute on function
  private.guard_recipe_share(),
  private.recipe_posted_by_owner(uuid, uuid),
  private.recipe_posted_by_friend(uuid, uuid),
  private.recipe_is_cloneable(uuid, uuid),
  private.clone_recipe(uuid),
  public.clone_recipe(uuid)
from public, anon, service_role;

grant execute on function
  private.recipe_posted_by_owner(uuid, uuid),
  private.recipe_posted_by_friend(uuid, uuid),
  private.clone_recipe(uuid),
  public.clone_recipe(uuid)
to authenticated;

drop policy read_recipes on public.recipes;
create policy read_recipes on public.recipes for select to authenticated
  using (
    user_id is null
    or user_id = (select auth.uid())
    or (
      source = 'personal'
      and user_id is not null
      and private.are_friends((select auth.uid()), user_id)
      and (
        shared_at is not null
        or private.recipe_posted_by_owner(recipes.id, recipes.user_id)
      )
    )
  );

drop policy add_meal on public.meals;
create policy add_meal on public.meals for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (
      recipe_id is null
      or recipe_id in (
        select id from public.recipes
        where user_id is null or user_id = (select auth.uid())
      )
    )
  );
drop policy edit_meal on public.meals;
create policy edit_meal on public.meals for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (
      recipe_id is null
      or recipe_id in (
        select id from public.recipes
        where user_id is null or user_id = (select auth.uid())
      )
    )
  );

comment on column public.recipes.shared_at is
  'When set, mutual friends can read this personal recipe and clone it.';
comment on column public.recipes.cloned_from is
  'Source recipe copied into this personal clone. Null for recipes the cook wrote.';
comment on function public.clone_recipe(uuid) is
  'Copy a friend''s shared or posted recipe into the caller''s personal library.';
