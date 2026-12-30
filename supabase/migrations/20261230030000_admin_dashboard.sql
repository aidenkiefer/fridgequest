-- The admin dashboard. Admins are listed in a private table that no client can
-- read or write, and every function here checks it. Add an admin by hand in SQL:
--   insert into private.admins (user_id) select id from auth.users where email = '…';
create table private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);
revoke all on private.admins from public, anon, authenticated;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'is_anonymous', 'false') <> 'true'
    and exists (select 1 from private.admins where user_id = (select auth.uid()));
$$;

create function private.require_admin() returns void
language plpgsql stable set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'admin_required' using errcode = '42501'; end if;
end;
$$;

-- Players ------------------------------------------------------------------

create function public.admin_players() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', account.id,
      'name', profile.display_name,
      'email', account.email,
      'joined_at', account.created_at,
      'signed_in_at', account.last_sign_in_at,
      'crumbs', coalesce(wallet.crumbs, 0),
      'admin', exists (select 1 from private.admins where user_id = account.id)
    ) order by lower(profile.display_name) nulls last, account.email), '[]'::jsonb)
    from auth.users as account
    left join public.profiles as profile on profile.id = account.id
    left join public.wallets as wallet on wallet.user_id = account.id
    where not coalesce(account.is_anonymous, false) and account.deleted_at is null
  );
end;
$$;

alter table public.crumb_activity drop constraint crumb_activity_source_check;
alter table public.crumb_activity add constraint crumb_activity_source_check
  check (source in ('opening_balance', 'quest', 'meal', 'post', 'streak', 'shop', 'crate', 'admin'));

-- Adds or removes whole Crumbs and returns the new balance. The change goes in the
-- player's own activity list. The same request never applies twice.
create function public.admin_adjust_crumbs(p_player_id uuid, p_amount integer, p_request_id uuid) returns integer
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  if p_request_id is null or p_amount is null or p_amount = 0 or p_amount not between -100000 and 100000 then
    raise exception 'invalid_amount' using errcode = '22023';
  end if;
  if not exists (select 1 from auth.users where id = p_player_id) then
    raise exception 'player_not_found' using errcode = '22023';
  end if;
  perform private.apply_crumb_event(p_player_id, 'admin', p_request_id::text, p_amount * 100);
  return (select crumbs from public.wallets where user_id = p_player_id);
end;
$$;

-- Gifts from FridgeQuest ---------------------------------------------------

-- These need no friendship and leave nobody's inventory, so they are kept apart from
-- gifts between friends. Unfriending and blocking never touch them.
create table private.admin_gifts (
  -- The sender's request id, so a retry never sends twice.
  id uuid primary key,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  cosmetic_id text references public.cosmetics(id),
  crate_id text references private.cosmetic_crates(id),
  quantity integer not null check (quantity between 1 and 50),
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  constraint one_admin_gift check (num_nonnulls(cosmetic_id, crate_id) = 1)
);
create index waiting_admin_gifts on private.admin_gifts (recipient_id) where claimed_at is null;
revoke all on private.admin_gifts from public, anon, authenticated;

create function public.admin_send_gift(
  p_player_id uuid, p_cosmetic_id text, p_crate_id text, p_quantity integer, p_request_id uuid
) returns void
language plpgsql security definer set search_path = ''
as $$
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

  insert into private.admin_gifts (id, recipient_id, cosmetic_id, crate_id, quantity)
  values (p_request_id, p_player_id, p_cosmetic_id, p_crate_id, p_quantity)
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

-- The inbox and claiming now cover both kinds of gift. What friends send each other
-- still goes through the same code as before, moved out of the API.
alter function public.gift_inbox() set schema private;
alter function private.gift_inbox() rename to friend_gift_inbox;
create function public.gift_inbox() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
begin
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', gift.id, 'received', true, 'from_kitchen', true, 'friend_id', null, 'quantity', gift.quantity,
      'cosmetic_id', item.id, 'rarity', item.rarity,
      'crate_id', crate.id, 'crate_name', crate.name
    ) order by gift.created_at, gift.id), '[]'::jsonb)
    from private.admin_gifts as gift
    left join public.cosmetics as item on item.id = gift.cosmetic_id
    left join private.cosmetic_crates as crate on crate.id = gift.crate_id
    where gift.recipient_id = cook and gift.claimed_at is null
  ) || private.friend_gift_inbox();
end;
$$;

alter function public.claim_gift(uuid) set schema private;
alter function private.claim_gift(uuid) rename to claim_friend_gift;
create function public.claim_gift(p_gift_id uuid) returns void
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
    insert into private.cosmetic_crate_purchases (user_id, request_id, crate_id)
    select cook, gen_random_uuid(), gift.crate_id from generate_series(1, gift.quantity);
  else
    insert into public.owned_cosmetics (user_id, cosmetic_id, quantity) values (cook, gift.cosmetic_id, gift.quantity)
    on conflict (user_id, cosmetic_id) do update set quantity = owned_cosmetics.quantity + excluded.quantity;
  end if;
end;
$$;

-- The live shop ------------------------------------------------------------

