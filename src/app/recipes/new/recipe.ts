import { isMeasureUnit, parseAmount, toStored, type StoredUnit } from "../../../lib/recipes/measures.ts";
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
/** Exactly one of a catalog ID or the cook's own name. */
type Ingredient = Partial<Pick<Tables<"recipe_ingredients">, "ingredient_id" | "custom_name">> &
  Pick<Tables<"recipe_ingredients">, "quantity" | "unit">;
/** The cook's own pantry items, so a recipe can use the same name and unit. */
export type OwnIngredient = { key: string; name: string; units: StoredUnit[] };
type Step = Pick<Tables<"recipe_steps">, "instruction" | "timer_seconds">;
export type PersonalRecipe = {
  /** Null for a new version that has not been saved. */
  id: string | null;
  title: string;
  recipe_ingredients: Ingredient[];
  recipe_steps: Step[];
};

export const maxRows = 100;
export const maxNameLength = 100;

/** Collapse spacing the way the database does before it saves a name. */
export function cleanName(name: string) {
  return name.replace(/\s+/g, " ").trim();
}

/** One entry per name, with every unit the pantry keeps it in. */
export function ownIngredients(
  rows: readonly Pick<Tables<"pantry_items">, "custom_name" | "custom_name_key" | "unit">[],
): OwnIngredient[] {
  const items = new Map<string, OwnIngredient>();
  for (const { custom_name: name, custom_name_key: key, unit } of rows) {
    if (!name || !key) continue;
    const item = items.get(key);
    if (!item) items.set(key, { key, name: cleanName(name), units: [unit] });
    else if (!item.units.includes(unit)) item.units.push(unit);
  }
  return [...items.values()].sort((a, b) => a.name.localeCompare(b.name));
}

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
  const customs = form.getAll("custom");
  const quantities = form.getAll("quantity");
  const units = form.getAll("unit");
  if (
    !ids.length ||
    ids.length > maxRows ||
    ids.length !== customs.length ||
    ids.length !== quantities.length ||
    ids.length !== units.length
  ) {
    return { error: "Check the ingredient list and include at least one measurement." };
  }
  const ingredients: Ingredient[] = [];
  for (const [index, id] of ids.entries()) {
    const quantity = quantities[index];
    const unit = units[index];
    const custom = customs[index];
    const name = typeof custom === "string" ? cleanName(custom) : "";
    if (typeof id !== "string" || Boolean(id) === Boolean(name) || !isMeasureUnit(unit)) {
      return { error: `Choose an ingredient and unit for row ${index + 1}.` };
    }
    if ([...name].length > maxNameLength) {
      return { error: `Use ${maxNameLength} characters or fewer to name ingredient ${index + 1}.` };
    }
    const amount = typeof quantity === "string" ? parseAmount(quantity) : null;
    const stored = amount === null ? null : toStored(id, amount, unit);
    if (!stored) {
      return { error: `Use an amount like 2, 0.5 or 1 1/2 for ingredient ${index + 1}.` };
    }
    ingredients.push({ ...(id ? { ingredient_id: id } : { custom_name: name }), ...stored });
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
