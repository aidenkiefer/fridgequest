-- Friend profiles use the existing profile and meal visibility policies.
-- Keep personal recipes private until the recipe-sharing migration.

comment on policy read_recipes on public.recipes is
  'Starter recipes and the owner''s personal recipes.';
