import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { isRecipeId } from "@/lib/recipes/snapshot-map";
import { KitchenLoader } from "@/components/kitchen-loader";
import { ShareRecipeButton } from "@/components/recipes/share-recipe-button";
import { ownIngredients, versionOf } from "./recipe";
import { RecipeForm } from "./recipe-form";
import styles from "./recipe.module.css";

export const metadata = { title: "My recipes | FridgeQuest" };

const library = "/recipes/new?library=1";

async function RecipeBook({ searchParams }: PageProps<"/recipes/new">) {
  await io();
  if (process.env.NODE_ENV === "development" && process.env.RECIPE_TEST_FIXTURES === "1") {
    const { from } = await searchParams;
    const { catalog, editable, own } = await import("../_test/fixture");
    const source = editable(from);
    return (
      <>
        <header className={styles.header}>
          <h1>{source ? "My version" : "New recipe"}</h1>
        </header>
        <RecipeForm
          owner="fixture"
          catalog={catalog}
          own={own}
          recipe={source && versionOf(source)}
          from={source?.id ?? undefined}
        />
      </>
    );
  }
  const account = await getAuthenticatedUser();
  if (!account) {
    return (
      <section className={styles.card}>
        <h1>My recipes</h1>
        <Link className={styles.primary} href="/login">
          Sign in
        </Link>
      </section>
    );
  }
  const { supabase, user } = account;
  const { edit, from, saved, library: showLibrary } = await searchParams;

  if (showLibrary) {
    const { data: recipes, error } = await supabase
      .from("recipes")
      .select("id, title, shared_at")
      .eq("user_id", user.id)
      .eq("source", "personal")
      .order("title");
    return (
      <section className={styles.card}>
        <h1>My recipes</h1>
        {error ? (
          <p role="alert">Couldn’t load your recipes. Please refresh to try again.</p>
        ) : recipes.length === 0 ? (
          <p>Your recipe book is empty.</p>
        ) : (
          <ul className={styles.list}>
            {recipes.map(({ id, title, shared_at }) => (
              <li key={id}>
                <Link href={`/recipes/${id}`}>
                  <span>{title}</span>
                  <span className="underline">Open</span>
                </Link>
                <Link href={`/recipes/new?edit=${id}`}>
                  <span className="underline">Edit</span>
                </Link>
                <ShareRecipeButton recipeId={id} shared={Boolean(shared_at)} />
                {saved === id && (
                  <p role="status" className={styles.saved}>
                    Recipe saved
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
        <Link className={styles.primary} href="/recipes/new">
          + New recipe
        </Link>
      </section>
    );
  }

  const start = edit ?? from;
  const [catalog, recipe, own] = await Promise.all([
    supabase
      .from("ingredients")
      .select(
        "id, name, default_unit, category, cost_tier, kitchen_tags, flavor_sweet, flavor_savory, flavor_salty, flavor_sour, flavor_spicy, flavor_umami",
      )
      .order("name"),
    typeof start === "string" && isRecipeId(start)
      ? supabase
          .from("recipes")
          .select(
            "id, title, recipe_ingredients(ingredient_id, custom_name, quantity, unit), recipe_steps(instruction, timer_seconds)",
          )
          .eq("id", start)
          // Edit only the cook's own. Row security decides what a version can start from.
          .match(edit === undefined ? {} : { user_id: user.id, source: "personal" })
          .order("position", { referencedTable: "recipe_ingredients" })
          .order("position", { referencedTable: "recipe_steps" })
          .maybeSingle()
      : null,
    supabase
      .from("pantry_items")
      .select("custom_name, custom_name_key, unit")
      .is("ingredient_id", null)
      .neq("recipe_usage", "excluded"),
  ]);
  return (
    <>
      <header className={styles.header}>
        <h1>{edit ? "Edit recipe" : from ? "My version" : "New recipe"}</h1>
        <Link href={library}>My recipes</Link>
      </header>
      {start !== undefined && !recipe?.data ? (
        <p role="alert" className={styles.card}>
          This recipe is unavailable. Try opening it from your recipes.
        </p>
      ) : !catalog.data?.length ? (
        <p role="alert" className={styles.card}>
          The ingredient catalog isn’t available yet. Please try again later.
        </p>
      ) : (
        <RecipeForm
          key={`${user.id}:${edit ? "edit" : "from"}:${start ?? "new"}`}
          owner={user.id}
          catalog={catalog.data}
          own={ownIngredients(own.data ?? [])}
          recipe={recipe?.data ? (edit === undefined ? versionOf(recipe.data) : recipe.data) : null}
          from={edit === undefined ? recipe?.data?.id : undefined}
        />
      )}
    </>
  );
}

export default function RecipePage(props: PageProps<"/recipes/new">) {
  return (
    <div className={styles.book}>
      <p className={styles.back}>
        <Link href="/recipes">Back to recipes</Link>
      </p>
      <div className={styles.ribbon}>
        <svg
          aria-hidden="true"
          width="36"
          height="40"
          viewBox="0 0 18 20"
          shapeRendering="crispEdges"
        >
          <path fill="currentColor" d="M2 0h15v1h1v18H2v-1H1v-1H0V2h1V1h1z" />
          <path fill="#f87561" d="M2 1h15v13H2v1H1V2h1z" />
          <path fill="#b03e52" d="M3 1h1v13H3z" />
          <path
            fill="#fff8e8"
            d="M2 15h14v3H2v-1H1v-1h1zM6 5h1V4h2v1h1V4h2v1h1v3h-1v1h-1v1h-1v1H9v-1H8V9H7V8H6z"
          />
          <path fill="#ffbf42" d="M11 16h3v4h-1v-1h-1v1h-1z" />
        </svg>
        Private recipe book
      </div>
      <Suspense fallback={<KitchenLoader label="Opening your recipe book…" />}>
        <RecipeBook {...props} />
      </Suspense>
    </div>
  );
}
