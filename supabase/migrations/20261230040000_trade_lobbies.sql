-- Trade invitations and chat are private to the two accepted friends.
create table private.trade_lobbies (
  id uuid primary key default gen_random_uuid(),
  initiator_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'open', 'declined', 'cancelled', 'completed')),
  revision integer not null default 0,
  initiator_offer_revision integer not null default 0,
  recipient_offer_revision integer not null default 0,
  locked_by uuid[] not null default '{}',
  confirmed_by uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (initiator_id <> recipient_id)
);

create unique index one_live_trade_per_pair on private.trade_lobbies
  (least(initiator_id, recipient_id), greatest(initiator_id, recipient_id))
  where status in ('pending', 'open');

create index pending_trades_by_recipient on private.trade_lobbies (recipient_id, created_at)
  where status = 'pending';
create index trade_invites_by_initiator on private.trade_lobbies (initiator_id, created_at);

create table private.trade_messages (
  id bigint generated always as identity primary key,
  lobby_id uuid not null references private.trade_lobbies(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index trade_messages_by_lobby on private.trade_messages (lobby_id, id);

alter table private.trade_lobbies enable row level security;
alter table private.trade_messages enable row level security;
revoke all on private.trade_lobbies, private.trade_messages from public, anon, authenticated;

-- Serialize against friendship deletion before locking a lobby.
create function private.require_trade_friend(p_first uuid, p_second uuid) returns void
language plpgsql set search_path = ''
as $$
begin
  perform 1 from public.friendships where status = 'accepted'
    and least(requester_id, addressee_id) = least(p_first, p_second)
    and greatest(requester_id, addressee_id) = greatest(p_first, p_second) for share;
  if not found or not private.are_friends(p_first, p_second) then
    raise exception 'trade_requires_friend' using errcode = '42501';
  end if;
end;
$$;
revoke execute on function private.require_trade_friend(uuid, uuid) from public, anon, authenticated;

create function public.invite_trade(p_friend_id uuid) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  lobby uuid;
begin
  if p_friend_id is null or p_friend_id = cook then
    raise exception 'invalid_trade_partner' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('trade-invite:' || cook::text, 0));
  perform private.lock_cook_pair(cook, p_friend_id);
  perform private.require_trade_friend(cook, p_friend_id);
  update private.trade_lobbies set status = 'cancelled'
    where status in ('pending', 'open') and updated_at <= now() - interval '24 hours'
      and least(initiator_id, recipient_id) = least(cook, p_friend_id)
      and greatest(initiator_id, recipient_id) = greatest(cook, p_friend_id);
  select id into lobby from private.trade_lobbies
    where status in ('pending', 'open')
      and least(initiator_id, recipient_id) = least(cook, p_friend_id)
      and greatest(initiator_id, recipient_id) = greatest(cook, p_friend_id);
  if found then return lobby; end if;
  if (select count(*) from private.trade_lobbies
      where initiator_id = cook and created_at > now() - interval '1 minute') >= 10 then
    raise exception 'trade_rate_limit' using errcode = '22023';
  end if;
  insert into private.trade_lobbies (initiator_id, recipient_id)
    values (cook, p_friend_id) returning id into lobby;
  return lobby;
end;
$$;

create function public.respond_trade(p_lobby_id uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  lobby private.trade_lobbies%rowtype;
begin
  if p_accept is null then raise exception 'invalid_response' using errcode = '22023'; end if;
  select * into lobby from private.trade_lobbies where id = p_lobby_id;
  if not found or lobby.recipient_id <> cook then
    raise exception 'trade_not_found' using errcode = '42501';
  end if;
  perform private.lock_cook_pair(lobby.initiator_id, lobby.recipient_id);
  perform private.require_trade_friend(lobby.initiator_id, lobby.recipient_id);
  select * into strict lobby from private.trade_lobbies where id = p_lobby_id for update;
  if (p_accept and lobby.status = 'open') or (not p_accept and lobby.status = 'declined') then return; end if;
  if lobby.status <> 'pending' or lobby.updated_at <= now() - interval '24 hours' then
    raise exception 'trade_not_pending' using errcode = '22023';
  end if;
  update private.trade_lobbies set status = case when p_accept then 'open' else 'declined' end,
    updated_at = now() where id = p_lobby_id;
end;
$$;

create function public.send_trade_message(p_lobby_id uuid, p_body text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  lobby private.trade_lobbies%rowtype;
  cleaned text := trim(p_body);
begin
  if cleaned is null or char_length(cleaned) not between 1 and 500 then
    raise exception 'invalid_message' using errcode = '22023';
  end if;
  select * into lobby from private.trade_lobbies where id = p_lobby_id;
  if not found or cook not in (lobby.initiator_id, lobby.recipient_id) then
    raise exception 'trade_not_found' using errcode = '42501';
  end if;
  perform private.lock_cook_pair(lobby.initiator_id, lobby.recipient_id);
  perform private.require_trade_friend(lobby.initiator_id, lobby.recipient_id);
  select * into strict lobby from private.trade_lobbies where id = p_lobby_id for update;
  if lobby.status <> 'open' or lobby.updated_at <= now() - interval '24 hours' then
    raise exception 'trade_unavailable' using errcode = '42501';
  end if;
  if (select count(*) from private.trade_messages where lobby_id = p_lobby_id
      and sender_id = cook and created_at > now() - interval '10 seconds') >= 5 then
    raise exception 'trade_rate_limit' using errcode = '22023';
  end if;
  insert into private.trade_messages (lobby_id, sender_id, body) values (p_lobby_id, cook, cleaned);
  update private.trade_lobbies set updated_at = now() where id = p_lobby_id;
end;
$$;

create function public.pending_trade_invites() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
begin
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', lobby.id, 'initiator_id', lobby.initiator_id,
      'name', coalesce(nullif(trim(profile.display_name), ''), 'Chef'),
      'created_at', lobby.created_at
    ) order by lobby.created_at), '[]'::jsonb)
    from private.trade_lobbies lobby
    left join public.profiles profile on profile.id = lobby.initiator_id
    where lobby.recipient_id = cook and lobby.status = 'pending'
      and lobby.updated_at > now() - interval '24 hours'
      and private.are_friends(lobby.initiator_id, cook)
  );
