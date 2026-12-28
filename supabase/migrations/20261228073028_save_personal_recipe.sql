-- Keep the recipe ID (and any meals linked to it) when replacing the ordered rows.
create function public.save_personal_recipe(
  p_title text, p_ingredients jsonb, p_steps jsonb, p_recipe_id uuid default null
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_id uuid;
begin
  if auth.uid() is null or auth.jwt() ->> 'is_anonymous' = 'true' then
    raise exception 'Sign in to save a recipe' using errcode = '42501';
  end if;

  if coalesce(jsonb_array_length(p_ingredients), 0) not between 1 and 100
    or coalesce(jsonb_array_length(p_steps), 0) not between 1 and 100 then
    raise exception 'Expected 1–100 ingredients and steps' using errcode = '22023';
  end if;

  if p_recipe_id is null then
    insert into public.recipes (title) values (trim(p_title)) returning id into saved_id;
  else
    -- The update locks the parent before any children are replaced.
    update public.recipes set title = trim(p_title)
    where id = p_recipe_id and user_id = auth.uid() and source = 'personal'
    returning id into saved_id;
    if not found then
      raise exception 'Recipe unavailable' using errcode = '42501';
    end if;
    delete from public.recipe_ingredients where recipe_id = saved_id;
    delete from public.recipe_steps where recipe_id = saved_id;
  end if;

  -- Let the catalog FK, unit enum and measurement constraints validate each row.
  insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit)
  select saved_id, ordinality, item ->> 'ingredient_id', (item ->> 'quantity')::numeric,
    (item ->> 'unit')::public.quantity_unit
  from jsonb_array_elements(p_ingredients) with ordinality as ingredients(item, ordinality);

  insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds)
  select saved_id, ordinality, trim(step ->> 'instruction'), (step ->> 'timer_seconds')::integer
  from jsonb_array_elements(p_steps) with ordinality as steps(step, ordinality);

  return saved_id;
end;
$$;

revoke execute on function public.save_personal_recipe(text, jsonb, jsonb, uuid)
  from public, anon, service_role;
grant execute on function public.save_personal_recipe(text, jsonb, jsonb, uuid)
  to authenticated;
