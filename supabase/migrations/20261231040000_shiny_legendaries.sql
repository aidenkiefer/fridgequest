-- Shinies: 3 copies of one Legendary become a Shiny version of it, in a color the player
-- picks. Shiny is a rarity above Legendary, and each Shiny is a piece of its own, so
-- owning, wearing, gifting and trading one work like any other. The rows come in a later
-- migration, along with their art.
alter table public.cosmetics
  drop constraint cosmetics_rarity_check,
  add constraint cosmetics_rarity_check check (rarity in ('common', 'uncommon', 'rare', 'legendary', 'shiny')),
  add column shiny_of text references public.cosmetics(id),
  -- Never in the shop. Boxes and recycling can't draw one either, because neither has odds for a Shiny.
  add constraint shinies_are_made check (
    (rarity = 'shiny') = (shiny_of is not null) and (shiny_of is null or (distribution = 'reward' and not starter))
  );
create index shiny_cosmetics on public.cosmetics (shiny_of) where shiny_of is not null;

-- Uses up 3 copies of the Legendary that this Shiny is a version of. Sending the same
-- request again returns the same Shiny and uses nothing more.
create function public.unlock_shiny(p_shiny_id text, p_request_id uuid) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  cook uuid := private.require_cook();
  receipt private.cosmetic_recycles%rowtype;
  original text;
begin
  if p_request_id is null then raise exception 'request_required' using errcode = '22023'; end if;
  select shiny_of into original from public.cosmetics where id = p_shiny_id;
  if original is null then raise exception 'invalid_shiny' using errcode = '22023'; end if;
  perform private.ensure_rewards(cook);
  perform 1 from public.wallets where user_id = cook for update;

  select * into receipt from private.cosmetic_recycles where user_id = cook and request_id = p_request_id;
  if found then
    if receipt.cosmetic_id <> p_shiny_id then
      raise exception 'request_id_reused' using errcode = '22023';
    end if;
  else
    update public.owned_cosmetics set quantity = quantity - 3
    where user_id = cook and cosmetic_id = original and quantity > 3;
    if not found then
      delete from public.owned_cosmetics where user_id = cook and cosmetic_id = original and quantity = 3;
      if not found then raise exception 'recycle_unavailable' using errcode = '22023'; end if;
      -- A worn last copy comes off.
      update public.profiles set
        apron = case apron when original then 'white' else apron end,
        hat = case hat when original then 'toque' else hat end
      where id = cook and original in (apron, hat);
    end if;

    insert into private.cosmetic_recycles (user_id, request_id, used, cosmetic_id, is_new)
    values (cook, p_request_id, array_fill(original, array[3]), p_shiny_id, not exists (
      select 1 from public.owned_cosmetics where user_id = cook and cosmetic_id = p_shiny_id
    )) returning * into receipt;
    insert into public.owned_cosmetics (user_id, cosmetic_id) values (cook, p_shiny_id)
    on conflict (user_id, cosmetic_id) do update set quantity = owned_cosmetics.quantity + 1;
  end if;

  return jsonb_build_object(
    'id', p_shiny_id, 'rarity', 'shiny', 'is_new', receipt.is_new,
    'crumbs', (select crumbs from public.wallets where user_id = cook)
  );
end;
$$;

revoke execute on function public.unlock_shiny(text, uuid) from public, anon;
grant execute on function public.unlock_shiny(text, uuid) to authenticated;
