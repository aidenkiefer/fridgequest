-- A hat and an apron of each weekly rarity, six pieces in all, and never a piece
-- that this week's loot box can hold. Someone who saves up for a piece should not
-- also pull it from the box. Pieces of a full shape still wait, and so do pieces in
-- the box, until a later week. The rare picks go first because the fewest pieces can
-- fill them. Kitchen backgrounds come from loot boxes only.
create or replace function private.shop_stock(p_week_start date) returns text[]
language plpgsql volatile set search_path = ''
as $$
declare
  box text;
  turn record;
  chosen text;
begin
  if not exists (select 1 from private.shop_offers where week_start = p_week_start) then
    perform pg_advisory_xact_lock(hashtextextended('shop-offers', 0));
    -- Someone else may have filled the week while this call waited.
    if not exists (select 1 from private.shop_offers where week_start = p_week_start) then
      box := private.crate_for_week(p_week_start);
      for turn in
        select rarity, slot from unnest(array['rare', 'common', 'uncommon']) with ordinality as rarities (rarity, place)
        cross join unnest(array['hat', 'apron']) as slot
        order by place, slot
      loop
        select item.id into chosen
        from public.cosmetics as item
        left join lateral (
          select max(offer.week_start) as week from private.shop_offers as offer
          where offer.cosmetic_id = item.id and offer.week_start < p_week_start
        ) as last on true
        where item.rarity = turn.rarity and item.slot = turn.slot
          and not item.starter and item.distribution = 'shop'
          and not exists (
            select 1 from private.cosmetic_crate_loot where crate_id = box and cosmetic_id = item.id
          )
          and (
            select count(*) from private.shop_offers as offer
            join public.cosmetics as other on other.id = offer.cosmetic_id
            where offer.week_start = p_week_start and other.shape = item.shape
          ) < 2
        order by last.week nulls first, md5(item.id), item.id
        limit 1;
        if found then
          insert into private.shop_offers (week_start, cosmetic_id) values (p_week_start, chosen);
        end if;
      end loop;
    end if;
  end if;
  return (
    select coalesce(array_agg(item.id order by item.price, item.slot desc, item.id), '{}')
    from private.shop_offers as offer
    join public.cosmetics as item on item.id = offer.cosmetic_id
    where offer.week_start = p_week_start
  );
end;
$$;

-- Nobody is playing yet, so this week is picked again under the new rule.
delete from private.shop_offers where week_start >= private.shop_week_at(now());
