import Link from "next/link";
import { CloneRecipeButton } from "@/components/recipes/clone-recipe-button";
import { card, pixel } from "./styles";

export type FriendRecipeCard = {
  id: string;
  title: string;
  cookName: string;
};

export function FriendRecipes({ recipes }: { recipes: FriendRecipeCard[] }) {
  if (recipes.length === 0) return null;

  return (
    <section className="grid gap-3">
      <h2 className={`${pixel.className} text-3xl`}>Friend recipes</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {recipes.map((recipe) => (
          <li key={recipe.id} className={`${card} grid gap-3 p-4`}>
            <div>
              <p className="text-sm font-semibold text-muted">{recipe.cookName}</p>
              <Link href={`/recipes/${recipe.id}`}>
                <h3 className={`${pixel.className} text-2xl leading-tight`}>
                  {recipe.title}
                </h3>
              </Link>
            </div>
            <CloneRecipeButton recipeId={recipe.id} />
          </li>
        ))}
      </ul>
    </section>
  );
}
