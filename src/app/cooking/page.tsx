import Link from "next/link";
import { Suspense } from "react";
import { CookingGuide } from "@/components/cooking/cooking-guide";
import { Pot } from "@/components/cooking/pot";
import { card, primaryLink } from "@/components/cooking/styles";
import { getCookingRecipe, readRecipe } from "@/lib/cooking/recipe";

export default function CookingPage({ searchParams }: PageProps<"/cooking">) {
  return (
    <Suspense fallback={<p role="status">Loading recipe…</p>}>
      <CookingSession searchParams={searchParams} />
    </Suspense>
  );
}

async function CookingSession({
  searchParams,
}: Pick<PageProps<"/cooking">, "searchParams">) {
  const { recipe: id } = await searchParams;
  const recipe = await getCookingRecipe(id, readRecipe);
  if (recipe) return <CookingGuide key={recipe.id} recipe={recipe} />;

  return (
    <section
      className={`${card} mx-auto mt-6 flex max-w-md flex-col items-center gap-4 p-6 text-center`}
    >
      <Pot />
      <h1 className="font-mono text-2xl font-black">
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
