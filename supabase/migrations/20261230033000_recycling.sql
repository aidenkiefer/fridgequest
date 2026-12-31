-- Recycling: 3 Commons become 1 Uncommon, 3 Uncommons become 1 Rare, and 5 Rares
-- become 1 Legendary. The prize is any hat or apron of the next rarity, all equally
-- likely. Kitchen backgrounds can go in but never come out.
create table private.cosmetic_recycles (
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  -- Sorted, one entry for each copy used.
  used text[] not null,
  cosmetic_id text not null references public.cosmetics(id),
  is_new boolean not null,
  created_at timestamptz not null default now(),
  primary key (user_id, request_id)
);
revoke all on private.cosmetic_recycles from public, anon, authenticated;

-- Uses up one copy for each id, so a piece can be listed more than once. Sending the
-- same request again returns the same prize and uses nothing more.
create function public.recycle_cosmetics(p_cosmetic_ids text[], p_request_id uuid) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  receipt private.cosmetic_recycles%rowtype;
  used text[];
  kind text;
  prize_rarity text;
  pick text;
  draw numeric := private.random_draw();
  spent record;
begin
  if p_request_id is null then raise exception 'request_required' using errcode = '22023'; end if;
  select array_agg(id order by id) into used from unnest(p_cosmetic_ids) as id;
  perform private.ensure_rewards(cook);
  perform 1 from public.wallets where user_id = cook for update;

  select * into receipt from private.cosmetic_recycles where user_id = cook and request_id = p_request_id;
  if found then
    if receipt.used is distinct from used then
      raise exception 'request_id_reused' using errcode = '22023';
    end if;
  else
    select min(item.rarity) into kind
    from unnest(used) as piece (id)
    left join public.cosmetics as item on item.id = piece.id and not item.starter
    having count(item.id) = count(*) and count(distinct item.rarity) = 1;
    prize_rarity := case
      when kind = 'common' and cardinality(used) = 3 then 'uncommon'
      when kind = 'uncommon' and cardinality(used) = 3 then 'rare'
      when kind = 'rare' and cardinality(used) = 5 then 'legendary'
    end;
    if prize_rarity is null then raise exception 'invalid_recycle' using errcode = '22023'; end if;

    for spent in select id, count(*)::integer as copies from unnest(used) as id group by id loop
      update public.owned_cosmetics set quantity = quantity - spent.copies
      where user_id = cook and cosmetic_id = spent.id and quantity > spent.copies;
      if found then continue; end if;
      delete from public.owned_cosmetics
      where user_id = cook and cosmetic_id = spent.id and quantity = spent.copies;
      if not found then raise exception 'recycle_unavailable' using errcode = '22023'; end if;
      -- A worn last copy comes off.
      update public.profiles set
        apron = case apron when spent.id then 'white' else apron end,
        hat = case hat when spent.id then 'toque' else hat end,
        kitchen_background = case kitchen_background when spent.id then 'cream' else kitchen_background end
      where id = cook and spent.id in (apron, hat, kitchen_background);
    end loop;

    select options.id into strict pick
    from (
      select id, row_number() over (order by id) as place, count(*) over () as total
      from public.cosmetics
      where rarity = prize_rarity and slot in ('hat', 'apron') and not starter
    ) as options
    where options.place = floor(draw * options.total) + 1;

    insert into private.cosmetic_recycles (user_id, request_id, used, cosmetic_id, is_new)
    values (cook, p_request_id, used, pick, not exists (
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

revoke execute on function public.recycle_cosmetics(text[], uuid) from public, anon;
grant execute on function public.recycle_cosmetics(text[], uuid) to authenticated;