-- An admin's own picks sit on top of the automatic rotation. The rotation still makes
-- and records its picks underneath, so a change here never moves the timer, the
-- rotation's history or a later week. A null column means the automatic pick.
create table private.shop_week_picks (
  week_start date primary key,
  cosmetic_ids text[] check (cardinality(cosmetic_ids) between 1 and 12),
  crate_id text references private.cosmetic_crates(id)
);
create table private.shop_month_picks (
  month_start date primary key,
  set_id text not null references private.legendary_sets(id)
);
revoke all on private.shop_week_picks, private.shop_month_picks from public, anon, authenticated;

alter function private.shop_stock(date) rename to rotation_stock;
create function private.shop_stock(p_week_start date) returns text[]
language plpgsql volatile set search_path = ''
as $$
declare
  picks text[];
begin
  select array_agg(item.id order by item.price, item.slot desc, item.id) into picks
  from private.shop_week_picks as pick
  join public.cosmetics as item on item.id = any(pick.cosmetic_ids)
  where pick.week_start = p_week_start;
  return coalesce(picks, private.rotation_stock(p_week_start));
end;
$$;

alter function private.crate_for_week(date) rename to rotation_crate;
create function private.crate_for_week(p_week_start date) returns text
language plpgsql volatile set search_path = ''
as $$
declare
  pick text;
begin
  select crate_id into pick from private.shop_week_picks where week_start = p_week_start;
  -- A picked box that was retired since gives way to the automatic one.
  if pick is not null and private.crate_ready(pick) then return pick; end if;
  return private.rotation_crate(p_week_start);
end;
$$;

alter function private.legendary_set_for_month(date) rename to rotation_set;
create function private.legendary_set_for_month(p_month_start date) returns text
language plpgsql volatile set search_path = ''
as $$
begin
  return coalesce(
    (select set_id from private.shop_month_picks where month_start = p_month_start),
    private.rotation_set(p_month_start)
  );
end;
$$;

-- What is on sale now, what the rotation picked by itself, and what it takes next.
create function public.admin_shop() returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  week date := private.shop_week_at(now());
  month date := private.shop_month_at(now());
  auto_pieces text[];
  auto_crate text;
  auto_set text;
begin
  perform private.require_admin();
  -- The rotation settles first, so its history is the same with or without picks.
  auto_crate := private.rotation_crate(week);
  auto_pieces := private.rotation_stock(week);
  auto_set := private.rotation_set(month);
  return jsonb_build_object(
    'week_start', week,
    'week_ends_at', (week + interval '7 days') at time zone 'America/Chicago',
    'month_start', month,
    'month_ends_at', (month + interval '1 month') at time zone 'America/Chicago',
    'auto', jsonb_build_object('pieces', to_jsonb(auto_pieces), 'box', auto_crate, 'set', auto_set),
    'picked', jsonb_build_object(
      'pieces', (select to_jsonb(cosmetic_ids) from private.shop_week_picks where week_start = week),
      'box', (select crate_id from private.shop_week_picks where week_start = week),
      'set', (select set_id from private.shop_month_picks where month_start = month)
    ),
    -- The same turns as rotation_crate and rotation_set.
    'next_boxes', (
      select coalesce(jsonb_agg(crate.id order by last.week nulls first, crate.position), '[]'::jsonb)
      from private.cosmetic_crates as crate
      left join lateral (
        select max(week_start) as week from private.crate_weeks where crate_id = crate.id and week_start <= week
      ) as last on true
      where private.crate_ready(crate.id)
    ),
    'next_sets', (
      select coalesce(jsonb_agg(item_set.id order by last.month nulls first, item_set.position), '[]'::jsonb)
      from private.legendary_sets as item_set
      left join lateral (
        select max(month_start) as month from private.legendary_months where set_id = item_set.id and month_start <= month
      ) as last on true
    )
  );
end;
$$;

-- Replaces the live shop at once. A null pick goes back to the automatic one. The page
-- sends the week and month it was showing, so a save never lands in a shop that has
-- since rolled over.
create function public.admin_save_shop(
  p_week_start date, p_month_start date, p_pieces text[], p_box_id text, p_set_id text
) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  if p_week_start is distinct from private.shop_week_at(now()) or p_month_start is distinct from private.shop_month_at(now()) then
    raise exception 'shop_rolled_over' using errcode = '22023';
  end if;
  if p_pieces is not null and (
    cardinality(p_pieces) not between 1 and 12
    or (select count(*) from public.cosmetics where id = any(p_pieces) and not starter) <> cardinality(p_pieces)
  ) then
    raise exception 'invalid_pieces' using errcode = '22023';
  end if;
  if p_box_id is not null and not coalesce(private.crate_ready(p_box_id), false) then
    raise exception 'invalid_box' using errcode = '22023';
  end if;
  if p_set_id is not null and not exists (select 1 from private.legendary_sets where id = p_set_id) then
    raise exception 'invalid_set' using errcode = '22023';
  end if;
  perform private.rotation_crate(p_week_start), private.rotation_stock(p_week_start), private.rotation_set(p_month_start);

  insert into private.shop_week_picks (week_start, cosmetic_ids, crate_id) values (p_week_start, p_pieces, p_box_id)
  on conflict (week_start) do update set cosmetic_ids = excluded.cosmetic_ids, crate_id = excluded.crate_id;
  if p_set_id is null then
    delete from private.shop_month_picks where month_start = p_month_start;
  else
    insert into private.shop_month_picks (month_start, set_id) values (p_month_start, p_set_id)
    on conflict (month_start) do update set set_id = excluded.set_id;
  end if;
