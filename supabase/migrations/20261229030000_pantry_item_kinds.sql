create type public.pantry_kind as enum ('regular', 'staple', 'leftover', 'ready_meal');
create type public.recipe_usage as enum ('ingredient', 'addon_only', 'excluded');

-- The starter catalog in src/lib/pantry/staples.ts defines the legacy staple IDs.
create function private.default_pantry_kind(p_ingredient_id text)
returns public.pantry_kind
language sql immutable set search_path = ''
as $$
  select case
    when p_ingredient_id in ('salt', 'oil', 'eggs', 'rice', 'milk', 'bread')
      then 'staple'::public.pantry_kind
    else 'regular'::public.pantry_kind
  end;
$$;

revoke execute on function private.default_pantry_kind(text) from public;
grant execute on function private.default_pantry_kind(text) to authenticated, service_role;

alter table public.pantry_items
  add column pantry_kind public.pantry_kind,
  add column recipe_usage public.recipe_usage;

update public.pantry_items
set pantry_kind = private.default_pantry_kind(ingredient_id),
    recipe_usage = 'ingredient';

create function private.apply_pantry_item_insert_defaults()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.pantry_kind is null then
    new.pantry_kind := private.default_pantry_kind(new.ingredient_id);
  end if;

  if new.recipe_usage is null then
    new.recipe_usage := case
      when new.pantry_kind in ('leftover', 'ready_meal')
        then 'excluded'::public.recipe_usage
      else 'ingredient'::public.recipe_usage
    end;
  end if;

  return new;
end;
$$;

revoke execute on function private.apply_pantry_item_insert_defaults() from public;

create trigger pantry_item_insert_defaults
before insert on public.pantry_items
for each row execute function private.apply_pantry_item_insert_defaults();

-- Cast from text so Postgres retains a default in its catalog. The insert trigger
-- supplies the actual values after it can see the other fields on the row.
alter table public.pantry_items
  alter column pantry_kind set default (null::text)::public.pantry_kind,
  alter column recipe_usage set default (null::text)::public.recipe_usage,
  alter column pantry_kind set not null,
  alter column recipe_usage set not null;

comment on column public.pantry_items.pantry_kind is
  'Inventory presentation and grouping, independent of recipe eligibility.';
comment on column public.pantry_items.recipe_usage is
  'Recipe eligibility policy for this lot, independent of pantry grouping.';
