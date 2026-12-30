-- Gifts wait in the friend's inbox until claimed, and can hold any cosmetic
-- that is not a starter piece or any unopened loot box. A gift leaves the
-- sender's inventory when it is sent and comes back if it is never claimed.
alter table private.cosmetic_gifts
  add column id uuid not null default gen_random_uuid() unique,
  -- A box gift uses the box's own purchase id as its request id.
  add column crate_id text references private.cosmetic_crates(id),
  add column claimed_at timestamptz,
  alter column cosmetic_id drop not null,
  add constraint one_gift check (num_nonnulls(cosmetic_id, crate_id) = 1);
-- Earlier gifts were delivered at once.
update private.cosmetic_gifts set claimed_at = created_at;
create index waiting_gifts on private.cosmetic_gifts (recipient_id) where claimed_at is null;

alter table private.cosmetic_crate_purchases add column given boolean not null default false;

-- A box that was given away cannot be opened by the cook who bought it.
alter function private.open_purchase(uuid, uuid) rename to roll_purchase;
create function private.open_purchase(p_cook uuid, p_request_id uuid) returns jsonb
language plpgsql set search_path = ''
as $$
begin
  if exists (
    select 1 from private.cosmetic_crate_purchases where user_id = p_cook and request_id = p_request_id and given
  ) then
    raise exception 'crate_not_found' using errcode = '22023';
  end if;
  return private.roll_purchase(p_cook, p_request_id);
end;
$$;

create or replace function public.saved_crates() returns jsonb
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
    where bought.user_id = cook and not bought.given and not exists (
      select 1 from private.cosmetic_crate_openings as opened
      where opened.user_id = cook and opened.request_id = bought.request_id
    )
  );
end;
$$;

-- Deleting an unclaimed gift returns it, whatever caused the delete: the sender
-- took it back, the friendship ended, or the friend's account was deleted.
create function private.return_gift() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from auth.users where id = old.sender_id) then return null; end if;
  if old.crate_id is not null then
    update private.cosmetic_crate_purchases set given = false
    where user_id = old.sender_id and request_id = old.request_id;
  else
    insert into public.owned_cosmetics (user_id, cosmetic_id) values (old.sender_id, old.cosmetic_id)
    on conflict (user_id, cosmetic_id) do update set quantity = owned_cosmetics.quantity + 1;
  end if;
  return null;
end;
$$;
create trigger return_unclaimed_gift after delete on private.cosmetic_gifts
  for each row when (old.claimed_at is null) execute function private.return_gift();

-- Unfriending and blocking both delete the friendship.
create function private.return_gifts_between() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  delete from private.cosmetic_gifts
  where claimed_at is null and (
    (sender_id = old.requester_id and recipient_id = old.addressee_id)
    or (sender_id = old.addressee_id and recipient_id = old.requester_id)
  );
  return null;
end;
$$;
create trigger return_gifts_between_friends after delete on public.friendships
  for each row when (old.status = 'accepted') execute function private.return_gifts_between();

-- Checks and records a gift. Returns false when this request was already sent.
create function private.start_gift(
  p_cook uuid, p_friend_id uuid, p_request_id uuid, p_cosmetic_id text, p_crate_id text
) returns boolean
language plpgsql set search_path = ''
as $$
declare
  receipt private.cosmetic_gifts%rowtype;
begin
  if p_friend_id is null or p_friend_id = p_cook or p_request_id is null then
    raise exception 'invalid_gift' using errcode = '22023';
  end if;
  perform private.lock_cook_pair(p_cook, p_friend_id);
  perform private.ensure_rewards(p_cook);
  perform 1 from public.wallets where user_id = p_cook for update;

  select * into receipt from private.cosmetic_gifts where sender_id = p_cook and request_id = p_request_id;
  if found then
    if receipt.recipient_id <> p_friend_id or receipt.cosmetic_id is distinct from p_cosmetic_id
      or receipt.crate_id is distinct from p_crate_id then
      raise exception 'request_id_reused' using errcode = '22023';
    end if;
    return false;
  end if;

  -- Holding the friendship makes unfriending wait, so it always sees this gift.
  perform 1 from public.friendships
  where status = 'accepted' and least(requester_id, addressee_id) = least(p_cook, p_friend_id)
    and greatest(requester_id, addressee_id) = greatest(p_cook, p_friend_id)
  for share;
  if not found or not private.are_friends(p_cook, p_friend_id) then
    raise exception 'gift_requires_friend' using errcode = '42501';
  end if;

  insert into private.cosmetic_gifts (sender_id, recipient_id, request_id, cosmetic_id, crate_id)
  values (p_cook, p_friend_id, p_request_id, p_cosmetic_id, p_crate_id);
  return true;
