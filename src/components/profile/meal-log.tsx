import { KitchenOptions } from "@/components/kitchen-dialog";
import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import { CookAlongPicker } from "@/components/cooking/cook-along-picker";
import { MealCheers } from "@/components/friends/meal-cheers";
import { ReportControl } from "@/components/friends/moderation-controls";
import { PostMealButton } from "@/components/friends/post-meal-button";
import { ChefAvatar } from "@/components/profile/chef-avatar";
import { DishPlaceholder } from "@/components/profile/dish-art";
import { KitchenStats } from "@/components/profile/kitchen-stats";
import { cookAlongLabel, type CookAlongFriend } from "@/lib/cooking/cook-along";
import type { MealCheer } from "@/lib/friends/cheers";
import type { Chef } from "@/lib/profile/chef";
import { formatCookedAt, type LoggedMeal } from "@/lib/profile/meals";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const card =
  "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";
const button = `${pixel.className} inline-flex min-h-12 items-center justify-center rounded-xl border-[3px] border-border px-4 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none`;

export type MealLogEntry = LoggedMeal & {
  photoUrl: string | null;
  owned: boolean;
  cookAlongNames: string[];
  taggedIds: string[];
  cheer: MealCheer | null;
};

export function MealLogNotice({
  title,
  body,
  href,
  action,
}: {
  title: string;
  body: string;
  href: string;
  action: string;
}) {
  return (
    <section
      className={`${card} mx-auto flex w-full max-w-md flex-col items-center gap-3 px-6 py-10 text-center`}
    >
      <DishPlaceholder size={112} />
      <h1 className={`${pixel.className} text-4xl`}>{title}</h1>
      <p className="max-w-sm text-lg">{body}</p>
      <Link href={href} className={`${button} mt-2 bg-[#ffbf69]`}>
        {action}
      </Link>
    </section>
  );
}

export function MealLog({
  chef,
  chefName,
  meals,
  streak,
  takeoutUsd,
  friends,
}: {
  chef: Chef;
  chefName: string;
  meals: MealLogEntry[];
  streak: number;
  takeoutUsd: number;
  friends: CookAlongFriend[];
}) {
  return (
    <section className="mx-auto grid w-full max-w-3xl gap-4 pb-2">
      <KitchenStats streak={streak} takeoutUsd={takeoutUsd} />
      <header className={`${card} flex items-center gap-4 bg-[#ffe9a0] p-4 sm:p-5`}>
        <div className="h-20 w-16 shrink-0 sm:h-24 sm:w-20">
          <ChefAvatar chef={chef} />
        </div>
        <div className="min-w-0">
          <p className="font-mono text-sm font-bold tracking-widest text-muted uppercase">
            Cooking log
          </p>
          <h1 className={`${pixel.className} text-4xl sm:text-5xl`}>
            Meal history
          </h1>
          <p className="mt-1 text-base font-semibold text-muted">
            {chefName
              ? `${chefName}’s completed meals`
              : "Meals you have cooked at home"}
          </p>
        </div>
      </header>

      {meals.length === 0 ? (
        <div
          className={`${card} flex flex-col items-center gap-3 px-6 py-10 text-center`}
        >
          <DishPlaceholder size={112} />
          <h2 className={`${pixel.className} text-3xl`}>No meals yet</h2>
          <p className="max-w-sm text-lg">
            Cook a recipe you have ingredients for, then it will show up here.
          </p>
          <Link href="/recipes" className={`${button} mt-2 bg-[#9be4be]`}>
            Find a meal
          </Link>
        </div>
      ) : (
        <ol className="grid gap-3 sm:grid-cols-2">
          {meals.map((meal) => {
            const withCooks = cookAlongLabel(meal.cookAlongNames);
            return (
              <li key={meal.id} id={`meal-${meal.id}`} className="scroll-mt-6">
                <article className={`${card} grid h-full gap-3 overflow-hidden p-3`}>
                  <div className="flex gap-3">
                    <div className="grid size-24 shrink-0 place-items-center rounded-xl border-[3px] border-border bg-[#fff1bf]">
                      {meal.photoUrl ? (
                        // Signed meal photos are private and short-lived.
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
                      <h2 className={`${pixel.className} text-2xl leading-none`}>
                        {meal.title}
                      </h2>
                      <p className="mt-2 text-sm font-semibold text-muted">
                        Cooked {formatCookedAt(meal.cookedAt)}
                      </p>
                      {withCooks && (
                        <p className="mt-1 text-sm font-semibold">{withCooks}</p>
                      )}
                      {meal.owned ? (
                        <KitchenOptions label={`Meal options for ${meal.title}`}>
                          <CookAlongPicker
                            mealId={meal.id}
                            friends={friends}
                            taggedIds={meal.taggedIds}
                          />
                          <PostMealButton
                            mealId={meal.id}
                            posted={Boolean(meal.postedAt)}
                          />
                        </KitchenOptions>
                      ) : null}
                    </div>
                  </div>
                  {meal.photoUrl && !meal.owned && <ReportControl kind="photo" targetId={meal.id} />}
                  {meal.cheer && <MealCheers mealId={meal.id} cheer={meal.cheer} />}
                </article>
              </li>
            );
          })}
        </ol>
      )}

      <p className="text-center">
        <Link
          href="/profile"
          className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          Back to chef
        </Link>
      </p>
    </section>
  );
}
