-- Cook-along / potluck tags. The cook who logs a meal can tag mutual friends.
-- A tagged meal appears on both cooking logs and counts toward both streaks.

create table public.cook_alongs (
  meal_id uuid not null references public.meals (id) on delete cascade,
  cook_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (meal_id, cook_id)
);
create index cook_alongs_by_cook on public.cook_alongs (cook_id, created_at desc);

create function private.is_cook_along(p_meal_id uuid) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.cook_alongs
    where meal_id = p_meal_id
      and cook_id = (select auth.uid())
  );
$$;

create function private.owns_meal(p_meal_id uuid) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.meals
    where id = p_meal_id
      and user_id = (select auth.uid())
  );
$$;

create function private.tag_cook_along(p_meal_id uuid, p_friend_id uuid) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
begin
  if p_meal_id is null or p_friend_id is null or p_friend_id = cook_id then
    raise exception 'invalid_cook_along' using errcode = '22023';
  end if;
  if not private.owns_meal(p_meal_id) then
    raise exception 'meal_unavailable' using errcode = '42501';
  end if;
  if not private.are_friends(cook_id, p_friend_id) then
    raise exception 'friend_required' using errcode = '42501';
  end if;

  insert into public.cook_alongs (meal_id, cook_id)
  values (p_meal_id, p_friend_id)
  on conflict do nothing;
end;
$$;

create function public.tag_cook_along(p_meal_id uuid, p_friend_id uuid) returns void
language sql
security invoker
set search_path = ''
as $$
  select private.tag_cook_along(p_meal_id, p_friend_id);
$$;

alter table public.cook_alongs enable row level security;

revoke all on public.cook_alongs from public, anon, authenticated, service_role;
grant select on public.cook_alongs to authenticated;

revoke execute on function
  private.is_cook_along(uuid),
  private.owns_meal(uuid),
  private.tag_cook_along(uuid, uuid),
  public.tag_cook_along(uuid, uuid)
from public, anon, service_role;

grant execute on function
  private.is_cook_along(uuid),
  private.owns_meal(uuid),
  private.tag_cook_along(uuid, uuid),
  public.tag_cook_along(uuid, uuid)
to authenticated;

create policy read_cook_alongs on public.cook_alongs for select to authenticated
  using (
    cook_id = (select auth.uid())
    or private.owns_meal(meal_id)
  );
create policy require_account_cook_alongs on public.cook_alongs as restrictive to authenticated
  using (((select auth.jwt()) ->> 'is_anonymous') is distinct from 'true');

drop policy read_meals on public.meals;
create policy read_meals on public.meals for select to authenticated
  using (
    user_id = (select auth.uid())
    or private.is_cook_along(id)
    or (
      posted_at is not null
      and private.are_friends((select auth.uid()), user_id)
    )
  );

drop policy read_meal_photos on storage.objects;
create policy read_meal_photos on storage.objects for select to authenticated
  using (
    bucket_id = 'meal-photos'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (
        select 1
        from public.meals
        where photo_path = name
          and (
            private.is_cook_along(id)
            or (
              posted_at is not null
              and private.are_friends((select auth.uid()), user_id)
            )
          )
      )
    )
  );

comment on table public.cook_alongs is
  'Mutual friends tagged on a completed meal. The meal shows on each tagged cook''s log.';
comment on function public.tag_cook_along(uuid, uuid) is
  'Tag a mutual friend on a meal the caller cooked. Repeat tags are ignored.';
