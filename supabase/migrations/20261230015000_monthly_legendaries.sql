-- A matching legendary hat and apron, sold at full price for a month at a time.
-- New sets join the rotation by adding a row here.
create table private.legendary_sets (
  id text primary key,
  name text not null,
  hat_id text not null references public.cosmetics(id),
  apron_id text not null references public.cosmetics(id),
  position integer not null unique
);

-- The set sold each month, fixed the first time anyone looks.
create table private.legendary_months (
  month_start date primary key check (extract(day from month_start) = 1),
  set_id text not null references private.legendary_sets(id)
);
revoke all on private.legendary_sets, private.legendary_months from public, anon, authenticated;

create function private.shop_month_at(p_now timestamptz) returns date
language sql stable set search_path = ''
as $$
  select date_trunc('month', p_now at time zone 'America/Chicago')::date;
$$;

-- Sets take turns: never sold first, then the one sold longest ago.
create function private.legendary_set_for_month(p_month_start date) returns text
language plpgsql volatile set search_path = ''
as $$
declare
  pick text;
begin
  select set_id into pick from private.legendary_months where month_start = p_month_start;
  if not found then
    insert into private.legendary_months (month_start, set_id)
    select p_month_start, item_set.id
    from private.legendary_sets as item_set
    left join lateral (
      select max(month_start) as month from private.legendary_months
      where set_id = item_set.id and month_start < p_month_start
    ) as last on true
    order by last.month nulls first, item_set.position
    limit 1
    on conflict (month_start) do nothing;
    select set_id into pick from private.legendary_months where month_start = p_month_start;
  end if;
  return pick;
end;
$$;

create function private.legendary_stock(p_month_start date) returns text[]
language sql volatile set search_path = ''
as $$
  select array[item_set.hat_id, item_set.apron_id]
  from private.legendary_sets as item_set
  where item_set.id = private.legendary_set_for_month(p_month_start);
$$;

-- This month's set, or null when there is none.
create function public.monthly_legendaries() returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  month_start date := private.shop_month_at(now());
  pick text := private.legendary_set_for_month(month_start);
begin
  return (
    select jsonb_build_object(
      'name', item_set.name,
      'resets_at', (month_start + interval '1 month') at time zone 'America/Chicago',
      'items', (
        select jsonb_agg(jsonb_build_object(
          'id', item.id, 'price', item.price, 'rarity', item.rarity,
          'owned', exists (select 1 from public.owned_cosmetics where user_id = cook and cosmetic_id = item.id)
        ) order by item.slot desc)
        from public.cosmetics as item where item.id in (item_set.hat_id, item_set.apron_id)
      )
    )
    from private.legendary_sets as item_set where item_set.id = pick
  );
end;
$$;

-- The same purchase as before, now also open to this month's legendary set.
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
  if not (
    item.id = any(private.shop_stock(private.shop_week_at(now())))
    or item.id = any(coalesce(private.legendary_stock(private.shop_month_at(now())), '{}'))
  ) then
    raise exception 'not_in_shop' using errcode = '22023';
  end if;

  perform private.apply_crumb_event(cook, 'shop', item.id, -item.price * 100);
  insert into public.owned_cosmetics (user_id, cosmetic_id) values (cook, item.id);
  select crumbs into balance from public.wallets where user_id = cook;
  return jsonb_build_object('id', item.id, 'crumbs', balance);
end;
$$;

revoke execute on function private.shop_month_at(timestamptz), private.legendary_set_for_month(date),
  private.legendary_stock(date), public.monthly_legendaries() from public, anon;
grant execute on function public.monthly_legendaries() to authenticated;

insert into private.legendary_sets (id, name, hat_id, apron_id, position) values
  ('lava-forge', 'Lava Forge', 'lava-horned-helmet', 'lava-forge-apron', 1),
  ('deep-sea', 'Deep Sea', 'shark-bite-hood', 'kraken-overalls', 2),
  ('midnight-snack', 'Midnight Snack', 'midnight-snack-mushroom-cap', 'midnight-snack-overalls', 3),
  ('koi-pond', 'Koi Pond', 'koi-pond-stockpot-helmet', 'koi-pond-market-pocket-apron', 4),
  ('honey-drip', 'Honey Drip', 'honey-drip-sunny-side-beret', 'honey-drip-ruffle-cafe-apron', 5);

-- The shop opens two days before January. The last set in line covers them, so
-- Lava Forge gets a full first month and Honey Drip still gets its own in May.
insert into private.legendary_months (month_start, set_id) values ('2026-12-01', 'honey-drip');
