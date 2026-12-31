-- Odds templates now belong to the boxes an admin sends, not to the boxes on sale. Every
-- box on sale rolls the standard odds.

-- Boxes sent while a template was on them, and not claimed yet, keep what they had.
alter table private.admin_gifts add column odds jsonb;
update private.admin_gifts as gift set odds = (
  select jsonb_object_agg(rarity, per_thousand) from private.cosmetic_crate_chances where crate_id = gift.crate_id
) where crate_id is not null and claimed_at is null;

delete from private.cosmetic_crate_chances where crate_id in (select id from private.cosmetic_crates where odds_id is not null);
insert into private.cosmetic_crate_chances (crate_id, rarity, per_thousand)
select crate.id, standard.rarity, standard.per_thousand from private.cosmetic_crates as crate
cross join (values ('common', 250), ('uncommon', 550), ('rare', 125), ('legendary', 75)) as standard (rarity, per_thousand)
where crate.odds_id is not null;

drop function public.admin_use_loot_odds(text, uuid);
drop function private.fill_crate_chances(uuid);
alter table private.cosmetic_crates drop column odds_id;
-- Sending without a template already means the standard odds.
delete from private.loot_odds where id = '10000000-0000-4000-8000-000000000001'
  and (common, uncommon, rare, legendary) = (250, 550, 125, 75);

create or replace function public.admin_loot_odds() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'name', name, 'common', common, 'uncommon', uncommon, 'rare', rare, 'legendary', legendary
    ) order by created_at, name), '[]'::jsonb)
    from private.loot_odds
  );
end;
$$;