end;
$$;

create function public.cancel_trade(p_lobby_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  lobby private.trade_lobbies%rowtype;
begin
  select * into lobby from private.trade_lobbies
    where id = p_lobby_id and cook in (initiator_id, recipient_id);
  if not found then raise exception 'trade_not_found' using errcode = '42501'; end if;
  perform private.lock_cook_pair(lobby.initiator_id, lobby.recipient_id);
  update private.trade_lobbies set status = 'cancelled', updated_at = now()
    where id = p_lobby_id and status in ('pending', 'open');
end;
$$;

-- Revoke the live lobby when a friendship is removed or blocked.
create function private.cancel_trade_on_unfriend() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update private.trade_lobbies set status = 'cancelled', updated_at = now()
  where status in ('pending', 'open') and (
    (initiator_id = old.requester_id and recipient_id = old.addressee_id)
    or (initiator_id = old.addressee_id and recipient_id = old.requester_id)
  );
  return old;
end;
$$;
create trigger cancel_trades_on_unfriend after delete on public.friendships
  for each row when (old.status = 'accepted') execute function private.cancel_trade_on_unfriend();

revoke execute on function public.invite_trade(uuid), public.respond_trade(uuid, boolean),
  public.send_trade_message(uuid, text),
  public.pending_trade_invites(), public.cancel_trade(uuid),
  private.cancel_trade_on_unfriend() from public, anon;
grant execute on function public.invite_trade(uuid), public.respond_trade(uuid, boolean),
  public.send_trade_message(uuid, text),
  public.pending_trade_invites(), public.cancel_trade(uuid) to authenticated;
