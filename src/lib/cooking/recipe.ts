import type { BrowserRecipe } from "@/components/recipes/recipe-browser";

export type RecipeReader = (id: string) => Promise<BrowserRecipe | null>;

// The persistence adapter must read as the signed-in viewer, in position order.
// Never take ingredients or instructions from the URL.
export const readRecipe: RecipeReader = async (id) => {
  if (
    process.env.NODE_ENV === "development" &&
    process.env.RECIPE_TEST_FIXTURES === "1"
  ) {
    const { snapshot } = await import("@/app/recipes/_test/fixture");
    return snapshot.recipes.find((recipe) => recipe.id === id) ?? null;
  }
  const { readAuthorizedRecipe } = await import("@/lib/recipes/snapshot");
  return readAuthorizedRecipe(id);
};

export async function getCookingRecipe(
  id: string | string[] | undefined,
  read: RecipeReader,
) {
  if (typeof id !== "string" || !id.trim()) return null;
  const recipe = await read(id);
  if (recipe?.id !== id || !recipe.steps.length) return null;
  return recipe;
}
