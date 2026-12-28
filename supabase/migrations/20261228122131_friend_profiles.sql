-- Mutual friends can read a cook's personal recipe library.
-- The kitchen recipe book still lists only shared starters and the viewer's own recipes.
-- Unposted meals and their photos stay visible only to the cook.

drop policy read_recipes on public.recipes;
create policy read_recipes on public.recipes for select to authenticated
  using (
    user_id is null
    or user_id = (select auth.uid())
    or (
      source = 'personal'
      and private.are_friends((select auth.uid()), user_id)
    )
  );

comment on policy read_recipes on public.recipes is
  'Shared starters, the owner''s recipes, and a mutual friend''s personal library.';
