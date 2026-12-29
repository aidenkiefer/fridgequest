create or replace function private.recipe_is_cloneable(p_recipe_id uuid, cook_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.recipes as recipe
    where recipe.id = p_recipe_id
      and recipe.user_id is distinct from cook_id
      and (
        (
          recipe.user_id is not null
          and private.are_friends(cook_id, recipe.user_id)
          and (
            recipe.shared_at is not null
            or private.recipe_posted_by_owner(recipe.id, recipe.user_id)
          )
        )
        or (
          recipe.user_id is null
          and (
            recipe.source in ('original', 'themealdb')
            or private.recipe_posted_by_friend(recipe.id, cook_id)
          )
        )
      )
  );
$$;

comment on function public.clone_recipe(uuid) is
  'Creates or returns a private personal copy of a starter or an authorized friend recipe.';
