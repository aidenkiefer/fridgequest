import Link from "next/link";
import { ChefAvatar } from "@/components/profile/chef-avatar";
import { DishPlaceholder } from "@/components/profile/dish-art";
import { CloneRecipeButton } from "@/components/recipes/clone-recipe-button";
import { formatCookedAt } from "@/lib/profile/meals";
import { readChef } from "@/lib/profile/chef";
import type { FriendCook, FeedMeal } from "@/lib/friends/friends";
import { card, pixel } from "./styles";

export type FeedEntry = FeedMeal & {
  photoUrl: string | null;
  cook: FriendCook;
};

export function FriendsFeed({ meals }: { meals: FeedEntry[] }) {
  if (meals.length === 0) {
    return (
      <section className={`${card} px-6 py-10 text-center`}>
        <div className="mx-auto mb-3 grid place-items-center">
          <DishPlaceholder size={112} />
        </div>
        <h2 className={`${pixel.className} text-3xl`}>No friend meals yet</h2>
      </section>
    );
  }

  return (
    <ol className="grid gap-3 sm:grid-cols-2">
      {meals.map((meal) => (
        <li key={meal.id}>
          <article className={`${card} overflow-hidden`}>
            <header className="flex items-center gap-3 bg-[#ffe9a0] p-3">
              <div className="h-14 w-12 shrink-0">
                <ChefAvatar chef={readChef(meal.cook.chef)} />
              </div>
              <div className="min-w-0">
                <p className={`${pixel.className} text-2xl leading-none`}>
                  {meal.cook.name}
                </p>
                <p className="mt-1 text-sm font-semibold text-muted">
                  {formatCookedAt(meal.postedAt)}
                </p>
              </div>
            </header>
            <div className="grid gap-3 p-3">
              <div className="grid min-h-40 place-items-center rounded-xl border-[3px] border-border bg-[#fff1bf]">
                {meal.photoUrl ? (
                  // Signed meal photos stay friends-only and short-lived.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={meal.photoUrl}
                    alt=""
                    className="max-h-56 w-full rounded-[0.55rem] object-cover"
                  />
                ) : (
                  <DishPlaceholder size={96} />
                )}
              </div>
              <h2 className={`${pixel.className} text-3xl leading-none`}>
                {meal.title}
              </h2>
              {meal.recipeId && (
                <>
                  <Link
                    href={`/recipes/${meal.recipeId}`}
                    className="font-bold underline underline-offset-2"
                  >
                    See recipe
                  </Link>
                  <CloneRecipeButton recipeId={meal.recipeId} />
                </>
              )}
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}
