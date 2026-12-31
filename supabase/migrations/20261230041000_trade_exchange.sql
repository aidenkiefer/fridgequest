-- The offer is a versioned snapshot. A second confirmation debits both
-- inventories and creates both inbox receipts in one transaction.
create table private.trade_slots (
  lobby_id uuid not null references private.trade_lobbies(id) on delete cascade,
  cook_id uuid not null references auth.users(id) on delete cascade,
  slot integer not null check (slot between 1 and 8),
  kind text not null check (kind in ('cosmetic', 'crate', 'crumbs')),
  item_key text not null,
  label text not null,
  art_id text not null,
  amount integer not null check (amount between 1 and 5000),
  value integer not null check (value > 0),
  primary key (lobby_id, cook_id, slot),
  check (kind = 'crumbs' or amount = 1)
);
create unique index trade_one_currency_slot on private.trade_slots (lobby_id, cook_id)
  where kind = 'crumbs';
create unique index trade_one_slot_per_crate on private.trade_slots (lobby_id, cook_id, item_key)
  where kind = 'crate';

-- Receipts deliberately survive unfriending, lobby removal, or the sender deleting their account.
create table private.trade_deliveries (
  lobby_id uuid not null,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  sender_name text not null,
  items jsonb not null,
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  primary key (lobby_id, recipient_id)
);
create index trade_unclaimed_deliveries on private.trade_deliveries (recipient_id, created_at)
  where claimed_at is null;
alter table private.trade_slots enable row level security;
alter table private.trade_deliveries enable row level security;
revoke all on private.trade_slots, private.trade_deliveries from public, anon, authenticated;

alter table public.crumb_activity drop constraint crumb_activity_source_check;
alter table public.crumb_activity add constraint crumb_activity_source_check
  check (source in ('opening_balance', 'quest', 'meal', 'post', 'streak', 'shop', 'crate', 'admin', 'trade'));

-- Equip and trade both take the wallet lock before checking item ownership.
create or replace function public.equip_cosmetics(
  p_apron text, p_hat text, p_background text
) returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  cook_id uuid := private.require_cook();
begin
  perform private.ensure_rewards(cook_id);
  perform 1 from public.wallets where user_id = cook_id for update;
  if not exists (
    select 1 from public.cosmetics
    where id = p_apron and slot = 'apron'
  ) or not exists (
    select 1 from public.owned_cosmetics
    where user_id = cook_id and cosmetic_id = p_apron
  ) then
    raise exception 'apron_locked' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.cosmetics
    where id = p_hat and slot = 'hat'
  ) or not exists (
    select 1 from public.owned_cosmetics
    where user_id = cook_id and cosmetic_id = p_hat
  ) then
    raise exception 'hat_locked' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.cosmetics
    where id = p_background and slot = 'background'
  ) or not exists (
    select 1 from public.owned_cosmetics
    where user_id = cook_id and cosmetic_id = p_background
  ) then
    raise exception 'background_locked' using errcode = '42501';
  end if;

  insert into public.profiles (id, apron, hat, kitchen_background)
  values (cook_id, p_apron, p_hat, p_background)
  on conflict (id) do update
    set apron = excluded.apron,
        hat = excluded.hat,
        kitchen_background = excluded.kitchen_background;

  return jsonb_build_object(
    'apron', p_apron, 'hat', p_hat, 'background', p_background
  );
end;
$$;

