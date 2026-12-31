-- Odds templates that an admin makes and puts on any loot box. A box still rolls from
-- its own chances; a template fills them in and keeps them in step when it is edited.
create table private.loot_odds (
  id uuid primary key,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 40),
  -- Out of 1,000. Zero leaves the rarity out of the box.
  common integer not null check (common >= 0),
  uncommon integer not null check (uncommon >= 0),
  rare integer not null check (rare >= 0),
  legendary integer not null check (legendary >= 0),
  created_at timestamptz not null default now(),
  constraint adds_up check (common::bigint + uncommon + rare + legendary = 1000)
);
create unique index loot_odds_name on private.loot_odds (lower(name));
revoke all on private.loot_odds from public, anon, authenticated;

alter table private.cosmetic_crates add column odds_id uuid references private.loot_odds(id) on delete set null;
insert into private.loot_odds (id, name, common, uncommon, rare, legendary)
values ('10000000-0000-4000-8000-000000000001', 'Standard', 250, 550, 125, 75);
update private.cosmetic_crates as crate set odds_id = '10000000-0000-4000-8000-000000000001'
where available and (
  select jsonb_object_agg(rarity, per_thousand) from private.cosmetic_crate_chances where crate_id = crate.id
) = '{"common": 250, "uncommon": 550, "rare": 125, "legendary": 75}';

-- A box takes its odds when it reaches an inventory: bought, claimed or won. Changing
-- the odds later never touches it.
alter table private.cosmetic_crate_purchases add column odds jsonb;
update private.cosmetic_crate_purchases as bought set odds = (
  select jsonb_object_agg(rarity, per_thousand) from private.cosmetic_crate_chances where crate_id = bought.crate_id
);
create function private.keep_crate_odds() returns trigger
language plpgsql set search_path = ''
as $$
begin
  select jsonb_object_agg(rarity, per_thousand) into new.odds
  from private.cosmetic_crate_chances where crate_id = new.crate_id;
  return new;
end;
$$;
create trigger keep_crate_odds before insert on private.cosmetic_crate_purchases
  for each row execute function private.keep_crate_odds();

-- The same roll as before, from the odds the box was given.
create or replace function private.roll_purchase(p_cook uuid, p_request_id uuid) returns jsonb
language plpgsql set search_path = ''
as $$
declare
  receipt private.cosmetic_crate_openings%rowtype;
  bought private.cosmetic_crate_purchases%rowtype;
  won text;
  pick text;
  draw numeric;
begin
  select * into bought from private.cosmetic_crate_purchases where user_id = p_cook and request_id = p_request_id;
  if not found then raise exception 'crate_not_found' using errcode = '22023'; end if;

  select * into receipt from private.cosmetic_crate_openings where user_id = p_cook and request_id = p_request_id;
  if not found then
    draw := private.random_draw() * 1000;
    select rolls.rarity into strict won
    from (
      select key as rarity, sum(value::integer) over (order by key) as upper_bound from jsonb_each_text(bought.odds)
    ) as rolls
    where rolls.upper_bound > draw
    order by rolls.upper_bound limit 1;

    draw := private.random_draw();
    select options.id into strict pick
    from (
      select item.id, row_number() over (order by item.id) as place, count(*) over () as total
      from private.cosmetic_crate_loot as loot
      join public.cosmetics as item on item.id = loot.cosmetic_id
      where loot.crate_id = bought.crate_id and item.rarity = won and not item.starter
    ) as options
    where options.place = floor(draw * options.total) + 1;

    insert into private.cosmetic_crate_openings (user_id, request_id, crate_id, cosmetic_id, is_new)
    values (p_cook, p_request_id, bought.crate_id, pick, not exists (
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

-- Copies a template into every box that uses it.
create function private.fill_crate_chances(p_odds_id uuid) returns void
language plpgsql set search_path = ''
as $$
begin
  delete from private.cosmetic_crate_chances as chance using private.cosmetic_crates as crate
  where crate.id = chance.crate_id and crate.odds_id = p_odds_id;
  insert into private.cosmetic_crate_chances (crate_id, rarity, per_thousand)
  select crate.id, share.rarity, share.per_thousand
  from private.cosmetic_crates as crate
  join private.loot_odds as odds on odds.id = crate.odds_id
  cross join lateral (values
    ('common', odds.common), ('uncommon', odds.uncommon), ('rare', odds.rare), ('legendary', odds.legendary)
  ) as share (rarity, per_thousand)
  where odds.id = p_odds_id and share.per_thousand > 0;
  -- A box with no piece of a rarity it can roll would drop out of the shop.
  if exists (
    select 1 from private.cosmetic_crates where odds_id = p_odds_id and available and not private.crate_ready(id)
  ) then
    raise exception 'odds_without_pieces' using errcode = '22023';
  end if;
end;
$$;

create function public.admin_loot_odds() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'name', name, 'common', common, 'uncommon', uncommon, 'rare', rare, 'legendary', legendary,
      'boxes', (
        select coalesce(jsonb_agg(crate.id order by crate.position), '[]'::jsonb)
        from private.cosmetic_crates as crate where crate.odds_id = odds.id and crate.available
      )
    ) order by created_at, name), '[]'::jsonb)
    from private.loot_odds as odds
  );
end;
$$;

-- Adds a template, or changes it along with every box that uses it.
create function public.admin_save_loot_odds(
  p_id uuid, p_name text, p_common integer, p_uncommon integer, p_rare integer, p_legendary integer
) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  insert into private.loot_odds (id, name, common, uncommon, rare, legendary)
  values (p_id, btrim(p_name), p_common, p_uncommon, p_rare, p_legendary)
  on conflict (id) do update set name = excluded.name, common = excluded.common, uncommon = excluded.uncommon,
    rare = excluded.rare, legendary = excluded.legendary;
  perform private.fill_crate_chances(p_id);
exception
  when unique_violation then raise exception 'odds_name_taken' using errcode = '22023';
  when check_violation or not_null_violation then raise exception 'invalid_odds' using errcode = '22023';
end;
$$;

create function public.admin_use_loot_odds(p_box_id text, p_odds_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  -- Held so the template can't be edited or deleted halfway through.
  perform 1 from private.loot_odds where id = p_odds_id for update;
  if not found then raise exception 'odds_not_found' using errcode = '22023'; end if;
  update private.cosmetic_crates set odds_id = p_odds_id where id = p_box_id and available;
  if not found then raise exception 'invalid_box' using errcode = '22023'; end if;
  -- The box may still hold chances from another template.
  delete from private.cosmetic_crate_chances where crate_id = p_box_id;
  perform private.fill_crate_chances(p_odds_id);
end;
$$;

create function public.admin_delete_loot_odds(p_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  perform 1 from private.loot_odds where id = p_id for update;
  if exists (select 1 from private.cosmetic_crates where odds_id = p_id and available) then
    raise exception 'odds_in_use' using errcode = '22023';
  end if;
  delete from private.loot_odds where id = p_id;
end;
$$;

revoke execute on function private.keep_crate_odds(), private.fill_crate_chances(uuid) from public, anon, authenticated;
revoke execute on function public.admin_loot_odds(),
  public.admin_save_loot_odds(uuid, text, integer, integer, integer, integer),
  public.admin_use_loot_odds(text, uuid), public.admin_delete_loot_odds(uuid) from public, anon;
grant execute on function public.admin_loot_odds(),
  public.admin_save_loot_odds(uuid, text, integer, integer, integer, integer),
  public.admin_use_loot_odds(text, uuid), public.admin_delete_loot_odds(uuid) to authenticated;
