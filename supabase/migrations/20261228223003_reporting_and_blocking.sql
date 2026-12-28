-- Directional blocks and private reports for friends-visible content.
create table public.cook_blocks (
  blocker_id uuid not null references auth.users (id) on delete cascade,
  blocked_id uuid not null references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index cook_blocks_by_target on public.cook_blocks (blocked_id);

create table public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references auth.users (id) on delete set null,
  reported_cook_id uuid references auth.users (id) on delete set null,
  target_kind text not null check (target_kind in ('profile', 'photo', 'comment')),
  target_id uuid not null,
  reason text not null check (reason in ('harassment', 'privacy', 'spam', 'inappropriate', 'other')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (reporter_id, target_kind, target_id)
);
create index content_reports_by_reported_cook on public.content_reports (reported_cook_id);
create index content_reports_unreviewed on public.content_reports (created_at) where reviewed_at is null;

alter table public.cook_blocks enable row level security;
alter table public.content_reports enable row level security;
revoke all on public.cook_blocks, public.content_reports from public, anon, authenticated, service_role;
grant select, update (reviewed_at) on public.content_reports to service_role;

create function private.cooks_blocked(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.cook_blocks
    where (blocker_id = a and blocked_id = b)
       or (blocker_id = b and blocked_id = a)
  );
$$;

create function private.can_see_cook_activity(p_cook_id uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select not private.cooks_blocked((select auth.uid()), p_cook_id);
$$;

-- Serialize requests and tags with block and unblock for the same pair.
create function private.lock_cook_pair(a uuid, b uuid) returns void
language sql set search_path = ''
as $$
  select pg_advisory_xact_lock(
    hashtextextended(least(a, b)::text || '/' || greatest(a, b)::text, 0)
  );
$$;

-- The FOR loop declares its own counter.
create or replace function private.new_friend_code() returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  candidate text;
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

create or replace function private.are_friends(a uuid, b uuid) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not private.cooks_blocked(a, b) and exists (
    select 1
    from public.friendships
    where status = 'accepted'
      and (
        (requester_id = a and addressee_id = b)
        or (requester_id = b and addressee_id = a)
      )
  );
$$;

create or replace function private.lookup_cook(p_code text)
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
    where friend_code = normalized and profiles.id <> cook_id
      and not private.cooks_blocked(cook_id, profiles.id);
end;
$$;

create or replace function private.request_friend(p_code text) returns text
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

  perform private.lock_cook_pair(cook_id, other_id);
  if private.cooks_blocked(cook_id, other_id) then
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

create or replace function private.tag_cook_along(p_meal_id uuid, p_friend_id uuid) returns void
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
  perform private.lock_cook_pair(cook_id, p_friend_id);
  if not private.are_friends(cook_id, p_friend_id) then
    raise exception 'friend_required' using errcode = '42501';
  end if;

  insert into public.cook_alongs (meal_id, cook_id)
  values (p_meal_id, p_friend_id)
  on conflict do nothing;
end;
$$;

create function private.can_read_posted_meal(p_meal_id uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.meals
    where id = p_meal_id and posted_at is not null
      and (
        user_id = (select auth.uid())
        or private.are_friends((select auth.uid()), user_id)
        or private.is_cook_along(id)
      )
  );
$$;

create function private.block_cook(p_cook_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  viewer uuid := private.require_cook();
  known_name text;
begin
  if p_cook_id is null or p_cook_id = viewer then
    raise exception 'cook_unavailable' using errcode = '42501';
  end if;

  perform private.lock_cook_pair(viewer, p_cook_id);
  if exists (select 1 from public.cook_blocks where blocker_id = viewer and blocked_id = p_cook_id) then
    return;
  end if;

  -- Capture only a name already visible to the blocker, never a hidden profile.
  if private.are_friends(viewer, p_cook_id) then
    select display_name into known_name from public.profiles where id = p_cook_id;
  elsif private.can_see_cook_activity(p_cook_id) then
    select comment.author_name into known_name
    from public.meal_comments as comment
    where comment.user_id = p_cook_id and private.can_read_posted_meal(comment.meal_id)
    order by comment.created_at desc
    limit 1;
  end if;

  if known_name is null and not exists (
    select 1 from public.friendships
    where least(requester_id, addressee_id) = least(viewer, p_cook_id)
      and greatest(requester_id, addressee_id) = greatest(viewer, p_cook_id)
  ) then
    raise exception 'cook_unavailable' using errcode = '42501';
  end if;

  insert into public.cook_blocks (blocker_id, blocked_id, display_name)
  values (viewer, p_cook_id, known_name)
  on conflict do nothing;

  delete from public.friendships
  where least(requester_id, addressee_id) = least(viewer, p_cook_id)
    and greatest(requester_id, addressee_id) = greatest(viewer, p_cook_id);

  -- Remove both directions of explicit photo sharing without deleting any meal.
  delete from public.cook_alongs as tag using public.meals as meal
  where meal.id = tag.meal_id
    and (
      (meal.user_id = viewer and tag.cook_id = p_cook_id)
      or (meal.user_id = p_cook_id and tag.cook_id = viewer)
    );
end;
$$;

create function private.unblock_cook(p_cook_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  viewer uuid := private.require_cook();
begin
  if p_cook_id is null or p_cook_id = viewer then
    raise exception 'cook_unavailable' using errcode = '42501';
  end if;

  perform private.lock_cook_pair(viewer, p_cook_id);
  delete from public.cook_blocks where blocker_id = viewer and blocked_id = p_cook_id;
end;
$$;

create function private.list_blocked_cooks()
returns table (id uuid, display_name text)
language sql stable security definer set search_path = ''
as $$
  select block.blocked_id, block.display_name
  from public.cook_blocks as block
  where block.blocker_id = (select private.require_cook())
  order by block.created_at desc, block.blocked_id;
$$;

-- Existing meal and storage policies already use these friendship and tag helpers.
create or replace function private.is_cook_along(p_meal_id uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.cook_alongs as tag
    join public.meals as meal on meal.id = tag.meal_id
    where tag.meal_id = p_meal_id
      and tag.cook_id = (select auth.uid())
      and private.can_see_cook_activity(meal.user_id)
  );
$$;

alter policy read_cook_alongs on public.cook_alongs
  using (
    (cook_id = (select auth.uid()) and private.is_cook_along(meal_id))
    or (private.owns_meal(meal_id) and private.can_see_cook_activity(cook_id))
  );

-- On a third cook's post, suppress reactions and comments between a blocked pair.
create policy hide_blocked_meal_comments on public.meal_comments as restrictive
  for select to authenticated using (private.can_see_cook_activity(user_id));
create policy hide_blocked_meal_likes on public.meal_likes as restrictive
  for select to authenticated using (private.can_see_cook_activity(user_id));
create policy hide_blocked_meal_stickers on public.meal_stickers as restrictive
  for select to authenticated using (private.can_see_cook_activity(user_id));

create function private.report_content(p_kind text, p_target_id uuid, p_reason text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  viewer uuid := private.require_cook();
  target_owner uuid;
begin
  if p_reason is null or p_reason not in ('harassment', 'privacy', 'spam', 'inappropriate', 'other') then
    raise exception 'invalid_report_reason' using errcode = '22023';
  end if;

  case p_kind
    when 'profile' then
      select profile.id into target_owner from public.profiles as profile
      where profile.id = p_target_id and private.are_friends(viewer, profile.id);
    when 'photo' then
      select meal.user_id into target_owner from public.meals as meal
      where meal.id = p_target_id and meal.photo_path is not null
        and (
          private.is_cook_along(meal.id)
          or (meal.posted_at is not null and private.are_friends(viewer, meal.user_id))
        );
    when 'comment' then
      select comment.user_id into target_owner
      from public.meal_comments as comment
      where comment.id = p_target_id
        and private.can_see_cook_activity(comment.user_id)
        and private.can_read_posted_meal(comment.meal_id);
    else
      raise exception 'invalid_report_kind' using errcode = '22023';
  end case;

  if target_owner is null or target_owner = viewer then
    raise exception 'content_unavailable' using errcode = '42501';
  end if;

  insert into public.content_reports (reporter_id, reported_cook_id, target_kind, target_id, reason)
  values (viewer, target_owner, p_kind, p_target_id, p_reason)
  on conflict (reporter_id, target_kind, target_id) do nothing;
end;
$$;

create function public.block_cook(p_cook_id uuid) returns void
language sql security invoker set search_path = ''
as $$ select private.block_cook(p_cook_id); $$;

create function public.unblock_cook(p_cook_id uuid) returns void
language sql security invoker set search_path = ''
as $$ select private.unblock_cook(p_cook_id); $$;

create function public.list_blocked_cooks() returns table (id uuid, display_name text)
language sql stable security invoker set search_path = ''
as $$ select * from private.list_blocked_cooks(); $$;

create function public.report_content(p_kind text, p_target_id uuid, p_reason text) returns void
language sql security invoker set search_path = ''
as $$ select private.report_content(p_kind, p_target_id, p_reason); $$;

revoke execute on function
  private.cooks_blocked(uuid, uuid), private.can_see_cook_activity(uuid),
  private.lock_cook_pair(uuid, uuid), private.can_read_posted_meal(uuid),
  private.block_cook(uuid), private.unblock_cook(uuid),
  private.list_blocked_cooks(), private.report_content(text, uuid, text),
  public.block_cook(uuid), public.unblock_cook(uuid),
  public.list_blocked_cooks(), public.report_content(text, uuid, text)
from public, anon, authenticated, service_role;

grant execute on function
  private.can_see_cook_activity(uuid), private.block_cook(uuid), private.unblock_cook(uuid),
  private.list_blocked_cooks(), private.report_content(text, uuid, text),
  public.block_cook(uuid), public.unblock_cook(uuid),
  public.list_blocked_cooks(), public.report_content(text, uuid, text)
to authenticated;

comment on table public.content_reports is
  'Private report queue. Target IDs point to profiles, meals with photos, or meal comments. Use reviewed_at to track review.';
comment on column public.meals.posted_at is
  'Mutual friends can see a posted meal and its photo. The cook and explicitly tagged cook-alongs can also see an unposted meal and its photo.';
