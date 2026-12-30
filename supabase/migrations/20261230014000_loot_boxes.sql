-- Weekly loot boxes. The crate tables are empty until now, so their weights can
-- move from single pieces to rarities: a box rolls a rarity, then a piece.
alter table private.cosmetic_crates
  add column name text not null,
  add column position integer not null unique;
alter table private.cosmetic_crate_loot drop column weight;
alter table private.cosmetic_crate_openings add column is_new boolean not null;

create table private.cosmetic_crate_chances (
  crate_id text not null references private.cosmetic_crates(id),
  rarity text not null check (rarity in ('common', 'uncommon', 'rare', 'legendary')),
  per_thousand integer not null check (per_thousand between 1 and 1000),
  primary key (crate_id, rarity)
);

-- The box sold each week, fixed the first time anyone looks.
create table private.crate_weeks (
  week_start date primary key,
  crate_id text not null references private.cosmetic_crates(id)
);
revoke all on private.cosmetic_crate_chances, private.crate_weeks from public, anon, authenticated;

drop function public.open_cosmetic_crate(text, uuid);
drop function public.cosmetic_crate_odds(text);

-- A box is sold only when its chances add up and every rarity has a piece.
create function private.crate_ready(p_crate_id text) returns boolean
language sql stable set search_path = ''
as $$
  select crate.available
    and (select sum(per_thousand) from private.cosmetic_crate_chances where crate_id = crate.id) = 1000
    and not exists (
      select 1 from private.cosmetic_crate_chances as chance
      where chance.crate_id = crate.id and not exists (
        select 1 from private.cosmetic_crate_loot as loot
        join public.cosmetics as item on item.id = loot.cosmetic_id
        where loot.crate_id = crate.id and item.rarity = chance.rarity and not item.starter
      )
    )
  from private.cosmetic_crates as crate where crate.id = p_crate_id;
$$;

-- Boxes take turns: never sold first, then the one sold longest ago.
create function private.crate_for_week(p_week_start date) returns text
language plpgsql volatile set search_path = ''
as $$
declare
  pick text;
begin
  select crate_id into pick from private.crate_weeks where week_start = p_week_start;
  if not found then
    insert into private.crate_weeks (week_start, crate_id)
    select p_week_start, crate.id
    from private.cosmetic_crates as crate
    left join lateral (
      select max(week_start) as week from private.crate_weeks
      where crate_id = crate.id and week_start < p_week_start
    ) as last on true
    where private.crate_ready(crate.id)
    order by last.week nulls first, crate.position
    limit 1
    on conflict (week_start) do nothing;
    select crate_id into pick from private.crate_weeks where week_start = p_week_start;
  end if;
  return pick;
end;
$$;

-- This week's box with every chance and every piece, or null when there is none.
create function public.weekly_crate() returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  pick text;
begin
  perform private.require_cook();
  pick := private.crate_for_week(private.shop_week_at(now()));
  if pick is null or not private.crate_ready(pick) then return null; end if;
  return (
    select jsonb_build_object(
      'id', crate.id, 'name', crate.name, 'price', crate.price,
      'chances', (
        select jsonb_agg(jsonb_build_object(
          'rarity', chance.rarity,
          'per_thousand', chance.per_thousand,
          'items', (
            select jsonb_agg(item.id order by item.id)
            from private.cosmetic_crate_loot as loot
            join public.cosmetics as item on item.id = loot.cosmetic_id
            where loot.crate_id = crate.id and item.rarity = chance.rarity and not item.starter
          )
        ) order by array_position(array['common', 'uncommon', 'rare', 'legendary'], chance.rarity))
        from private.cosmetic_crate_chances as chance where chance.crate_id = crate.id
      )
    )
    from private.cosmetic_crates as crate where crate.id = pick
  );
end;
$$;

-- 48 random bits from a server-made UUID, as a number from 0 up to 1. Clients
-- cannot seed it.
create function private.random_draw() returns numeric
language sql volatile set search_path = ''
as $$
  select (('x' || left(replace(gen_random_uuid()::text, '-', ''), 12))::bit(48)::bigint)::numeric / 281474976710656;
