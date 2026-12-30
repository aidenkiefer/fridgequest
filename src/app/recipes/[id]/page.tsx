import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { KitchenLoader } from "@/components/kitchen-loader";
import { RecipePantryView, type RecipeOrigin } from "@/components/recipes/recipe-pantry-view";
import { cookName } from "@/lib/friends/friends";
import { loadAuthorizedRecipe } from "@/lib/recipes/snapshot";
import { pantryLotColumns, toPantryLots } from "@/lib/recipes/snapshot-map";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata = { title: "Recipe | FridgeQuest" };

async function RecipeDetail({ params }: PageProps<"/recipes/[id]">) {
  await io();
  const { id } = await params;

  if (process.env.NODE_ENV === "development" && process.env.RECIPE_TEST_FIXTURES === "1") {
    const { names, snapshot } = await import("../_test/fixture");
    const recipe = snapshot.recipes.find((item) => item.id === id);
    if (recipe) {
      const mine = recipe.source === "personal";
      return (
        <div className="tablet-recipe-detail">
          <RecipePantryView
            recipe={recipe}
            lots={snapshot.lots}
            names={names}
            ownerName={null}
            mine={mine}
            shared={false}
            canClone={!mine}
            fixtureToday={snapshot.today}
          />
        </div>
      );
    }
  }

  if (!isSupabaseConfigured()) {
    return (
      <section className="mx-auto max-w-md rounded-2xl border-[3px] border-border bg-card px-6 py-10 text-center">
        <h1 className="text-3xl font-bold">Recipes unavailable</h1>
      </section>
    );
  }

  const account = await getAuthenticatedUser();
  if (!account) {
    return (
      <section className="mx-auto grid max-w-md gap-3 rounded-2xl border-[3px] border-border bg-card px-6 py-10 text-center">
        <h1 className="text-3xl font-bold">Sign in to see recipes</h1>
        <Link href="/login" className="font-bold underline">
          Sign in
        </Link>
      </section>
    );
  }

  const [recipeResult, pantryResult, recipeMeta] = await Promise.all([
    loadAuthorizedRecipe(id),
    account.supabase
      .from("pantry_items")
      .select(pantryLotColumns)
      .not("ingredient_id", "is", null),
    account.supabase
      .from("recipes")
      .select("id, user_id, shared_at, source, cloned_from")
      .eq("id", id)
      .maybeSingle(),
  ]);

  if (recipeResult.status !== "ok" || pantryResult.error || recipeMeta.error) {
    return (
      <section className="mx-auto max-w-md rounded-2xl border-[3px] border-border bg-card px-6 py-10 text-center">
        <h1 className="text-3xl font-bold">Recipe unavailable</h1>
        <Link href="/recipes" className="mt-3 inline-block font-bold underline">
          Back to recipes
        </Link>
      </section>
    );
  }

  const ownerId =
    typeof recipeMeta.data?.user_id === "string" ? recipeMeta.data.user_id : null;
  const mine = ownerId === account.user.id;
  let ownerName: string | null = null;
  if (ownerId && !mine) {
    const profile = await account.supabase
      .from("profiles")
      .select("display_name")
      .eq("id", ownerId)
      .maybeSingle();
    ownerName = cookName(profile.data?.display_name);
  }

  // Who a clone or version came from. Row security returns the original only to
  // viewers who can open it, so nobody else learns its cook's name.
  let basedOn: RecipeOrigin | null = null;
  if (recipeMeta.data?.cloned_from) {
    const { data: origin } = await account.supabase
      .from("recipes")
      .select("id, title, user_id")
      .eq("id", recipeMeta.data.cloned_from)
      .maybeSingle();
    // Starters have no cook. Their attribution is already on the page.
    if (origin?.user_id) {
      let cook: string | null = null;
      if (origin.user_id !== account.user.id) {
        const { data: profile } = await account.supabase
          .from("profiles")
          .select("display_name")
          .eq("id", origin.user_id)
          .maybeSingle();
        cook = cookName(profile?.display_name);
      }
      basedOn = { id: origin.id, title: origin.title, cook };
    }
  }

  const source = recipeMeta.data?.source;
  const canClone = !mine && (
    source === "personal" || source === "original" || source === "themealdb"
  );

  return (
    <div className="tablet-recipe-detail">
      <RecipePantryView
        recipe={recipeResult.recipe}
        lots={toPantryLots(pantryResult.data ?? [])}
        names={recipeResult.names}
        ownerName={ownerName}
        basedOn={basedOn}
        mine={mine}
        shared={Boolean(recipeMeta.data?.shared_at)}
        canClone={canClone}
      />
    </div>
  );
}

export default function RecipePage(props: PageProps<"/recipes/[id]">) {
  return (
    <Suspense fallback={<KitchenLoader label="Opening recipe…" />}>
      <RecipeDetail {...props} />
    </Suspense>
  );
}
