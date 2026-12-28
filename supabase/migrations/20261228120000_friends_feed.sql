-- Mutual friends, friends-only meal posts, and a friends feed.
-- Unposted meals and their photos stay visible only to the cook.

alter table public.profiles
  add column friend_code text
    check (friend_code ~ '^[A-HJ-NP-Z2-9]{8}$');

create unique index profiles_friend_code_key on public.profiles (friend_code);

alter table public.meals
  add column posted_at timestamptz check (posted_at is null or isfinite(posted_at));
create index meals_posted_feed on public.meals (posted_at desc)
  where posted_at is not null;

create type public.friendship_status as enum ('pending', 'accepted');

create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  addressee_id uuid not null references auth.users (id) on delete cascade,
  status public.friendship_status not null default 'pending',
  created_at timestamptz not null default now(),
  constraint friendships_not_self check (requester_id <> addressee_id)
);
create unique index friendships_pair on public.friendships (
  least(requester_id, addressee_id),
  greatest(requester_id, addressee_id)
);
create index friendships_by_addressee on public.friendships (addressee_id, status);
create index friendships_by_requester on public.friendships (requester_id, status);

create function private.new_friend_code() returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  candidate text;
  i integer;
begin
  loop
    candidate := '';
    for i in 1..8 loop
      candidate := candidate || substr(alphabet, 1 + floor(random() * length(alphabet))::integer, 1);
    end loop;
    exit when not exists (
      select 1 from public.profiles where friend_code = candidate
    );
  end loop;
  return candidate;
end;
$$;

create function private.assign_friend_code() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and old.friend_code is not null then
    new.friend_code := old.friend_code;
    return new;
  end if;
  if new.friend_code is null or new.friend_code = '' then
    new.friend_code := private.new_friend_code();
  end if;
  return new;
end;
$$;

create trigger profiles_friend_code
before insert or update on public.profiles
for each row execute function private.assign_friend_code();

update public.profiles
set friend_code = private.new_friend_code()
where friend_code is null;

alter table public.profiles
  alter column friend_code set not null,
  alter column friend_code set default '';

create or replace function private.require_cook() returns uuid
language plpgsql
stable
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

create function private.are_friends(a uuid, b uuid) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.friendships
    where status = 'accepted'
      and (
        (requester_id = a and addressee_id = b)
        or (requester_id = b and addressee_id = a)
      )
  );
$$;

create function private.ensure_friend_code() returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
  code text;
begin
  insert into public.profiles (id) values (cook_id)
  on conflict (id) do nothing;
  select friend_code into strict code from public.profiles where id = cook_id;
  return code;
end;
$$;