create or replace function public.gift_saved_crate(p_friend_id uuid, p_saved_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  box text;
begin
  select crate_id into box from private.cosmetic_crate_purchases where user_id = cook and request_id = p_saved_id;
  if not found then raise exception 'gift_unavailable' using errcode = '22023'; end if;
  if not private.start_gift(cook, p_friend_id, p_saved_id, null, box) then return; end if;
  if exists (select 1 from private.cosmetic_crate_openings where user_id = cook and request_id = p_saved_id) then
    raise exception 'gift_unavailable' using errcode = '22023';
  end if;
  update private.cosmetic_crate_purchases set given = true
    where user_id = cook and request_id = p_saved_id and not given;
  if not found then raise exception 'gift_unavailable' using errcode = '22023'; end if;
end;
$$;

create function private.trade_assets(p_cook uuid)
returns table(kind text, item_key text, label text, value integer, quantity integer, art_id text)
language sql stable set search_path = ''
as $$
  select 'cosmetic', item.id, item.name,
    case when item.price > 0 then item.price
      else case item.rarity when 'legendary' then 2000 when 'rare' then 800
        when 'uncommon' then 300 else 100 end end,
    owned.quantity - case when item.id in (profile.apron, profile.hat, profile.kitchen_background)
      then 1 else 0 end,
    item.id
  from public.owned_cosmetics owned join public.cosmetics item on item.id = owned.cosmetic_id
  left join public.profiles profile on profile.id = owned.user_id
  where owned.user_id = p_cook and not item.starter
  union all
  select 'crate', bought.request_id::text, crate.name, crate.price, 1, crate.id
  from private.cosmetic_crate_purchases bought
  join private.cosmetic_crates crate on crate.id = bought.crate_id
  where bought.user_id = p_cook and not bought.given and not exists (
    select 1 from private.cosmetic_crate_openings opened
    where opened.user_id = p_cook and opened.request_id = bought.request_id
  )
  union all
  select 'crumbs', 'crumbs', 'Crumbs', 1, least(wallet.crumbs, 5000), 'crumbs'
  from public.wallets wallet where wallet.user_id = p_cook;
$$;

create function public.trade_inventory(p_lobby_id uuid) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
begin
  if not exists (select 1 from private.trade_lobbies l
      where l.id = p_lobby_id and cook in (l.initiator_id, l.recipient_id)
        and l.status = 'open' and l.updated_at > now() - interval '24 hours'
        and private.are_friends(l.initiator_id, l.recipient_id)) then
    raise exception 'trade_unavailable' using errcode = '42501';
  end if;
  return (select coalesce(jsonb_agg(to_jsonb(asset) order by kind, label, item_key), '[]'::jsonb)
    from private.trade_assets(cook) asset where quantity > 0);
end;
$$;

create function public.trade_lobby(p_lobby_id uuid) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  lobby private.trade_lobbies%rowtype;
  partner uuid;
begin
  select * into lobby from private.trade_lobbies
    where id = p_lobby_id and cook in (initiator_id, recipient_id);
  if not found then raise exception 'trade_not_found' using errcode = '42501'; end if;
  partner := case cook when lobby.initiator_id then lobby.recipient_id else lobby.initiator_id end;
  if not private.are_friends(cook, partner) then
    return jsonb_build_object('id', lobby.id, 'status', 'cancelled', 'viewer', cook);
  end if;
  return jsonb_build_object(
    'id', lobby.id, 'initiator_id', lobby.initiator_id, 'recipient_id', lobby.recipient_id,
    'viewer', cook, 'revision', lobby.revision, 'locked', lobby.locked_by, 'confirmed', lobby.confirmed_by,
    'status', case when lobby.status in ('pending', 'open')
      and lobby.updated_at <= now() - interval '24 hours' then 'expired' else lobby.status end,
    'players', (select jsonb_agg(jsonb_build_object(
      'id', players.id, 'name', coalesce(nullif(trim(profile.display_name), ''), 'Chef'),
      'chef', jsonb_build_object(
        'presentation', profile.presentation, 'hairstyle', profile.hairstyle,
        'expression', profile.expression, 'skin_color', profile.skin_color,
        'hair_color', profile.hair_color, 'eye_color', profile.eye_color,
        'apron', profile.apron, 'hat', profile.hat, 'kitchen_background', profile.kitchen_background)
    ) order by players.id = cook desc)
      from unnest(array[cook, partner]) as players(id)
      left join public.profiles profile on profile.id = players.id),
    'slots', (select coalesce(jsonb_agg(to_jsonb(offer) - 'lobby_id' order by slot), '[]'::jsonb)
      from private.trade_slots offer where offer.lobby_id = lobby.id),
    'messages', (select coalesce(jsonb_agg(to_jsonb(msg) - 'lobby_id' order by msg.id), '[]'::jsonb)
      from (select * from private.trade_messages where lobby_id = lobby.id order by id desc limit 100) msg)
  );
end;
$$;

create function private.check_trade_offer(p_lobby uuid, p_cook uuid) returns void
language plpgsql set search_path = ''
as $$
begin
  if not exists (select 1 from private.trade_slots where lobby_id = p_lobby and cook_id = p_cook) then
    raise exception 'trade_empty_offer' using errcode = '22023';
  end if;
  if exists (
    select 1 from (
      select kind, item_key, sum(amount) as amount
      from private.trade_slots where lobby_id = p_lobby and cook_id = p_cook group by kind, item_key
    ) offer left join private.trade_assets(p_cook) asset using (kind, item_key)
    where asset.quantity is null or asset.quantity < offer.amount
  ) then
    raise exception 'trade_asset_unavailable' using errcode = '22023';
  end if;
end;
$$;

create function private.deliver_trade_offer(p_lobby uuid, p_sender uuid, p_recipient uuid) returns void
language plpgsql set search_path = ''
as $$
declare
  offered record;
  receipt jsonb := '[]'::jsonb;
  crate_type text;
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
          and request_id = offered.item_key::uuid returning crate_id into strict crate_type;
    end case;
    receipt := receipt || jsonb_build_array(jsonb_build_object(
      'kind', offered.kind, 'item_key', coalesce(crate_type, offered.item_key),
      'label', offered.label, 'amount', offered.amount));
  end loop;
  insert into private.trade_deliveries (lobby_id, recipient_id, sender_name, items)
    values (p_lobby, p_recipient, coalesce((select nullif(trim(display_name), '')
      from public.profiles where id = p_sender), 'Chef'), receipt);
end;
$$;

create function public.update_trade(
  p_lobby_id uuid, p_command text, p_revision integer,
  p_slot integer default null, p_kind text default null, p_key text default null, p_amount integer default null
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  lobby private.trade_lobbies%rowtype;
  partner uuid;
  asset record;
  own_value bigint;
  other_value bigint;
  quantity integer;
  own_revision integer;
begin
  select * into lobby from private.trade_lobbies where id = p_lobby_id and cook in (initiator_id, recipient_id);
  if not found then raise exception 'trade_not_found' using errcode = '42501'; end if;
  partner := case cook when lobby.initiator_id then lobby.recipient_id else lobby.initiator_id end;
  perform private.lock_cook_pair(cook, partner);
  perform private.require_trade_friend(cook, partner);
  select * into strict lobby from private.trade_lobbies where id = p_lobby_id for update;
  if p_command = 'confirm' and lobby.status = 'completed' and p_revision = lobby.revision then return; end if;
  if lobby.status <> 'open' or lobby.updated_at <= now() - interval '24 hours' then
    raise exception 'trade_unavailable' using errcode = '42501';
  end if;
  own_revision := case cook when lobby.initiator_id then lobby.initiator_offer_revision
    else lobby.recipient_offer_revision end;
  -- Both chefs can edit in parallel. Confirmations always cover the whole snapshot.
  if p_revision is null or p_revision > lobby.revision or p_revision < own_revision
    or (p_command = 'confirm' and p_revision <> lobby.revision) then
    raise exception 'trade_offer_changed' using errcode = '22023';
  end if;

  case p_command
    when 'edit' then
      if cook = any(lobby.locked_by) or p_slot is null or p_slot not between 1 and 8 then
        raise exception 'trade_slot_locked' using errcode = '22023';
      end if;
      delete from private.trade_slots where lobby_id = p_lobby_id and cook_id = cook and slot = p_slot;
      if p_kind is not null then
        select * into asset from private.trade_assets(cook) where kind = p_kind and item_key = p_key;
        quantity := case when p_kind = 'crumbs' then p_amount else 1 end;
        if not found or quantity is null or quantity < 1 or quantity > asset.quantity or
          (select coalesce(sum(amount), 0) from private.trade_slots
            where lobby_id = p_lobby_id and cook_id = cook and kind = p_kind and item_key = p_key)
            + quantity > asset.quantity then
          raise exception 'trade_asset_unavailable' using errcode = '22023';
        end if;
        if p_kind = 'crumbs' and exists (select 1 from private.trade_slots
            where lobby_id = p_lobby_id and cook_id = cook and kind = 'crumbs') then
          raise exception 'trade_crumbs_slot' using errcode = '22023';
        end if;
        insert into private.trade_slots (lobby_id, cook_id, slot, kind, item_key, label, art_id, amount, value)
          values (p_lobby_id, cook, p_slot, asset.kind, asset.item_key, asset.label, asset.art_id, quantity, asset.value * quantity);
      end if;
      lobby.revision := lobby.revision + 1;
    when 'lock' then
      if cook = any(lobby.locked_by) then return; end if;
      perform private.check_trade_offer(p_lobby_id, cook);
      if partner = any(lobby.locked_by) then
        select coalesce(sum(value) filter (where cook_id = cook), 0),
          coalesce(sum(value) filter (where cook_id = partner), 0)
          into own_value, other_value from private.trade_slots where lobby_id = p_lobby_id;
        if greatest(own_value, other_value) > 50 * least(own_value, other_value) then
          raise exception 'trade_value_gap' using errcode = '22023';
        end if;
      end if;
      lobby.locked_by := array_append(lobby.locked_by, cook);
    when 'unlock' then
      if not (cook = any(lobby.locked_by)) then return; end if;
      lobby.locked_by := array_remove(lobby.locked_by, cook);
      lobby.confirmed_by := '{}';
      lobby.revision := lobby.revision + 1;
    when 'confirm' then
      if cardinality(lobby.locked_by) <> 2 then
        raise exception 'trade_requires_locks' using errcode = '22023';
      end if;
      if cook = any(lobby.confirmed_by) then return; end if;
      lobby.confirmed_by := array_append(lobby.confirmed_by, cook);
      if cardinality(lobby.confirmed_by) = 2 then
        -- Shop, equip, gifting, and crate opening serialize with these same locks.
        perform 1 from public.wallets where user_id in (cook, partner) order by user_id for update;
        perform private.check_trade_offer(p_lobby_id, cook);
        perform private.check_trade_offer(p_lobby_id, partner);
        perform private.deliver_trade_offer(p_lobby_id, cook, partner);
        perform private.deliver_trade_offer(p_lobby_id, partner, cook);
        lobby.status := 'completed';
      end if;
    else raise exception 'invalid_trade_command' using errcode = '22023';
  end case;
  update private.trade_lobbies set status = lobby.status, revision = lobby.revision,
    initiator_offer_revision = case when cook = lobby.initiator_id and p_command in ('edit', 'unlock')
      then lobby.revision else lobby.initiator_offer_revision end,
    recipient_offer_revision = case when cook = lobby.recipient_id and p_command in ('edit', 'unlock')
      then lobby.revision else lobby.recipient_offer_revision end,
    locked_by = lobby.locked_by, confirmed_by = lobby.confirmed_by, updated_at = now()
    where id = p_lobby_id;
end;
$$;

create function public.trade_inbox() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', lobby_id, 'sender', sender_name, 'items', items)
    order by created_at desc), '[]'::jsonb)
  from private.trade_deliveries where recipient_id = private.require_cook() and claimed_at is null;
$$;

create function public.claim_trade(p_lobby_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  receipt private.trade_deliveries%rowtype;
  item record;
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
        insert into private.cosmetic_crate_purchases (user_id, request_id, crate_id)
          values (cook, gen_random_uuid(), item.item_key);
    end case;
  end loop;
  update private.trade_deliveries set claimed_at = now() where lobby_id = p_lobby_id and recipient_id = cook;
end;
$$;

revoke execute on function private.trade_assets(uuid), private.check_trade_offer(uuid, uuid),
  private.deliver_trade_offer(uuid, uuid, uuid) from public, anon, authenticated;
revoke execute on function public.trade_lobby(uuid), public.trade_inventory(uuid), public.trade_inbox(),
  public.update_trade(uuid, text, integer, integer, text, text, integer), public.claim_trade(uuid) from public, anon;
grant execute on function public.trade_lobby(uuid), public.trade_inventory(uuid), public.trade_inbox(),
  public.update_trade(uuid, text, integer, integer, text, text, integer), public.claim_trade(uuid) to authenticated;
