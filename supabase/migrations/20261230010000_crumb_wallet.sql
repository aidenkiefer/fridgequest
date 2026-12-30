-- The wallet keeps its existing whole-Crumb balance. Fractional earnings carry
-- forward, so repeated small rewards are not rounded up or thrown away.
alter table public.wallets add column crumb_remainder smallint not null default 0
  check (crumb_remainder between 0 and 99);

create table public.crumb_activity (
  user_id uuid not null references auth.users(id) on delete cascade,
  source text not null check (source in ('opening_balance', 'quest', 'meal', 'post', 'streak', 'shop', 'crate')),
  event_key text not null,
  amount_hundredths bigint not null check (amount_hundredths <> 0),
  created_at timestamptz not null default now(),
  primary key (user_id, source, event_key)
);
create index crumb_activity_by_time on public.crumb_activity (user_id, created_at desc);
alter table public.crumb_activity enable row level security;
revoke all on public.crumb_activity from public, anon, authenticated;
grant select on public.crumb_activity to authenticated;
create policy own_crumb_activity on public.crumb_activity for select to authenticated
  using ((select auth.uid()) = user_id);

insert into public.crumb_activity (user_id, source, event_key, amount_hundredths)
select user_id, 'opening_balance', 'economy-v1', crumbs::bigint * 100
from public.wallets where crumbs > 0;

-- Lock the wallet before writing events. A retry returns false and a debit
-- that would overdraw rolls back its receipt and any accompanying grant.
create function private.apply_crumb_event(
  p_cook uuid, p_source text, p_key text, p_amount integer
) returns boolean
language plpgsql set search_path = ''
as $$
declare
  balance bigint;
begin
  if p_amount = 0 then return false; end if;
  perform private.ensure_rewards(p_cook);
  select crumbs::bigint * 100 + crumb_remainder into strict balance
  from public.wallets where user_id = p_cook for update;

  insert into public.crumb_activity (user_id, source, event_key, amount_hundredths)
  values (p_cook, p_source, p_key, p_amount)
  on conflict do nothing;
  if not found then return false; end if;

  balance := balance + p_amount;
  if balance < 0 then
    raise exception 'not_enough_crumbs' using errcode = '22023';
  end if;
  update public.wallets set crumbs = balance / 100, crumb_remainder = balance % 100
    where user_id = p_cook;
  return true;
end;
$$;
revoke execute on function private.apply_crumb_event(uuid, text, text, integer) from public;
