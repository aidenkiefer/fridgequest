-- The picture a cook chose for a custom item, as "shape:color:pattern:cap". The app
-- checks the names and ignores any it no longer draws. Null follows the item name.
alter table public.pantry_items
  add column custom_look text,
  add constraint custom_look_on_custom_items check (
    custom_look is null
    or (
      ingredient_id is null
      and length(custom_look) <= 60
      and custom_look ~ '^[a-z]+(:[a-z]+){3}$'
    )
  );
