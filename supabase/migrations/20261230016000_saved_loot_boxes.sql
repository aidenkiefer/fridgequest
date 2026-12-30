-- Buying a box and opening it become two steps, so a cook can keep boxes for
-- later. A box is unopened until an opening shares its request id.
create table private.cosmetic_crate_purchases (
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  crate_id text not null references private.cosmetic_crates(id),
  created_at timestamptz not null default now(),
  primary key (user_id, request_id)
);
revoke all on private.cosmetic_crate_purchases from public, anon, authenticated;

insert into private.cosmetic_crate_purchases (user_id, request_id, crate_id, created_at)
select user_id, request_id, crate_id, created_at from private.cosmetic_crate_openings;
alter table private.cosmetic_crate_openings
  add foreign key (user_id, request_id) references private.cosmetic_crate_purchases on delete cascade;

-- Pays for this week's box. The same request never pays twice. Callers lock the
-- wallet first.
create function private.purchase_crate(p_cook uuid, p_crate_id text, p_request_id uuid) returns void
language plpgsql set search_path = ''
as $$
declare
  sold text;
  cost integer;
begin
  if p_request_id is null then raise exception 'request_required' using errcode = '22023'; end if;
  select crate_id into sold from private.cosmetic_crate_purchases where user_id = p_cook and request_id = p_request_id;
  if found then
    if sold is distinct from p_crate_id then
      raise exception 'request_id_reused' using errcode = '22023';
    end if;
    return;
  end if;
  if p_crate_id is distinct from private.crate_for_week(private.shop_week_at(now()))
    or not coalesce(private.crate_ready(p_crate_id), false) then
    raise exception 'crate_unavailable' using errcode = '22023';
  end if;
  select price into strict cost from private.cosmetic_crates where id = p_crate_id for share;
  perform private.apply_crumb_event(p_cook, 'crate', p_request_id::text, -cost * 100);
  insert into private.cosmetic_crate_purchases (user_id, request_id, crate_id)
  values (p_cook, p_request_id, p_crate_id);
end;
$$;

-- Rolls a paid box once and grants its piece; later calls return the same piece.
-- A saved box opens with the pool it was sold with, even after it leaves the shop.
create function private.open_purchase(p_cook uuid, p_request_id uuid) returns jsonb
language plpgsql set search_path = ''
as $$
declare
  receipt private.cosmetic_crate_openings%rowtype;
  box text;
  won text;
  pick text;
  draw numeric;
begin
  select crate_id into box from private.cosmetic_crate_purchases where user_id = p_cook and request_id = p_request_id;
  if not found then raise exception 'crate_not_found' using errcode = '22023'; end if;

  select * into receipt from private.cosmetic_crate_openings where user_id = p_cook and request_id = p_request_id;
  if not found then
    draw := private.random_draw() * 1000;
    select rolls.rarity into strict won
    from (
      select rarity, sum(per_thousand) over (order by rarity) as upper_bound
      from private.cosmetic_crate_chances where crate_id = box
    ) as rolls
    where rolls.upper_bound > draw
    order by rolls.upper_bound limit 1;

    draw := private.random_draw();
    select options.id into strict pick
    from (
      select item.id, row_number() over (order by item.id) as place, count(*) over () as total
      from private.cosmetic_crate_loot as loot
      join public.cosmetics as item on item.id = loot.cosmetic_id
      where loot.crate_id = box and item.rarity = won and not item.starter
    ) as options
    where options.place = floor(draw * options.total) + 1;

    insert into private.cosmetic_crate_openings (user_id, request_id, crate_id, cosmetic_id, is_new)
    values (p_cook, p_request_id, box, pick, not exists (
      select 1 from public.owned_cosmetics where user_id = p_cook and cosmetic_id = pick
    )) returning * into receipt;
    insert into public.owned_cosmetics (user_id, cosmetic_id) values (p_cook, pick)
    on conflict (user_id, cosmetic_id) do update set quantity = owned_cosmetics.quantity + 1;
  end if;

  return (
    select jsonb_build_object(
      'id', item.id, 'rarity', item.rarity, 'is_new', receipt.is_new,
      'crumbs', (select crumbs from public.wallets where user_id = p_cook)
    )
    from public.cosmetics as item where item.id = receipt.cosmetic_id
  );
end;
$$;

-- Pays for a box and opens it at once.
create or replace function public.open_cosmetic_crate(p_crate_id text, p_request_id uuid) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
begin
  perform private.ensure_rewards(cook);
  perform 1 from public.wallets where user_id = cook for update;
  perform private.purchase_crate(cook, p_crate_id, p_request_id);
  return private.open_purchase(cook, p_request_id);
end;
$$;

-- Pays for a box and keeps it unopened.
create function public.buy_cosmetic_crate(p_crate_id text, p_request_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
begin
  perform private.ensure_rewards(cook);
  perform 1 from public.wallets where user_id = cook for update;
  perform private.purchase_crate(cook, p_crate_id, p_request_id);
end;
$$;

create function public.open_saved_crate(p_saved_id uuid) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
begin
  perform private.ensure_rewards(cook);
  perform 1 from public.wallets where user_id = cook for update;
  return private.open_purchase(cook, p_saved_id);
end;
$$;

-- The cook's unopened boxes, oldest first.
create function public.saved_crates() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
begin
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', bought.request_id, 'crate_id', crate.id, 'name', crate.name
    ) order by bought.created_at, bought.request_id), '[]'::jsonb)
    from private.cosmetic_crate_purchases as bought
    join private.cosmetic_crates as crate on crate.id = bought.crate_id
    where bought.user_id = cook and not exists (
      select 1 from private.cosmetic_crate_openings as opened
      where opened.user_id = cook and opened.request_id = bought.request_id
    )
  );
end;
$$;

revoke execute on function private.purchase_crate(uuid, text, uuid), private.open_purchase(uuid, uuid),
  public.buy_cosmetic_crate(text, uuid), public.open_saved_crate(uuid), public.saved_crates() from public, anon;
grant execute on function public.buy_cosmetic_crate(text, uuid), public.open_saved_crate(uuid),
  public.saved_crates() to authenticated;
