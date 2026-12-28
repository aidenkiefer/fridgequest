import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { KitchenLoader } from "@/components/kitchen-loader";
import { CookingGuide } from "@/components/cooking/cooking-guide";
import { card, pixel, primaryLink } from "@/components/cooking/styles";
import { RecipePot } from "@/components/recipes/recipe-art";
import { getCookingRecipe, readRecipe } from "@/lib/cooking/recipe";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { completeMeal } from "./actions";

export default function CookingPage({ searchParams }: PageProps<"/cooking">) {
  return (
    <Suspense fallback={<KitchenLoader label="Loading recipe…" />}>
      <CookingSession searchParams={searchParams} />
    </Suspense>
  );
}

async function CookingSession({
  searchParams,
}: Pick<PageProps<"/cooking">, "searchParams">) {
  const { recipe: id } = await searchParams;
  // Auth cookies and the Supabase session clock are request-time work.
  await io();
  const recipe = await getCookingRecipe(id, readRecipe);
  if (recipe) {
    const account = await getAuthenticatedUser();
    return (
      <CookingGuide
        key={recipe.id}
        recipe={recipe}
        completeMealAction={account ? completeMeal : undefined}
      />
    );
  }

  return (
    <section
      className={`${card} mx-auto mt-6 flex max-w-md flex-col items-center gap-4 p-6 text-center`}
    >
      <RecipePot size={96} />
      <h1 className={`${pixel.className} text-3xl`}>
        {id === undefined ? "Ready to cook?" : "Recipe unavailable"}
      </h1>
      <p className="text-lg">
        {id === undefined
          ? "Choose a recipe to follow along with step-by-step instructions and timers."
          : "We couldn’t open the steps for this recipe. Try another from your library."}
      </p>
      <Link className={`${primaryLink} mt-2 w-full`} href="/recipes">
        Browse recipes
      </Link>
    </section>
  );
}