-- Adds or changes a template. Boxes already sent keep the odds they were sent with.
create or replace function public.admin_save_loot_odds(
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
exception
  when unique_violation then raise exception 'odds_name_taken' using errcode = '22023';
  when check_violation or not_null_violation then raise exception 'invalid_odds' using errcode = '22023';
end;
$$;

create or replace function public.admin_delete_loot_odds(p_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  delete from private.loot_odds where id = p_id;
end;
$$;

-- A box brings its own odds when it was sent with some, or was gifted or traded on.
-- Any other box takes the ones on sale.
create or replace function private.keep_crate_odds() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.odds is null then
    select jsonb_object_agg(rarity, per_thousand) into new.odds
    from private.cosmetic_crate_chances where crate_id = new.crate_id;
  end if;
  return new;
end;
$$;

-- As before, with an optional odds template for every box in the gift.
drop function public.admin_send_gift(uuid, text, text, integer, uuid);
create function public.admin_send_gift(
  p_player_id uuid, p_cosmetic_id text, p_crate_id text, p_quantity integer, p_request_id uuid,
  p_odds_id uuid default null
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  template private.loot_odds%rowtype;
  chances jsonb;
begin
  perform private.require_admin();
  if p_request_id is null or num_nonnulls(p_cosmetic_id, p_crate_id) <> 1
    or p_quantity is null or p_quantity not between 1 and 50 then
    raise exception 'invalid_gift' using errcode = '22023';
  end if;
  if not exists (select 1 from auth.users where id = p_player_id) then
    raise exception 'player_not_found' using errcode = '22023';
  end if;
  if (p_cosmetic_id is not null and not exists (
      select 1 from public.cosmetics where id = p_cosmetic_id and not starter
    )) or (p_crate_id is not null and not coalesce(private.crate_ready(p_crate_id), false)) then
    raise exception 'gift_unavailable' using errcode = '22023';
  end if;
  if p_odds_id is not null then
    if p_crate_id is null then raise exception 'invalid_gift' using errcode = '22023'; end if;
    select * into template from private.loot_odds where id = p_odds_id;
    if not found then raise exception 'odds_not_found' using errcode = '22023'; end if;
    select jsonb_object_agg(rarity, per_thousand) into chances from (values
      ('common', template.common), ('uncommon', template.uncommon), ('rare', template.rare), ('legendary', template.legendary)
    ) as share (rarity, per_thousand) where per_thousand > 0;
    if exists (
      select 1 from jsonb_object_keys(chances) as rolled (rarity) where not exists (
        select 1 from private.cosmetic_crate_loot as loot join public.cosmetics as item on item.id = loot.cosmetic_id
        where loot.crate_id = p_crate_id and item.rarity = rolled.rarity and not item.starter
      )
    ) then
      raise exception 'odds_without_pieces' using errcode = '22023';
    end if;
  end if;

  insert into private.admin_gifts (id, recipient_id, cosmetic_id, crate_id, quantity, odds)
  values (p_request_id, p_player_id, p_cosmetic_id, p_crate_id, p_quantity, chances)
  on conflict (id) do nothing;
  if not exists (
    select 1 from private.admin_gifts
    where id = p_request_id and recipient_id = p_player_id and quantity = p_quantity
      and cosmetic_id is not distinct from p_cosmetic_id and crate_id is not distinct from p_crate_id
  ) then
    raise exception 'request_id_reused' using errcode = '22023';
  end if;
end;
$$;
revoke execute on function public.admin_send_gift(uuid, text, text, integer, uuid, uuid) from public, anon;
grant execute on function public.admin_send_gift(uuid, text, text, integer, uuid, uuid) to authenticated;

-- The rest is as before, but a box keeps its odds on the way.
create or replace function public.claim_gift(p_gift_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  gift private.admin_gifts%rowtype;
begin
  update private.admin_gifts set claimed_at = now()
  where id = p_gift_id and recipient_id = cook and claimed_at is null
  returning * into gift;
  if not found then
    -- Claiming twice is a retry.
    if exists (select 1 from private.admin_gifts where id = p_gift_id and recipient_id = cook) then return; end if;
    perform private.claim_friend_gift(p_gift_id);
    return;
  end if;
  perform private.ensure_rewards(cook);
  if gift.crate_id is not null then
    insert into private.cosmetic_crate_purchases (user_id, request_id, crate_id, odds)
    select cook, gen_random_uuid(), gift.crate_id, gift.odds from generate_series(1, gift.quantity);
  else
    insert into public.owned_cosmetics (user_id, cosmetic_id, quantity) values (cook, gift.cosmetic_id, gift.quantity)
    on conflict (user_id, cosmetic_id) do update set quantity = owned_cosmetics.quantity + excluded.quantity;
  end if;
end;
$$;

create or replace function private.claim_friend_gift(p_gift_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  gift private.cosmetic_gifts%rowtype;
begin
  update private.cosmetic_gifts set claimed_at = now()
  where id = p_gift_id and recipient_id = cook and claimed_at is null
  returning * into gift;
  if not found then
    -- Claiming twice is a retry.
    if exists (select 1 from private.cosmetic_gifts where id = p_gift_id and recipient_id = cook) then return; end if;
    raise exception 'gift_not_found' using errcode = '22023';
  end if;
  perform private.ensure_rewards(cook);
  if gift.crate_id is not null then
    insert into private.cosmetic_crate_purchases (user_id, request_id, crate_id, odds)
    values (cook, gen_random_uuid(), gift.crate_id, (
      select odds from private.cosmetic_crate_purchases where user_id = gift.sender_id and request_id = gift.request_id
    ));
  else
    insert into public.owned_cosmetics (user_id, cosmetic_id) values (cook, gift.cosmetic_id)
    on conflict (user_id, cosmetic_id) do update set quantity = owned_cosmetics.quantity + 1;
  end if;
end;
$$;

-- One entry for each box in a delivery, in order. Kept out of the items, which players can read.
alter table private.trade_deliveries add column crate_odds jsonb not null default '[]';
create or replace function private.deliver_trade_offer(p_lobby uuid, p_sender uuid, p_recipient uuid) returns void
language plpgsql set search_path = ''
as $$
declare
  offered record;
  receipt jsonb := '[]'::jsonb;
  crate_type text;
  crate_odds jsonb;
  all_odds jsonb := '[]'::jsonb;
begin
  for offered in select * from private.trade_slots where lobby_id = p_lobby and cook_id = p_sender order by slot loop
    crate_type := null;
    case offered.kind
      when 'crumbs' then
        perform private.apply_crumb_event(p_sender, 'trade', p_lobby::text || ':sent', -offered.amount * 100);
      when 'cosmetic' then
        update public.owned_cosmetics set quantity = quantity - 1
          where user_id = p_sender and cosmetic_id = offered.item_key and quantity > 1;
        if not found then
          delete from public.owned_cosmetics where user_id = p_sender and cosmetic_id = offered.item_key;
        end if;
      when 'crate' then
        update private.cosmetic_crate_purchases set given = true where user_id = p_sender
          and request_id = offered.item_key::uuid returning crate_id, odds into strict crate_type, crate_odds;
        all_odds := all_odds || jsonb_build_array(crate_odds);
    end case;
    receipt := receipt || jsonb_build_array(jsonb_build_object(
      'kind', offered.kind, 'item_key', coalesce(crate_type, offered.item_key),
      'label', offered.label, 'amount', offered.amount));
  end loop;
  insert into private.trade_deliveries (lobby_id, recipient_id, sender_name, items, crate_odds)
    values (p_lobby, p_recipient, coalesce((select nullif(trim(display_name), '')
      from public.profiles where id = p_sender), 'Chef'), receipt, all_odds);
end;
$$;

create or replace function public.claim_trade(p_lobby_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  receipt private.trade_deliveries%rowtype;
  item record;
  crates integer := 0;
begin
  select * into receipt from private.trade_deliveries
    where lobby_id = p_lobby_id and recipient_id = cook for update;
  if not found then raise exception 'trade_not_found' using errcode = '42501'; end if;
  if receipt.claimed_at is not null then return; end if;
  perform private.ensure_rewards(cook);
  perform 1 from public.wallets where user_id = cook for update;
  for item in select * from jsonb_to_recordset(receipt.items) as i(kind text, item_key text, amount integer) loop
    case item.kind
      when 'crumbs' then
        perform private.apply_crumb_event(cook, 'trade', p_lobby_id::text || ':received', item.amount * 100);
      when 'cosmetic' then
        insert into public.owned_cosmetics (user_id, cosmetic_id) values (cook, item.item_key)
          on conflict (user_id, cosmetic_id) do update set quantity = owned_cosmetics.quantity + 1;
      when 'crate' then
        insert into private.cosmetic_crate_purchases (user_id, request_id, crate_id, odds)
          values (cook, gen_random_uuid(), item.item_key, receipt.crate_odds -> crates);
        crates := crates + 1;
    end case;
  end loop;
  update private.trade_deliveries set claimed_at = now() where lobby_id = p_lobby_id and recipient_id = cook;
end;
$$;
