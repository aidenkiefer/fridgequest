-- Local-day expiration nudges need the cook's time zone on each subscription.
alter table public.push_subscriptions
  add column time_zone text not null default 'UTC'
  check (time_zone ~ '^[A-Za-z0-9_+\-/]{1,64}$');

-- One nudge per pantry lot per local calendar day.
create table public.expiration_nudges (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  pantry_item_id uuid not null references public.pantry_items(id) on delete cascade,
  nudged_on date not null check (isfinite(nudged_on)),
  primary key (user_id, pantry_item_id, nudged_on)
);
create index expiration_nudges_by_item on public.expiration_nudges (pantry_item_id);

alter table public.expiration_nudges enable row level security;

revoke all on public.expiration_nudges
  from public, anon, authenticated, service_role;
-- Clients never read or write nudge receipts. The sending job uses the service role.
grant select, insert, delete on public.expiration_nudges to service_role;
grant select on public.profiles to service_role;
