import { KitchenOptions } from "@/components/kitchen-dialog";
import Link from "next/link";
import { TradeButton } from "@/components/trade/trade-entry";
import { DishPlaceholder } from "@/components/profile/dish-art";
import { RecipePot } from "@/components/recipes/recipe-art";
import type { FriendCook, FriendRecipe } from "@/lib/friends/friends";
import { formatCookedAt } from "@/lib/profile/meals";
import { readChef } from "@/lib/profile/chef";
import { FriendChefCard } from "./friend-chef-card";
import { BlockCookControl, ReportControl } from "./moderation-controls";
import { button, card, pixel } from "./styles";

export type FriendMealCard = {
  id: string;
  title: string;
  cookedAt: string;
  photoUrl: string | null;
};

export function FriendProfileNotice({
  title,
  href,
  action,
}: {
  title: string;
  href: string;
  action: string;
}) {
  return (
    <section
      className={`${card} mx-auto flex w-full max-w-md flex-col items-center gap-3 px-6 py-10 text-center`}
    >
      <DishPlaceholder size={112} />
      <h1 className={`${pixel.className} text-4xl`}>{title}</h1>
      <Link href={href} className={`${button} mt-2 bg-[#ffbf69]`}>
        {action}
      </Link>
    </section>
  );
}

export function FriendProfile({
  cook,
  meals,
  recipes,
}: {
  cook: FriendCook;
  meals: FriendMealCard[];
  recipes: FriendRecipe[];
}) {
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-4 pb-2">
      <header className={`${card} grid gap-3 bg-[#ffe9a0] p-4 sm:grid-cols-[minmax(0,16rem)_1fr] sm:items-center sm:p-5`}>
        <FriendChefCard chef={readChef(cook.chef)} name={cook.name} />
        <div className="min-w-0">
          <p className="font-mono text-sm font-bold tracking-widest text-muted uppercase">
            Friend
          </p>
          <h1 className={`${pixel.className} text-4xl sm:text-5xl`}>{cook.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <TradeButton friendId={cook.id} />
            <KitchenOptions label={`Profile options for ${cook.name}`}>
              <ReportControl kind="profile" targetId={cook.id} />
              <BlockCookControl cookId={cook.id} name={cook.name} />
            </KitchenOptions>
          </div>
        </div>
      </header>

      <section className="grid gap-3">
        <h2 className={`${pixel.className} text-3xl`}>Cooking log</h2>
        {meals.length === 0 ? (
          <div className={`${card} flex flex-col items-center gap-3 px-6 py-8 text-center`}>
            <DishPlaceholder size={88} />
            <p className={`${pixel.className} text-2xl`}>No meals yet</p>
          </div>
        ) : (
          <ol className="grid gap-3 sm:grid-cols-2">
            {meals.map((meal) => (
              <li key={meal.id}>
                <article className={`${card} flex h-full gap-3 overflow-hidden p-3`}>
                  <div className="grid size-24 shrink-0 place-items-center rounded-xl border-[3px] border-border bg-[#fff1bf]">
                    {meal.photoUrl ? (
                      // Signed meal photos stay friends-only and short-lived.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={meal.photoUrl}
                        alt=""
                        className="size-full rounded-[0.55rem] object-cover"
                      />
                    ) : (
                      <DishPlaceholder size={72} title={meal.title} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 self-center">
                    <h3 className={`${pixel.className} text-2xl leading-none`}>
                      {meal.title}
                    </h3>
                    <p className="mt-2 text-sm font-semibold text-muted">
                      Cooked {formatCookedAt(meal.cookedAt)}
                    </p>
                    {meal.photoUrl && <KitchenOptions label={`Post options for ${meal.title}`}>
                      <ReportControl kind="photo" targetId={meal.id} />
                    </KitchenOptions>}
                  </div>
                </article>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="grid gap-3">
        <h2 className={`${pixel.className} text-3xl`}>Shared recipes</h2>
        {recipes.length === 0 ? (
          <div className={`${card} flex flex-col items-center gap-3 px-6 py-8 text-center`}>
            <RecipePot size={88} />
            <p className={`${pixel.className} text-2xl`}>No shared recipes yet</p>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {recipes.map((recipe) => (
              <li key={recipe.id}>
                <article className={`${card} flex items-center gap-3 p-3`}>
                  <RecipePot size={48} />
                  <h3 className={`${pixel.className} text-2xl leading-none`}>
                    <Link href={`/recipes/${recipe.id}`} className="underline underline-offset-4">
                      {recipe.title}
                    </Link>
                  </h3>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-center">
        <Link
          href="/friends"
          className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          Back to friends
        </Link>
      </p>
    </div>
  );
}