end;
$$;

-- Sends one copy of a piece, even the last one. A worn last copy comes off.
create or replace function public.gift_cosmetic(
  p_friend_id uuid, p_cosmetic_id text, p_request_id uuid
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
begin
  if not exists (select 1 from public.cosmetics where id = p_cosmetic_id and not starter) then
    raise exception 'gift_unavailable' using errcode = '22023';
  end if;
  if not private.start_gift(cook, p_friend_id, p_request_id, p_cosmetic_id, null) then return; end if;

  update public.owned_cosmetics set quantity = quantity - 1
  where user_id = cook and cosmetic_id = p_cosmetic_id and quantity > 1;
  if found then return; end if;
  delete from public.owned_cosmetics where user_id = cook and cosmetic_id = p_cosmetic_id;
  if not found then raise exception 'gift_unavailable' using errcode = '22023'; end if;
  update public.profiles set
    apron = case apron when p_cosmetic_id then 'white' else apron end,
    hat = case hat when p_cosmetic_id then 'toque' else hat end,
    kitchen_background = case kitchen_background when p_cosmetic_id then 'cream' else kitchen_background end
  where id = cook and p_cosmetic_id in (apron, hat, kitchen_background);
end;
$$;

-- Sends an unopened box. Sending the same box again is a retry.
create function public.gift_saved_crate(p_friend_id uuid, p_saved_id uuid) returns void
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
  update private.cosmetic_crate_purchases set given = true where user_id = cook and request_id = p_saved_id;
end;
$$;

create function public.claim_gift(p_gift_id uuid) returns void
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
    insert into private.cosmetic_crate_purchases (user_id, request_id, crate_id)
    values (cook, gen_random_uuid(), gift.crate_id);
  else
    insert into public.owned_cosmetics (user_id, cosmetic_id) values (cook, gift.cosmetic_id)
    on conflict (user_id, cosmetic_id) do update set quantity = owned_cosmetics.quantity + 1;
  end if;
end;
$$;

create function public.take_back_gift(p_gift_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
begin
  delete from private.cosmetic_gifts where id = p_gift_id and sender_id = cook and claimed_at is null;
  if not found then raise exception 'gift_not_found' using errcode = '22023'; end if;
end;
$$;

-- Unclaimed gifts to and from this cook, oldest first.
create function public.gift_inbox() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
begin
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', gift.id,
      'received', gift.recipient_id = cook,
      'friend_id', case when gift.recipient_id = cook then gift.sender_id else gift.recipient_id end,
      'cosmetic_id', item.id, 'rarity', item.rarity,
      'crate_id', crate.id, 'crate_name', crate.name
    ) order by gift.created_at, gift.id), '[]'::jsonb)
    from private.cosmetic_gifts as gift
    left join public.cosmetics as item on item.id = gift.cosmetic_id
    left join private.cosmetic_crates as crate on crate.id = gift.crate_id
    where gift.claimed_at is null and cook in (gift.recipient_id, gift.sender_id)
  );
end;
$$;

revoke execute on function private.open_purchase(uuid, uuid), private.return_gift(), private.return_gifts_between(),
  private.start_gift(uuid, uuid, uuid, text, text), public.gift_saved_crate(uuid, uuid), public.claim_gift(uuid),
  public.take_back_gift(uuid), public.gift_inbox() from public, anon;
grant execute on function public.gift_saved_crate(uuid, uuid), public.claim_gift(uuid),
  public.take_back_gift(uuid), public.gift_inbox() to authenticated;
