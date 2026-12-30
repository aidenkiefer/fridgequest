import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { KitchenLoader } from "@/components/kitchen-loader";
import { CookingGuide } from "@/components/cooking/cooking-guide";
import { card, pixel, primaryLink } from "@/components/cooking/styles";
import { RecipePot } from "@/components/recipes/recipe-art";
import { getCookingRecipe, readRecipe } from "@/lib/cooking/recipe";
import { loadAcceptedFriends } from "@/lib/friends/load-friends";
import { readChef } from "@/lib/profile/chef";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { completeMeal } from "./actions";

export const metadata = { title: "Cooking | FridgeQuest" };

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
    const [profile, friends] = account
      ? await Promise.all([
          account.supabase
            .from("profiles")
            .select(
              "presentation, hairstyle, skin_color, hair_color, eye_color, expression, name_color, personality, apron, hat, kitchen_background",
            )
            .eq("id", account.user.id)
            .maybeSingle(),
          loadAcceptedFriends(account.supabase, account.user.id),
        ])
      : [null, []];
    return (
      <div className="tablet-cooking">
        <CookingGuide
          key={recipe.id}
          recipe={recipe}
          completeMealAction={account ? completeMeal : undefined}
          chef={account ? readChef(profile?.data ?? null) : undefined}
          friends={friends.map((friend) => ({ id: friend.id, name: friend.name }))}
        />
      </div>
    );
  }

  return (
    <section
      className={`${card} mx-auto mt-6 flex max-w-md flex-col items-center gap-4 p-6 text-center`}
    >
      <RecipePot size={128} />
      <h1 className={`${pixel.className} text-3xl`}>
        {id === undefined ? "Ready to cook?" : "Recipe unavailable"}
      </h1>
      {id !== undefined && (
        <p className="text-lg">
          We couldn’t open the steps for this recipe. Try another from your library.
        </p>
      )}
      <Link className={`${primaryLink} mt-2 w-full`} href="/recipes">
        Browse recipes
      </Link>
    </section>
  );
}
