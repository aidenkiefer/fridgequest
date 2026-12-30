import { Suspense } from "react";
import { io } from "next/cache";
import { KitchenLoader } from "@/components/kitchen-loader";
import { RecipeKitchenView } from "@/components/recipes/recipe-kitchen";
import { loadRecipeSnapshot } from "@/lib/recipes/snapshot";
import { toBrowseRecipes } from "@/lib/recipes/snapshot-map";

async function RecipesKitchen() {
  // Auth cookies and the Supabase session clock are request-time work.
  await io();

  if (process.env.NODE_ENV === "development" && process.env.RECIPE_TEST_FIXTURES === "1") {
    const { snapshot, quickMealRows } = await import("./_test/fixture");
    return (
      <RecipeKitchenView
        kitchen={{
          recipes: toBrowseRecipes(snapshot.recipes),
          lots: [...snapshot.lots],
          quickMeals: [...quickMealRows],
        }}
        fixtureToday={snapshot.today}
      />
    );
  }

  const result = await loadRecipeSnapshot();
  if (result.status !== "ok") {
    return <RecipeKitchenView failure={result} />;
  }
  return <RecipeKitchenView kitchen={result.kitchen} />;
}

export default function RecipesPage() {
  return (
    <Suspense fallback={<KitchenLoader label="Opening your recipes…" />}>
      <RecipesKitchen />
    </Suspense>
  );
}
