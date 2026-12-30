alter table public.owned_cosmetics add column quantity integer not null default 1
  check (quantity > 0);

alter table public.cosmetics
  add column distribution text not null default 'shop' check (distribution in ('shop', 'crate', 'reward')),
  add column rarity text not null default 'common' check (rarity in ('common', 'uncommon', 'rare', 'legendary'));

-- Existing cosmetics and ownership remain intact. Each price band has a
-- rotating selection. Operators can add art-backed alternatives over time.
update public.cosmetics as c
set price = band.price, rarity = band.rarity
from (values
  ('mint', 30, 'common'), ('berry', 30, 'common'),
  ('cocoa', 40, 'common'), ('mint-toque', 40, 'common'),
  ('strawberry', 55, 'uncommon'), ('mint-check', 55, 'uncommon'),
  ('gingham', 65, 'uncommon'), ('butter-tile', 65, 'uncommon'),
  ('baker', 85, 'rare'), ('berry-kitchen', 85, 'rare'),
  ('bandana', 130, 'legendary'), ('night-pantry', 130, 'legendary')
) as band(id, price, rarity)
where c.id = band.id;

create function private.shop_week_at(p_now timestamptz) returns date
language sql stable set search_path = ''
as $$
  select private.shop_week_start((p_now at time zone 'America/Chicago')::date);
$$;

create or replace function private.shop_stock(p_week_start date) returns text[]
language sql stable set search_path = ''
as $$
  with ranked as (
    select id, price,
      row_number() over (partition by price order by id) as pick,
      count(*) over (partition by price) as options
    from public.cosmetics
    where not starter and distribution = 'shop'
      and price in (30, 40, 55, 65, 85, 130)
  )
  select coalesce(array_agg(id order by price), '{}')
  from ranked
  where pick = mod(mod((p_week_start - date '2026-12-28') / 7, options) + options, options) + 1;
$$;

