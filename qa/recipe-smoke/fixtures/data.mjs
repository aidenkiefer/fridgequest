// Synthetic accounts, a synthetic starter recipe and small database helpers.
// Nothing here is real: addresses use the reserved .test domain.
import { lit, sql, sqlMany } from "../lib/stack.mjs";

export const PASSWORD = "qa-smoke-pass-1";
export const ACCOUNTS = {
  a: { email: "cook-a@example.test", name: "Cook A" },
  b: { email: "cook-b@example.test", name: "Cook B" },
  c: { email: "cook-c@example.test", name: "Cook C" },
};

export const STARTER = {
  id: "a0000000-0000-4000-8000-0000000000a1",
  title: "QA Oat Porridge",
  attribution: "QA fixture credit: FridgeQuest smoke harness",
  sourceUrl: "https://example.test/qa-oat-porridge",
  // Catalog ingredients only.
  ingredients: [
    { id: "oats", quantity: 80, unit: "g" },
    { id: "milk", quantity: 250, unit: "ml" },
    { id: "banana", quantity: 2, unit: "count" },
  ],
  steps: [
    { instruction: "Stir the oats into the milk.", seconds: null },
    { instruction: "Simmer gently, stirring now and then.", seconds: 120 },
    { instruction: "Slice the bananas on top.", seconds: null },
  ],
};

/** Insert the synthetic starter after a database reset. */
export function seedStarter() {
  const s = STARTER;
  sqlMany(`
    insert into public.recipes (id, user_id, title, source, source_id, source_url, attribution)
    values (${lit(s.id)}, null, ${lit(s.title)}, 'original', 'qa-smoke-oat-porridge', ${lit(s.sourceUrl)}, ${lit(s.attribution)});
    insert into public.recipe_ingredients (recipe_id, position, ingredient_id, quantity, unit) values
    ${s.ingredients.map((r, i) => `(${lit(s.id)}, ${i + 1}, ${lit(r.id)}, ${r.quantity}, ${lit(r.unit)})`).join(",\n")};
    insert into public.recipe_steps (recipe_id, position, instruction, timer_seconds) values
    ${s.steps.map((r, i) => `(${lit(s.id)}, ${i + 1}, ${lit(r.instruction)}, ${r.seconds ?? "null"})`).join(",\n")};
  `);
}

export function userId(email) {
  const rows = sql(`select id from auth.users where email = ${lit(email)}`);
  if (rows.length !== 1) throw new Error(`Expected one account for ${email}, found ${rows.length}`);
  return rows[0].id;
}

export function nameCook(email, name) {
  const id = userId(email);
  sql(`insert into public.profiles (id, display_name) values (${lit(id)}, ${lit(name)})
       on conflict (id) do update set display_name = excluded.display_name`);
  return id;
}

/** Pantry lots: [{ ingredient, quantity, unit, expires? }]. */
export function stockPantry(uid, lots) {
  sql(`insert into public.pantry_items (user_id, ingredient_id, quantity, unit, expires_on, recipe_usage) values
    ${lots
      .map((l) => `(${lit(uid)}, ${lit(l.ingredient)}, ${l.quantity}, ${lit(l.unit)}, ${lit(l.expires ?? null)}, 'ingredient')`)
      .join(",\n")}`);
}

export function clearPantry(uid) {
  sql(`delete from public.pantry_items where user_id = ${lit(uid)}`);
}

/** Pantry lots in a stable order, with numbers as numbers. */
export function pantryLots(uid) {
  return sql(`select id, ingredient_id, quantity::float8 as quantity, unit::text as unit, expires_on::text as expires_on
              from public.pantry_items where user_id = ${lit(uid)} order by ingredient_id, quantity, id`);
}

/** Total stock per "ingredient:unit". */
export function pantryTotals(uid) {
  const totals = {};
  for (const lot of pantryLots(uid)) {
    const key = `${lot.ingredient_id}:${lot.unit}`;
    totals[key] = Math.round(((totals[key] ?? 0) + lot.quantity) * 10000) / 10000;
  }
  return totals;
}

export function personalRecipes(uid) {
  return sql(`select id, title, source::text as source, attribution, source_url, cloned_from, shared_at is not null as shared
              from public.recipes where user_id = ${lit(uid)} order by title, id`);
}

/** Ingredients and steps of a recipe in position order. */
export function recipeBody(recipeId) {
  const ingredients = sql(`select ingredient_id, quantity::float8 as quantity, unit::text as unit
    from public.recipe_ingredients where recipe_id = ${lit(recipeId)} order by position`);
  const steps = sql(`select instruction, timer_seconds from public.recipe_steps where recipe_id = ${lit(recipeId)} order by position`);
  return { ingredients, steps };
}

export function mealsOf(uid) {
  return sql(`select id, recipe_id, title, posted_at is not null as posted from public.meals where user_id = ${lit(uid)} order by cooked_at`);
}
