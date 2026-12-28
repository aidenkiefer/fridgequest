create type public.ingredient_category as enum ('produce', 'dairy', 'protein', 'pantry', 'other');
create type public.quantity_unit as enum ('count', 'g', 'ml');
create type public.recipe_source as enum ('personal', 'themealdb', 'original');

create table public.profiles (
  id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text check (length(trim(display_name)) between 1 and 60),
  hairstyle text not null default 'default' check (length(trim(hairstyle)) between 1 and 64),
  apron text not null default 'default' check (length(trim(apron)) between 1 and 64),
  hat text not null default 'default' check (length(trim(hat)) between 1 and 64),
  expression text not null default 'default' check (length(trim(expression)) between 1 and 64),
  onboarded_at timestamptz
);

create table public.ingredients (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (trim(name) <> ''),
  category public.ingredient_category not null,
  icon_key text not null check (trim(icon_key) <> ''),
  default_unit public.quantity_unit not null
);

-- One row per lot: two packages of the same ingredient can expire on different days.
create table public.pantry_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ingredient_id text references public.ingredients(id),
  custom_name text check (length(trim(custom_name)) between 1 and 100),
  custom_category public.ingredient_category,
  quantity numeric(14, 4) not null check (quantity > 0 and quantity <> 'NaN'),
  unit public.quantity_unit not null,
  expires_on date check (isfinite(expires_on)),
  use_count integer not null default 0 check (use_count >= 0),
  constraint catalog_or_custom check (
    (ingredient_id is not null and custom_name is null and custom_category is null)
    or (ingredient_id is null and custom_name is not null)
  )
);
create index pantry_items_by_expiry on public.pantry_items (user_id, expires_on);
create index pantry_items_by_ingredient on public.pantry_items (ingredient_id);

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (trim(title) <> ''),
  source public.recipe_source not null default 'personal',
  source_id text check (trim(source_id) <> ''),
  source_url text check (trim(source_url) <> ''),
  attribution text check (trim(attribution) <> ''),
  image_url text,
  unique (source, source_id),
  constraint personal_or_credited_starter check (
    (source = 'personal' and user_id is not null and source_id is null)
    or (source in ('original', 'themealdb') and user_id is null
      and source_id is not null and attribution is not null
      and (source <> 'themealdb' or source_url is not null))
  )
);
create index recipes_by_user on public.recipes (user_id);

create table public.recipe_ingredients (
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  position integer not null check (position > 0),
  ingredient_id text not null references public.ingredients(id),
  quantity numeric(14, 4) not null check (quantity > 0 and quantity <> 'NaN'),
  unit public.quantity_unit not null,
  raw_measure text,
  primary key (recipe_id, position)
);
create index recipe_ingredients_by_ingredient on public.recipe_ingredients (ingredient_id);

create table public.recipe_steps (
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  position integer not null check (position > 0),
  instruction text not null check (trim(instruction) <> ''),
  timer_seconds integer check (timer_seconds > 0),
  primary key (recipe_id, position)
);

-- Keep a snapshot of the dish name if the recipe is later edited or removed.
create table public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  recipe_id uuid references public.recipes(id) on delete set null,
  title text not null check (trim(title) <> ''),
  photo_path text check (photo_path ~ ('^' || user_id::text || '/[^/]+$')),
  cooked_at timestamptz not null default now()
);
create index meals_by_user on public.meals (user_id, cooked_at desc);
create index meals_by_recipe on public.meals (recipe_id);

create table public.push_subscriptions (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint text not null check (endpoint like 'https://_%'),
  p256dh text not null check (trim(p256dh) <> ''),
  auth text not null check (trim(auth) <> ''),
  primary key (user_id, endpoint)
);

alter table public.profiles enable row level security;
alter table public.ingredients enable row level security;
alter table public.pantry_items enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.recipe_steps enable row level security;
alter table public.meals enable row level security;
alter table public.push_subscriptions enable row level security;

-- Be explicit even on installations with automatic Data API grants.
revoke all on public.profiles, public.ingredients, public.pantry_items, public.recipes,
  public.recipe_ingredients, public.recipe_steps, public.meals, public.push_subscriptions
  from public, anon, authenticated, service_role;
grant select on public.ingredients to authenticated;
grant select, insert, update, delete on public.profiles, public.pantry_items, public.recipes,
  public.recipe_ingredients, public.recipe_steps, public.meals, public.push_subscriptions
  to authenticated;
-- Server-side expiration nudges need to read dated lots and retire stale endpoints.
grant select on public.pantry_items, public.ingredients to service_role;
grant select, delete on public.push_subscriptions to service_role;

create policy own_profile on public.profiles to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy read_catalog on public.ingredients for select to authenticated using (true);

create policy own_lots on public.pantry_items to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
-- Anonymous Auth sessions use the authenticated role if ever enabled.
create policy require_account on public.pantry_items as restrictive to authenticated
  using (((select auth.jwt()) ->> 'is_anonymous') is distinct from 'true');

create policy own_subscriptions on public.push_subscriptions to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy read_recipes on public.recipes for select to authenticated
  using (user_id is null or user_id = (select auth.uid()));
create policy add_recipe on public.recipes for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy edit_recipe on public.recipes for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy remove_recipe on public.recipes for delete to authenticated
  using (user_id = (select auth.uid()));

-- Child reads inherit recipe visibility. Writes must bind to an owned parent,
-- including both the old and new parent when changing recipe_id.
create policy read_requirements on public.recipe_ingredients for select to authenticated
  using (recipe_id in (select id from public.recipes));
create policy add_requirement on public.recipe_ingredients for insert to authenticated
  with check (recipe_id in (select id from public.recipes where user_id = (select auth.uid())));
create policy edit_requirement on public.recipe_ingredients for update to authenticated
  using (recipe_id in (select id from public.recipes where user_id = (select auth.uid())))
  with check (recipe_id in (select id from public.recipes where user_id = (select auth.uid())));
create policy remove_requirement on public.recipe_ingredients for delete to authenticated
  using (recipe_id in (select id from public.recipes where user_id = (select auth.uid())));

create policy read_steps on public.recipe_steps for select to authenticated
  using (recipe_id in (select id from public.recipes));
create policy add_step on public.recipe_steps for insert to authenticated
  with check (recipe_id in (select id from public.recipes where user_id = (select auth.uid())));
create policy edit_step on public.recipe_steps for update to authenticated
  using (recipe_id in (select id from public.recipes where user_id = (select auth.uid())))
  with check (recipe_id in (select id from public.recipes where user_id = (select auth.uid())));
create policy remove_step on public.recipe_steps for delete to authenticated
  using (recipe_id in (select id from public.recipes where user_id = (select auth.uid())));

create policy own_meals on public.meals to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid())
    and (recipe_id is null or recipe_id in (select id from public.recipes)));

insert into storage.buckets (id, name, public, allowed_mime_types)
values ('meal-photos', 'meal-photos', false, array['image/jpeg', 'image/png', 'image/webp']);

create policy own_meal_photos on storage.objects to authenticated
  using (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