create or replace function public.buy_cosmetic(p_cosmetic_id text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  item public.cosmetics%rowtype;
  balance integer;
begin
  select * into item from public.cosmetics where id = p_cosmetic_id;
  if not found then
    raise exception 'cosmetic_unavailable' using errcode = '22023';
  end if;
  perform private.ensure_rewards(cook);
  perform 1 from public.wallets where user_id = cook for update;

  if item.starter or exists (
    select 1 from public.owned_cosmetics where user_id = cook and cosmetic_id = item.id
  ) then
    raise exception 'already_owned' using errcode = '22023';
  end if;
  if not (item.id = any(private.shop_stock(private.shop_week_at(now())))) then
    raise exception 'not_in_shop' using errcode = '22023';
  end if;

  perform private.apply_crumb_event(cook, 'shop', item.id, -item.price * 100);
  insert into public.owned_cosmetics (user_id, cosmetic_id) values (cook, item.id);
  select crumbs into balance from public.wallets where user_id = cook;
  return jsonb_build_object('id', item.id, 'crumbs', balance);
end;
$$;

create table private.cosmetic_gifts (
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  cosmetic_id text not null references public.cosmetics(id),
  created_at timestamptz not null default now(),
  primary key (sender_id, request_id)
);

create function public.gift_cosmetic(
  p_friend_id uuid, p_cosmetic_id text, p_request_id uuid
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  receipt private.cosmetic_gifts%rowtype;
begin
  if p_friend_id is null or p_friend_id = cook or p_request_id is null then
    raise exception 'invalid_gift' using errcode = '22023';
  end if;
  perform private.lock_cook_pair(cook, p_friend_id);
  -- Only one attempt may inspect or use this sender's request ID at a time,
  -- including concurrent requests with different recipients.
  perform pg_advisory_xact_lock(hashtextextended('gift/' || cook::text || '/' || p_request_id::text, 0));

  select * into receipt from private.cosmetic_gifts where sender_id = cook and request_id = p_request_id;
  if found then
    if receipt.recipient_id <> p_friend_id or receipt.cosmetic_id is distinct from p_cosmetic_id then
      raise exception 'request_id_reused' using errcode = '22023';
    end if;
    return;
  end if;

  if not private.are_friends(cook, p_friend_id) then
    raise exception 'gift_requires_friend' using errcode = '42501';
  end if;
  perform private.ensure_rewards(least(cook, p_friend_id));
  perform private.ensure_rewards(greatest(cook, p_friend_id));
  perform 1 from public.wallets where user_id in (cook, p_friend_id) order by user_id for update;

  update public.owned_cosmetics as owned set quantity = owned.quantity - 1
  from public.cosmetics as item
  where owned.user_id = cook and owned.cosmetic_id = p_cosmetic_id
    and owned.quantity > 1 and item.id = owned.cosmetic_id and not item.starter;
  if not found then raise exception 'gift_requires_duplicate' using errcode = '22023'; end if;

  insert into public.owned_cosmetics (user_id, cosmetic_id) values (p_friend_id, p_cosmetic_id)
  on conflict (user_id, cosmetic_id) do update set quantity = owned_cosmetics.quantity + 1;
  insert into private.cosmetic_gifts (sender_id, recipient_id, request_id, cosmetic_id)
  values (cook, p_friend_id, p_request_id, p_cosmetic_id);
end;
$$;

-- An empty catalog keeps crates disabled until the exclusive art, drop rates,
-- and product rules have been approved. Each pool ID identifies a frozen version.
create table private.cosmetic_crates (
  id text primary key,
  price integer not null check (price between 1 and 100000),
  available boolean not null default false
);
create table private.cosmetic_crate_loot (
  crate_id text not null references private.cosmetic_crates(id),
  cosmetic_id text not null references public.cosmetics(id),
  weight integer not null check (weight between 1 and 100000),
  primary key (crate_id, cosmetic_id)
);
create table private.cosmetic_crate_openings (
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  crate_id text not null references private.cosmetic_crates(id),
  cosmetic_id text not null references public.cosmetics(id),
  created_at timestamptz not null default now(),
  primary key (user_id, request_id)
);

create function public.cosmetic_crate_odds(p_crate_id text)
returns table(cosmetic_id text, rarity text, weight integer, total_weight bigint)
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.require_cook();
  return query
    select item.id, item.rarity, loot.weight, sum(loot.weight) over ()
    from private.cosmetic_crates as crate
    join private.cosmetic_crate_loot as loot on loot.crate_id = crate.id
    join public.cosmetics as item on item.id = loot.cosmetic_id
    where crate.id = p_crate_id and crate.available and item.distribution = 'crate' and not item.starter;
end;
$$;

create function public.open_cosmetic_crate(p_crate_id text, p_request_id uuid) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  receipt private.cosmetic_crate_openings%rowtype;
  cost integer;
  pick text;
  -- A server-generated random UUID gives 48 random bits in the first 12 hex
  -- digits, before the fixed version bits. Clients cannot seed this draw.
  draw numeric := (('x' || left(replace(gen_random_uuid()::text, '-', ''), 12))::bit(48)::bigint)::numeric / 281474976710656;
begin
  if p_request_id is null then raise exception 'request_required' using errcode = '22023'; end if;
  perform private.ensure_rewards(cook);
  perform 1 from public.wallets where user_id = cook for update;

  select * into receipt from private.cosmetic_crate_openings where user_id = cook and request_id = p_request_id;
  if found then
    if receipt.crate_id is distinct from p_crate_id then
      raise exception 'request_id_reused' using errcode = '22023';
    end if;
    return receipt.cosmetic_id;
  end if;
  select price into cost from private.cosmetic_crates where id = p_crate_id and available for share;
  if not found then raise exception 'crate_unavailable' using errcode = '22023'; end if;

  select rolls.cosmetic_id into pick
  from (
    select odds.*, sum(odds.weight) over (order by odds.cosmetic_id) as upper_bound
    from public.cosmetic_crate_odds(p_crate_id) as odds
  ) as rolls
  where rolls.upper_bound > draw * rolls.total_weight
  order by rolls.upper_bound limit 1;
  if not found then raise exception 'crate_unavailable' using errcode = '22023'; end if;

  perform private.apply_crumb_event(cook, 'crate', p_request_id::text, -cost * 100);
  insert into public.owned_cosmetics (user_id, cosmetic_id) values (cook, pick)
  on conflict (user_id, cosmetic_id) do update set quantity = owned_cosmetics.quantity + 1;
  insert into private.cosmetic_crate_openings (user_id, request_id, crate_id, cosmetic_id)
  values (cook, p_request_id, p_crate_id, pick);
  return pick;
end;
$$;

revoke all on private.cosmetic_gifts, private.cosmetic_crates, private.cosmetic_crate_loot,
  private.cosmetic_crate_openings from public, anon, authenticated;
revoke execute on function private.shop_week_at(timestamptz), public.gift_cosmetic(uuid, text, uuid),
  public.cosmetic_crate_odds(text), public.open_cosmetic_crate(text, uuid) from public, anon;
grant execute on function public.gift_cosmetic(uuid, text, uuid), public.cosmetic_crate_odds(text),
  public.open_cosmetic_crate(text, uuid) to authenticated;
