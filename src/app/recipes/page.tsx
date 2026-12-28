import { RecipeBrowser, type RecipeSnapshot } from "@/components/recipes/recipe-browser";

// Replace null with the signed-in kitchen's snapshot when persistence is connected.
async function loadRecipeSnapshot(): Promise<RecipeSnapshot | null> {
  if (process.env.NODE_ENV === "development" && process.env.RECIPE_TEST_FIXTURES === "1") {
    return (await import("./_test/fixture")).snapshot;
  }
  return null;
}

export default async function RecipesPage() {
  return <RecipeBrowser snapshot={await loadRecipeSnapshot()} />;
}
