-- Each shop purchase gets its own receipt. The receipt used to be the piece's id alone,
-- so buying a piece again after giving it away looked like a retry and cost nothing.
-- Owning the piece still stops a double tap from buying twice.
create or replace function public.buy_cosmetic(p_cosmetic_id text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  item public.cosmetics%rowtype;
  balance integer;
begin
  select * into item from public.cosmetics where id = p_cosmetic_id;
  if not found then
    raise exception 'cosmetic_unavailable' using errcode = '22023';
  end if;
  perform private.ensure_rewards(cook);
  perform 1 from public.wallets where user_id = cook for update;

  if item.starter or exists (
    select 1 from public.owned_cosmetics where user_id = cook and cosmetic_id = item.id
  ) then
    raise exception 'already_owned' using errcode = '22023';
  end if;
  if not (
    item.id = any(private.shop_stock(private.shop_week_at(now())))
    or item.id = any(coalesce(private.legendary_stock(private.shop_month_at(now())), '{}'))
  ) then
    raise exception 'not_in_shop' using errcode = '22023';
  end if;

  perform private.apply_crumb_event(cook, 'shop', item.id || '/' || gen_random_uuid(), -item.price * 100);
  insert into public.owned_cosmetics (user_id, cosmetic_id) values (cook, item.id);
  select crumbs into balance from public.wallets where user_id = cook;
  return jsonb_build_object('id', item.id, 'crumbs', balance);
end;
$$;
