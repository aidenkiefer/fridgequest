import { isMeasureUnit, parseAmount, toStored } from "../../../lib/recipes/measures.ts";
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

/** Timers are typed in minutes and saved in whole seconds. */
function timerSeconds(minutes: FormDataEntryValue) {
  if (typeof minutes !== "string" || !/^(\d{1,7}(\.\d*)?|\.\d+)$/.test(minutes)) return null;
  const seconds = Math.round(Number(minutes) * 60);
  return seconds >= 1 ? seconds : null;
}

export function timerMinutes(seconds: number | null | undefined) {
  return seconds ? String(Number((seconds / 60).toFixed(3))) : "";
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
    if (typeof id !== "string" || !id || !isMeasureUnit(unit)) {
      return { error: `Choose an ingredient and unit for row ${index + 1}.` };
    }
    const amount = typeof quantity === "string" ? parseAmount(quantity) : null;
    const stored = amount === null ? null : toStored(id, amount, unit);
    if (!stored) {
      return { error: `Use an amount like 2, 0.5 or 1 1/2 for ingredient ${index + 1}.` };
    }
    ingredients.push({ ingredient_id: id, ...stored });
  }

  const instructions = form.getAll("instruction");
  const timers = form.getAll("minutes");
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
    const seconds = timer ? timerSeconds(timer) : null;
    if (typeof timer !== "string" || (timer && seconds === null)) {
      return {
        error: `Enter minutes for step ${index + 1}, like 5 or 1.5, or leave its timer blank.`,
      };
    }
    steps.push({ instruction: instruction.trim(), timer_seconds: seconds });
  }
  return { title: title.trim(), ingredients, steps };
}