end;
$$;

-- The catalog --------------------------------------------------------------

create function public.admin_catalog() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  return jsonb_build_object(
    'pieces', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'price', price, 'rarity', rarity, 'shape', shape, 'distribution', distribution, 'starter', starter
      ) order by name, id), '[]'::jsonb)
      from public.cosmetics
    ),
    'boxes', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', crate.id, 'name', crate.name, 'price', crate.price, 'ready', private.crate_ready(crate.id),
        'chances', (
          select coalesce(jsonb_agg(jsonb_build_object(
            'rarity', chance.rarity,
            'per_thousand', chance.per_thousand,
            'items', (
              select coalesce(jsonb_agg(item.id order by item.id), '[]'::jsonb)
              from private.cosmetic_crate_loot as loot
              join public.cosmetics as item on item.id = loot.cosmetic_id
              where loot.crate_id = crate.id and item.rarity = chance.rarity and not item.starter
            )
          ) order by array_position(array['common', 'uncommon', 'rare', 'legendary'], chance.rarity)), '[]'::jsonb)
          from private.cosmetic_crate_chances as chance where chance.crate_id = crate.id
        )
      ) order by crate.position), '[]'::jsonb)
      from private.cosmetic_crates as crate
    ),
    'sets', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'name', name, 'items', jsonb_build_array(hat_id, apron_id)
      ) order by position), '[]'::jsonb)
      from private.legendary_sets
    )
  );
end;
$$;

-- Reports ------------------------------------------------------------------

-- Reports nobody has reviewed, oldest first, with the reported content as it is now.
-- Content that was deleted since comes back as null.
create function public.admin_reports() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', report.id, 'kind', report.target_kind, 'reason', report.reason, 'created_at', report.created_at,
      'reporter', reporter.display_name,
      'reported', reported.display_name,
      'reported_email', account.email,
      'text', case report.target_kind
        when 'profile' then reported.display_name
        when 'photo' then meal.title
        else comment.body
      end,
      'photo_path', meal.photo_path
    ) order by report.created_at, report.id), '[]'::jsonb)
    from public.content_reports as report
    left join public.profiles as reporter on reporter.id = report.reporter_id
    left join public.profiles as reported on reported.id = report.reported_cook_id
    left join auth.users as account on account.id = report.reported_cook_id
    left join public.meals as meal on report.target_kind = 'photo' and meal.id = report.target_id
    left join public.meal_comments as comment on report.target_kind = 'comment' and comment.id = report.target_id
    where report.reviewed_at is null
  );
end;
$$;

create function public.admin_review_report(p_report_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform private.require_admin();
  update public.content_reports set reviewed_at = coalesce(reviewed_at, now()) where id = p_report_id;
  if not found then raise exception 'report_not_found' using errcode = '22023'; end if;
end;
$$;

-- An admin can open a photo only while a report about it is waiting for review.
create function private.can_review_photo(p_path text) returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.is_admin() and exists (
    select 1 from public.content_reports as report
    join public.meals as meal on meal.id = report.target_id
    where report.target_kind = 'photo' and report.reviewed_at is null and meal.photo_path = p_path
  );
$$;
create policy review_reported_meal_photos on storage.objects for select to authenticated
  using (bucket_id = 'meal-photos' and private.can_review_photo(name));

revoke execute on function private.require_admin(), private.friend_gift_inbox(), private.claim_friend_gift(uuid),
  private.shop_stock(date), private.crate_for_week(date), private.legendary_set_for_month(date),
  private.rotation_stock(date), private.rotation_crate(date), private.rotation_set(date),
  private.can_review_photo(text), public.is_admin(), public.gift_inbox(), public.claim_gift(uuid),
  public.admin_players(), public.admin_adjust_crumbs(uuid, integer, uuid),
  public.admin_send_gift(uuid, text, text, integer, uuid), public.admin_shop(),
  public.admin_save_shop(date, date, text[], text, text), public.admin_catalog(), public.admin_reports(),
  public.admin_review_report(uuid) from public, anon;
revoke execute on function private.friend_gift_inbox(), private.claim_friend_gift(uuid) from authenticated;
grant execute on function private.can_review_photo(text), public.is_admin(), public.gift_inbox(), public.claim_gift(uuid),
  public.admin_players(), public.admin_adjust_crumbs(uuid, integer, uuid),
  public.admin_send_gift(uuid, text, text, integer, uuid), public.admin_shop(),
  public.admin_save_shop(date, date, text[], text, text), public.admin_catalog(), public.admin_reports(),
  public.admin_review_report(uuid) to authenticated;
