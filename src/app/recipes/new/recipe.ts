import type { Tables } from "@/lib/supabase/database.types";

export type CatalogItem = Pick<
  Tables<"ingredients">,
  | "id"
  | "name"
  | "default_unit"
  | "category"
  | "cost_tier"
  | "kitchen_tags"
  | "flavor_sweet"
  | "flavor_savory"
  | "flavor_salty"
  | "flavor_sour"
  | "flavor_spicy"
  | "flavor_umami"
>;
type Ingredient = Pick<Tables<"recipe_ingredients">, "ingredient_id" | "quantity" | "unit">;
type Step = Pick<Tables<"recipe_steps">, "instruction" | "timer_seconds">;
export type PersonalRecipe = {
  /** Null for a new version that has not been saved. */
  id: string | null;
  title: string;
  recipe_ingredients: Ingredient[];
  recipe_steps: Step[];
};

export const maxRows = 100;

/** Start a new version from any recipe the cook can open. */
export function versionOf(recipe: PersonalRecipe): PersonalRecipe {
  return { ...recipe, id: null, title: `${recipe.title} (my version)` };
}

export function parseRecipe(form: FormData) {
  const title = form.get("title");
  if (typeof title !== "string" || !title.trim()) {
    return { error: "Give your recipe a name." };
  }

  const ids = form.getAll("ingredient");
  const quantities = form.getAll("quantity");
  const units = form.getAll("unit");
  if (
    !ids.length ||
    ids.length > maxRows ||
    ids.length !== quantities.length ||
    ids.length !== units.length
  ) {
    return { error: "Check the ingredient list and include at least one measurement." };
  }
  const ingredients: Ingredient[] = [];
  for (const [index, id] of ids.entries()) {
    const quantity = quantities[index];
    const unit = units[index];
    if (typeof id !== "string" || !id || (unit !== "count" && unit !== "g" && unit !== "ml")) {
      return { error: `Choose an ingredient and unit for row ${index + 1}.` };
    }
    // Match numeric(14,4) without silently rounding a cook-now requirement.
    if (
      typeof quantity !== "string" ||
      !/^\d{0,10}(\.\d{1,4})?$/.test(quantity) ||
      !(Number(quantity) > 0)
    ) {
      return {
        error: `Use a positive amount with up to 4 decimal places for ingredient ${index + 1}.`,
      };
    }
    ingredients.push({ ingredient_id: id, quantity: Number(quantity), unit });
  }

  const instructions = form.getAll("instruction");
  const timers = form.getAll("timer");
  if (
    !instructions.length ||
    instructions.length > maxRows ||
    instructions.length !== timers.length
  ) {
    return { error: "Include at least one cooking step." };
  }
  const steps: Step[] = [];
  for (const [index, instruction] of instructions.entries()) {
    const timer = timers[index];
    if (typeof instruction !== "string" || !instruction.trim()) {
      return { error: `Write an instruction for step ${index + 1}.` };
    }
    if (
      typeof timer !== "string" ||
      (timer && (!/^\d+$/.test(timer) || Number(timer) < 1 || Number(timer) > 2147483647))
    ) {
      return { error: `Enter whole seconds for step ${index + 1} or leave its timer blank.` };
    }
    steps.push({ instruction: instruction.trim(), timer_seconds: timer ? Number(timer) : null });
  }
  return { title: title.trim(), ingredients, steps };
}