$$;

-- Pays for one box and grants its piece. Sending the same request again returns
-- the same piece without paying twice.
create function public.open_cosmetic_crate(p_crate_id text, p_request_id uuid) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  receipt private.cosmetic_crate_openings%rowtype;
  cost integer;
  won text;
  pick text;
  draw numeric;
begin
  if p_request_id is null then raise exception 'request_required' using errcode = '22023'; end if;
  perform private.ensure_rewards(cook);
  perform 1 from public.wallets where user_id = cook for update;

  select * into receipt from private.cosmetic_crate_openings where user_id = cook and request_id = p_request_id;
  if found then
    if receipt.crate_id is distinct from p_crate_id then
      raise exception 'request_id_reused' using errcode = '22023';
    end if;
  else
    if p_crate_id is distinct from private.crate_for_week(private.shop_week_at(now()))
      or not coalesce(private.crate_ready(p_crate_id), false) then
      raise exception 'crate_unavailable' using errcode = '22023';
    end if;
    select price into strict cost from private.cosmetic_crates where id = p_crate_id for share;

    draw := private.random_draw() * 1000;
    select rolls.rarity into strict won
    from (
      select rarity, sum(per_thousand) over (order by rarity) as upper_bound
      from private.cosmetic_crate_chances where crate_id = p_crate_id
    ) as rolls
    where rolls.upper_bound > draw
    order by rolls.upper_bound limit 1;

    draw := private.random_draw();
    select options.id into strict pick
    from (
      select item.id, row_number() over (order by item.id) as place, count(*) over () as total
      from private.cosmetic_crate_loot as loot
      join public.cosmetics as item on item.id = loot.cosmetic_id
      where loot.crate_id = p_crate_id and item.rarity = won and not item.starter
    ) as options
    where options.place = floor(draw * options.total) + 1;

    perform private.apply_crumb_event(cook, 'crate', p_request_id::text, -cost * 100);
    insert into private.cosmetic_crate_openings (user_id, request_id, crate_id, cosmetic_id, is_new)
    values (cook, p_request_id, p_crate_id, pick, not exists (
      select 1 from public.owned_cosmetics where user_id = cook and cosmetic_id = pick
    )) returning * into receipt;
    insert into public.owned_cosmetics (user_id, cosmetic_id) values (cook, pick)
    on conflict (user_id, cosmetic_id) do update set quantity = owned_cosmetics.quantity + 1;
  end if;

  return (
    select jsonb_build_object(
      'id', item.id, 'rarity', item.rarity, 'is_new', receipt.is_new,
      'crumbs', (select crumbs from public.wallets where user_id = cook)
    )
    from public.cosmetics as item where item.id = receipt.cosmetic_id
  );
end;
$$;

revoke execute on function private.crate_ready(text), private.crate_for_week(date), private.random_draw(),
  public.weekly_crate(), public.open_cosmetic_crate(text, uuid) from public, anon;
grant execute on function public.weekly_crate(), public.open_cosmetic_crate(text, uuid) to authenticated;

-- First boxes, grouped by color. A pool that changes gets a new id (such as
-- garden-2) and the old one is retired, so receipts always match what was sold.
insert into private.cosmetic_crates (id, name, price, available, position) values
  ('strawberry-1', 'Strawberry Box', 100, true, 1),
  ('lemon-1', 'Lemon Box', 100, true, 2),
  ('garden-1', 'Garden Box', 100, true, 3),
  ('blueberry-1', 'Blueberry Box', 100, true, 4),
  ('cocoa-1', 'Cocoa and Cream Box', 100, true, 5);

insert into private.cosmetic_crate_chances (crate_id, rarity, per_thousand)
select crate.id, chance.rarity, chance.per_thousand
from private.cosmetic_crates as crate
cross join (values ('common', 250), ('uncommon', 550), ('rare', 125), ('legendary', 75)) as chance (rarity, per_thousand);