create function private.lookup_cook(p_code text)
returns table (id uuid, display_name text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
  normalized text := upper(trim(p_code));
begin
  if normalized is null or normalized !~ '^[A-HJ-NP-Z2-9]{8}$' then
    raise exception 'invalid_friend_code' using errcode = '22023';
  end if;
  return query
    select profiles.id, profiles.display_name
    from public.profiles
    where friend_code = normalized and profiles.id <> cook_id;
end;
$$;

create function private.request_friend(p_code text) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
  other_id uuid;
  existing public.friendships%rowtype;
begin
  select lookup.id into other_id from private.lookup_cook(p_code) as lookup;
  if other_id is null then
    raise exception 'cook_not_found' using errcode = 'P0002';
  end if;

  select * into existing
  from public.friendships
  where least(requester_id, addressee_id) = least(cook_id, other_id)
    and greatest(requester_id, addressee_id) = greatest(cook_id, other_id);

  if found then
    if existing.status = 'accepted' then
      return 'already_friends';
    end if;
    if existing.addressee_id = cook_id then
      update public.friendships set status = 'accepted' where id = existing.id;
      return 'accepted';
    end if;
    return 'pending';
  end if;

  insert into public.friendships (requester_id, addressee_id, status)
  values (cook_id, other_id, 'pending');
  return 'pending';
end;
$$;

create function private.accept_friend(p_friendship_id uuid) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
begin
  update public.friendships
  set status = 'accepted'
  where id = p_friendship_id
    and addressee_id = cook_id
    and status = 'pending';
  if not found then
    raise exception 'request_unavailable' using errcode = '42501';
  end if;
end;
$$;

create function private.decline_friend(p_friendship_id uuid) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
begin
  delete from public.friendships
  where id = p_friendship_id
    and status = 'pending'
    and (requester_id = cook_id or addressee_id = cook_id);
  if not found then
    raise exception 'request_unavailable' using errcode = '42501';
  end if;
end;
$$;

create function private.remove_friend(p_other_id uuid) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
begin
  delete from public.friendships
  where status = 'accepted'
    and (
      (requester_id = cook_id and addressee_id = p_other_id)
      or (requester_id = p_other_id and addressee_id = cook_id)
    );
  if not found then
    raise exception 'friend_unavailable' using errcode = '42501';
  end if;
end;
$$;

create function public.ensure_friend_code() returns text
language sql security invoker set search_path = ''
as $$ select private.ensure_friend_code(); $$;

create function public.lookup_cook(p_code text)
returns table (id uuid, display_name text)
language sql stable security invoker set search_path = ''
as $$ select * from private.lookup_cook(p_code); $$;

create function public.request_friend(p_code text) returns text
language sql security invoker set search_path = ''
as $$ select private.request_friend(p_code); $$;

create function public.accept_friend(p_friendship_id uuid) returns void
language sql security invoker set search_path = ''
as $$ select private.accept_friend(p_friendship_id); $$;

create function public.decline_friend(p_friendship_id uuid) returns void
language sql security invoker set search_path = ''
as $$ select private.decline_friend(p_friendship_id); $$;

create function public.remove_friend(p_other_id uuid) returns void
language sql security invoker set search_path = ''
as $$ select private.remove_friend(p_other_id); $$;

alter table public.friendships enable row level security;

revoke all on public.friendships from public, anon, authenticated, service_role;
grant select on public.friendships to authenticated;

revoke execute on function
  private.new_friend_code(),
  private.assign_friend_code(),
  private.require_cook(),
  private.are_friends(uuid, uuid),
  private.ensure_friend_code(),
  private.lookup_cook(text),
  private.request_friend(text),
  private.accept_friend(uuid),
  private.decline_friend(uuid),
  private.remove_friend(uuid),
  public.ensure_friend_code(),
  public.lookup_cook(text),
  public.request_friend(text),
  public.accept_friend(uuid),
  public.decline_friend(uuid),
  public.remove_friend(uuid)
from public, anon, service_role;

grant execute on function
  private.are_friends(uuid, uuid),
  private.ensure_friend_code(),
  private.lookup_cook(text),
  private.request_friend(text),
  private.accept_friend(uuid),
  private.decline_friend(uuid),
  private.remove_friend(uuid),
  public.ensure_friend_code(),
  public.lookup_cook(text),
  public.request_friend(text),
  public.accept_friend(uuid),
  public.decline_friend(uuid),
  public.remove_friend(uuid)
to authenticated;

drop policy own_profile on public.profiles;
create policy read_profile on public.profiles for select to authenticated
  using (
    id = (select auth.uid())
    or private.are_friends((select auth.uid()), id)
  );
create policy add_profile on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
create policy edit_profile on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
create policy remove_profile on public.profiles for delete to authenticated
  using (id = (select auth.uid()));

drop policy own_meals on public.meals;
create policy read_meals on public.meals for select to authenticated
  using (
    user_id = (select auth.uid())
    or (
      posted_at is not null
      and private.are_friends((select auth.uid()), user_id)
    )
  );
create policy add_meal on public.meals for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (recipe_id is null or recipe_id in (select id from public.recipes))
  );
create policy edit_meal on public.meals for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (recipe_id is null or recipe_id in (select id from public.recipes))
  );
create policy remove_meal on public.meals for delete to authenticated
  using (user_id = (select auth.uid()));

create policy read_friendships on public.friendships for select to authenticated
  using (
    requester_id = (select auth.uid())
    or addressee_id = (select auth.uid())
  );
create policy require_account_friendships on public.friendships as restrictive to authenticated
  using (((select auth.jwt()) ->> 'is_anonymous') is distinct from 'true');

drop policy own_meal_photos on storage.objects;
create policy write_own_meal_photos on storage.objects for insert to authenticated
  with check (
    bucket_id = 'meal-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy update_own_meal_photos on storage.objects for update to authenticated
  using (
    bucket_id = 'meal-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'meal-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy delete_own_meal_photos on storage.objects for delete to authenticated
  using (
    bucket_id = 'meal-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy read_meal_photos on storage.objects for select to authenticated
  using (
    bucket_id = 'meal-photos'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (
        select 1
        from public.meals
        where photo_path = name
          and posted_at is not null
          and private.are_friends((select auth.uid()), user_id)
      )
    )
  );

comment on column public.profiles.friend_code is
  'Shareable code another cook enters to send a mutual friend request.';
comment on column public.meals.posted_at is
  'When set, mutual friends can see this meal and its photo. Null keeps the meal on the private cooking log.';
comment on function public.request_friend(text) is
  'Send a friend request by friend code. A reverse pending request becomes a mutual friendship.';
