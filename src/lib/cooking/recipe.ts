// The reader must use the signed-in viewer's access, order by position and
// map nullable timer_seconds to timerSeconds. Never take steps from the URL.
export type CookingRecipe = {
  id: string;
  title: string;
  source: "starter" | "personal";
  attribution?: string | null;
  ingredients: readonly {
    ingredientId: string;
    name: string;
    quantity: number;
    unit: string;
  }[];
  steps: readonly { instruction: string; timerSeconds?: number | null }[];
};

export type RecipeReader = (id: string) => Promise<CookingRecipe | null>;

// Until an authorized reader is available, fail closed for all IDs.
export const readRecipe: RecipeReader = async () => null;

export async function getCookingRecipe(
  id: string | string[] | undefined,
  read: RecipeReader,
) {
  if (typeof id !== "string" || !id.trim()) return null;
  const recipe = await read(id);
  if (recipe?.id !== id || !recipe.steps.length) return null;
  return recipe;
}