insert into private.cosmetic_crate_loot (crate_id, cosmetic_id) values
  -- strawberry
  ('strawberry-1', 'strawberry'),
  ('strawberry-1', 'berry'),
  ('strawberry-1', 'berry-kitchen'),
  ('strawberry-1', 'stitch-pocket-apron-berry-plain'),
  ('strawberry-1', 'stitch-pocket-apron-berry-gingham'),
  ('strawberry-1', 'stitch-pocket-apron-berry-dots'),
  ('strawberry-1', 'stitch-pocket-apron-berry-stripes'),
  ('strawberry-1', 'market-pocket-apron-berry-plain'),
  ('strawberry-1', 'market-pocket-apron-berry-gingham'),
  ('strawberry-1', 'market-pocket-apron-berry-dots'),
  ('strawberry-1', 'market-pocket-apron-berry-stripes'),
  ('strawberry-1', 'apple-hat-berry-plain'),
  ('strawberry-1', 'apple-hat-berry-gingham'),
  ('strawberry-1', 'apple-hat-berry-dots'),
  ('strawberry-1', 'apple-hat-berry-stripes'),
  ('strawberry-1', 'little-lemon-beret-berry-plain'),
  ('strawberry-1', 'little-lemon-beret-berry-gingham'),
  ('strawberry-1', 'little-lemon-beret-berry-dots'),
  ('strawberry-1', 'little-lemon-beret-berry-stripes'),
  ('strawberry-1', 'berry-knotted-kerchief'),
  ('strawberry-1', 'gingham-knotted-kerchief'),
  ('strawberry-1', 'strawberry-patch-hat'),
  ('strawberry-1', 'strawberry-patch-market-pocket-apron'),
  ('strawberry-1', 'watermelon-mushroom-cap'),
  ('strawberry-1', 'watermelon-ruffle-cafe-apron'),
  ('strawberry-1', 'cupcake-cap'),
  ('strawberry-1', 'heart-patch-stitch-pocket-apron'),
  ('strawberry-1', 'lumberjack-beanie'),
  ('strawberry-1', 'lumberjack-vest'),
  ('strawberry-1', 'race-day-overalls'),
  ('strawberry-1', 'lava-horned-helmet'),
  ('strawberry-1', 'pitmaster-apron'),
  -- lemon
  ('lemon-1', 'gingham'),
  ('lemon-1', 'baker'),
  ('lemon-1', 'butter-tile'),
  ('lemon-1', 'stitch-pocket-apron-lemon-plain-basil-trim'),
  ('lemon-1', 'stitch-pocket-apron-lemon-picnic-cream-trim'),
  ('lemon-1', 'stitch-pocket-apron-tangerine-bigdots-cream-trim'),
  ('lemon-1', 'market-pocket-apron-lemon-plain-basil-trim'),
  ('lemon-1', 'market-pocket-apron-lemon-picnic-cream-trim'),
  ('lemon-1', 'market-pocket-apron-tangerine-bigdots-cream-trim'),
  ('lemon-1', 'apple-hat-lemon-plain-basil-trim'),
  ('lemon-1', 'apple-hat-lemon-picnic-cream-trim'),
  ('lemon-1', 'apple-hat-tangerine-bigdots-cream-trim'),
  ('lemon-1', 'little-lemon-beret-lemon-plain-basil-trim'),
  ('lemon-1', 'little-lemon-beret-lemon-picnic-cream-trim'),
  ('lemon-1', 'little-lemon-beret-tangerine-bigdots-cream-trim'),
  ('lemon-1', 'sunny-side-beret'),
  ('lemon-1', 'tangerine-ruffle-cafe-apron'),
  ('lemon-1', 'citrus-slice-beret'),
  ('lemon-1', 'citrus-slice-stitch-pocket-apron'),
  ('lemon-1', 'butter-pat-stockpot-helmet'),
  ('lemon-1', 'hazard-bandana'),
  ('lemon-1', 'hazard-grill-apron'),
  ('lemon-1', 'retro-diner-apron'),
  ('lemon-1', 'spaghetti-colander'),
  ('lemon-1', 'sunset-rodeo-hat'),
  ('lemon-1', 'sunset-drive-apron'),
  ('lemon-1', 'honey-drip-sunny-side-beret'),
  ('lemon-1', 'honey-drip-ruffle-cafe-apron'),
  -- garden
  ('garden-1', 'mint'),
  ('garden-1', 'mint-toque'),
  ('garden-1', 'mint-check'),
  ('garden-1', 'stitch-pocket-apron-mint-plain'),
  ('garden-1', 'stitch-pocket-apron-mint-gingham'),
  ('garden-1', 'stitch-pocket-apron-mint-dots'),
  ('garden-1', 'stitch-pocket-apron-mint-stripes'),
  ('garden-1', 'stitch-pocket-apron-basil-breton-lemon-trim'),
  ('garden-1', 'market-pocket-apron-mint-plain'),
  ('garden-1', 'market-pocket-apron-mint-gingham'),
  ('garden-1', 'market-pocket-apron-mint-dots'),
  ('garden-1', 'market-pocket-apron-mint-stripes'),
  ('garden-1', 'market-pocket-apron-basil-breton-lemon-trim'),
  ('garden-1', 'apple-hat-mint-plain'),
  ('garden-1', 'apple-hat-mint-gingham'),
  ('garden-1', 'apple-hat-mint-dots'),
  ('garden-1', 'apple-hat-mint-stripes'),
  ('garden-1', 'apple-hat-basil-breton-lemon-trim'),
  ('garden-1', 'little-lemon-beret-mint-plain'),
  ('garden-1', 'little-lemon-beret-mint-gingham'),
  ('garden-1', 'little-lemon-beret-mint-dots'),
  ('garden-1', 'little-lemon-beret-mint-stripes'),
  ('garden-1', 'little-lemon-beret-basil-breton-lemon-trim'),
  ('garden-1', 'picnic-ruffle-cafe-apron'),
  ('garden-1', 'herb-garden-beret'),
  ('garden-1', 'carrot-patch-overalls'),
  ('garden-1', 'retro-diner-cap'),
  ('garden-1', 'catch-of-the-day-cap'),
  ('garden-1', 'broccoli-camo-overalls'),
  ('garden-1', 'kraken-overalls'),
  -- blueberry
  ('blueberry-1', 'bandana'),
  ('blueberry-1', 'night-pantry'),
  ('blueberry-1', 'stitch-pocket-apron-sky-plain'),
  ('blueberry-1', 'stitch-pocket-apron-sky-gingham'),
  ('blueberry-1', 'stitch-pocket-apron-sky-dots'),
  ('blueberry-1', 'stitch-pocket-apron-sky-stripes'),
  ('blueberry-1', 'stitch-pocket-apron-plum-diagonal-berry-trim'),
  ('blueberry-1', 'stitch-pocket-apron-blueberry-bigdots-lemon-trim'),
  ('blueberry-1', 'market-pocket-apron-sky-plain'),
  ('blueberry-1', 'market-pocket-apron-sky-gingham'),
  ('blueberry-1', 'market-pocket-apron-sky-dots'),
  ('blueberry-1', 'market-pocket-apron-sky-stripes'),
  ('blueberry-1', 'market-pocket-apron-plum-diagonal-berry-trim'),
  ('blueberry-1', 'market-pocket-apron-blueberry-bigdots-lemon-trim'),
  ('blueberry-1', 'apple-hat-sky-plain'),
  ('blueberry-1', 'apple-hat-sky-gingham'),
  ('blueberry-1', 'apple-hat-sky-dots'),
  ('blueberry-1', 'apple-hat-sky-stripes'),
  ('blueberry-1', 'apple-hat-plum-diagonal-berry-trim'),
  ('blueberry-1', 'apple-hat-blueberry-bigdots-lemon-trim'),
  ('blueberry-1', 'little-lemon-beret-sky-plain'),
  ('blueberry-1', 'little-lemon-beret-sky-gingham'),
  ('blueberry-1', 'little-lemon-beret-sky-dots'),
  ('blueberry-1', 'little-lemon-beret-sky-stripes'),
  ('blueberry-1', 'little-lemon-beret-plum-diagonal-berry-trim'),
  ('blueberry-1', 'little-lemon-beret-blueberry-bigdots-lemon-trim'),
  ('blueberry-1', 'steel-stockpot-helmet'),
  ('blueberry-1', 'denim-kitchen-overalls'),
  ('blueberry-1', 'cat-paw-market-pocket-apron'),
  ('blueberry-1', 'lace-knotted-kerchief'),
  ('blueberry-1', 'iron-horned-helmet'),
  ('blueberry-1', 'arcade-beanie'),
  ('blueberry-1', 'arcade-apron'),
  ('blueberry-1', 'tuxedo-apron'),
  ('blueberry-1', 'shark-bite-hood'),
  ('blueberry-1', 'midnight-snack-mushroom-cap'),
  ('blueberry-1', 'midnight-snack-overalls'),
  ('blueberry-1', 'koi-pond-stockpot-helmet'),
  ('blueberry-1', 'koi-pond-market-pocket-apron'),
  -- cocoa
  ('cocoa-1', 'cocoa'),
  ('cocoa-1', 'stitch-pocket-apron-cream-plain'),
  ('cocoa-1', 'stitch-pocket-apron-cream-gingham'),
  ('cocoa-1', 'stitch-pocket-apron-cream-dots'),
  ('cocoa-1', 'stitch-pocket-apron-cream-stripes'),
  ('cocoa-1', 'stitch-pocket-apron-cocoa-picnic-cream-trim'),
  ('cocoa-1', 'stitch-pocket-apron-cream-plain-sky-trim'),
  ('cocoa-1', 'market-pocket-apron-cream-plain'),
  ('cocoa-1', 'market-pocket-apron-cream-gingham'),
  ('cocoa-1', 'market-pocket-apron-cream-dots'),
  ('cocoa-1', 'market-pocket-apron-cream-stripes'),
  ('cocoa-1', 'market-pocket-apron-cocoa-picnic-cream-trim'),
  ('cocoa-1', 'market-pocket-apron-cream-plain-sky-trim'),
  ('cocoa-1', 'apple-hat-cream-plain'),
  ('cocoa-1', 'apple-hat-cream-gingham'),
  ('cocoa-1', 'apple-hat-cream-dots'),
  ('cocoa-1', 'apple-hat-cream-stripes'),
  ('cocoa-1', 'apple-hat-cocoa-picnic-cream-trim'),
  ('cocoa-1', 'apple-hat-cream-plain-sky-trim'),
  ('cocoa-1', 'little-lemon-beret-cream-plain'),
  ('cocoa-1', 'little-lemon-beret-cream-gingham'),
  ('cocoa-1', 'little-lemon-beret-cream-dots'),
  ('cocoa-1', 'little-lemon-beret-cream-stripes'),
  ('cocoa-1', 'little-lemon-beret-cocoa-picnic-cream-trim'),
  ('cocoa-1', 'little-lemon-beret-cream-plain-sky-trim'),
  ('cocoa-1', 'button-mushroom-cap'),
  ('cocoa-1', 'bunting-stitch-pocket-apron'),
  ('cocoa-1', 'copper-colander'),
  ('cocoa-1', 'leather-rodeo-hat'),
  ('cocoa-1', 'blacksmith-apron'),
  ('cocoa-1', 'smokehouse-cap'),
  ('cocoa-1', 'bone-broth-bandana'),
  ('cocoa-1', 'rib-rack-apron'),
  ('cocoa-1', 'road-hog-vest'),
  ('cocoa-1', 'lava-forge-apron');
