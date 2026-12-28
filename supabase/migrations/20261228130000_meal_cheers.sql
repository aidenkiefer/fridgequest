-- Pixel-heart likes, comments, and food stickers on friends-only posted meals.
-- Unposted meals stay off this loop. Visibility follows the posted meal.

create type public.meal_sticker as enum (
  'tomato',
  'egg',
  'chili',
  'cake',
  'dumpling',
  'lemon'
);

create table public.meal_likes (
  meal_id uuid not null references public.meals (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (meal_id, user_id)
);
create index meal_likes_by_user on public.meal_likes (user_id);

create table public.meal_comments (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null references public.meals (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  author_name text not null default 'Chef' check (length(trim(author_name)) between 1 and 60),
  body text not null check (length(trim(body)) between 1 and 280),
  created_at timestamptz not null default now()
);
create index meal_comments_by_meal on public.meal_comments (meal_id, created_at);
create index meal_comments_by_user on public.meal_comments (user_id);

create table public.meal_stickers (
  meal_id uuid not null references public.meals (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  sticker public.meal_sticker not null,
  created_at timestamptz not null default now(),
  primary key (meal_id, user_id)
);
create index meal_stickers_by_user on public.meal_stickers (user_id);

create function private.stamp_meal_comment() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  cook_id uuid := auth.uid();
  cook_name text;
begin
  if cook_id is null or auth.jwt() ->> 'is_anonymous' = 'true' then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  new.user_id := cook_id;
  new.body := trim(new.body);
  select nullif(trim(display_name), '') into cook_name
  from public.profiles
  where id = cook_id;
  new.author_name := coalesce(cook_name, 'Chef');
  return new;
end;
$$;

create trigger meal_comments_stamp
before insert on public.meal_comments
for each row execute function private.stamp_meal_comment();

alter table public.meal_likes enable row level security;
alter table public.meal_comments enable row level security;
alter table public.meal_stickers enable row level security;

revoke all on public.meal_likes, public.meal_comments, public.meal_stickers
  from public, anon, authenticated, service_role;
grant select, insert, delete on public.meal_likes, public.meal_comments to authenticated;
grant select, insert, update, delete on public.meal_stickers to authenticated;

revoke execute on function private.stamp_meal_comment() from public, anon, authenticated, service_role;

-- Meals RLS already limits reads to the cook and, after posting, mutual friends.
create policy read_meal_likes on public.meal_likes for select to authenticated
  using (
    exists (
      select 1
      from public.meals
      where meals.id = meal_id
        and meals.posted_at is not null
    )
  );
create policy add_meal_like on public.meal_likes for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.meals
      where meals.id = meal_id
        and meals.posted_at is not null
    )
  );
create policy remove_meal_like on public.meal_likes for delete to authenticated
  using (user_id = (select auth.uid()));
create policy require_account_meal_likes on public.meal_likes as restrictive to authenticated
  using (((select auth.jwt()) ->> 'is_anonymous') is distinct from 'true');

create policy read_meal_comments on public.meal_comments for select to authenticated
  using (
    exists (
      select 1
      from public.meals
      where meals.id = meal_id
        and meals.posted_at is not null
    )
  );
create policy add_meal_comment on public.meal_comments for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.meals
      where meals.id = meal_id
        and meals.posted_at is not null
    )
  );
create policy remove_meal_comment on public.meal_comments for delete to authenticated
  using (user_id = (select auth.uid()));
create policy require_account_meal_comments on public.meal_comments as restrictive to authenticated
  using (((select auth.jwt()) ->> 'is_anonymous') is distinct from 'true');

create policy read_meal_stickers on public.meal_stickers for select to authenticated
  using (
    exists (
      select 1
      from public.meals
      where meals.id = meal_id
        and meals.posted_at is not null
    )
  );
create policy add_meal_sticker on public.meal_stickers for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.meals
      where meals.id = meal_id
        and meals.posted_at is not null
    )
  );
create policy edit_meal_sticker on public.meal_stickers for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.meals
      where meals.id = meal_id
        and meals.posted_at is not null
    )
  );
create policy remove_meal_sticker on public.meal_stickers for delete to authenticated
  using (user_id = (select auth.uid()));
create policy require_account_meal_stickers on public.meal_stickers as restrictive to authenticated
  using (((select auth.jwt()) ->> 'is_anonymous') is distinct from 'true');

comment on table public.meal_likes is
  'Pixel-heart likes on a posted meal. Visible to the cook and mutual friends while the meal stays posted.';
comment on table public.meal_comments is
  'Comments on a posted meal. Visible to the cook and mutual friends while the meal stays posted.';
comment on table public.meal_stickers is
  'One food sticker reaction per cook on a posted meal. Visible to the cook and mutual friends while the meal stays posted.';
