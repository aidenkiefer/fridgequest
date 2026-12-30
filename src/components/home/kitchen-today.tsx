import Link from "next/link";
import { freshness, isQuickKind } from "@/components/pantry/inventory";
import { IngredientIcon, MealIcon } from "@/components/pantry/pixel-art";
import { DishPlaceholder } from "@/components/profile/dish-art";
import { homeAccount, homeCalendar } from "@/lib/home/load";
import { browseRecipes, emptyView, recipeEntries } from "@/lib/recipes/browse";
import { loadRecipeSnapshot } from "@/lib/recipes/snapshot";
import { SectionTitle, sectionAction } from "./section-title";

/** One row: six tiles on a wide screen, three on a phone. */
const shownFood = 6;
const shownOnPhone = 3;
const shownRecipes = 3;

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

function dueLabel(date: string, today: string) {
  const days = Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
  if (days <= 0) return "Today";
  return days === 1 ? "Tomorrow" : `${days} days`;
}

/** Food to use in the next few days, soonest first. Nothing shows when there is none. */
export async function UseSoon() {
  const [account, calendar] = await Promise.all([homeAccount(), homeCalendar().catch(() => null)]);
  if (!account || !calendar) return null;
  const { today } = calendar;
  const { data } = await account.supabase.from("pantry_items")
    .select("id, custom_name, custom_look, pantry_kind, expires_on, ingredients(name, icon_key)")
    .eq("user_id", account.user.id).gte("expires_on", today).order("expires_on").order("id");
  const food = (data ?? []).flatMap((item) =>
    item.expires_on && freshness(item.expires_on, today) !== "fresh" ? [{ ...item, due: item.expires_on }] : []);
  if (!food.length) return null;

  return (
    <section aria-labelledby="home-use-soon" className="grid gap-2">
      <SectionTitle id="home-use-soon" title="Use soon"
        action={<Link href="/pantry" className={sectionAction}>{food.length > shownOnPhone ? `See all ${food.length}` : "Open pantry"}</Link>} />
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
        {food.slice(0, shownFood).map((item, index) => {
          const name = item.custom_name ?? item.ingredients?.name ?? "Food";
          return (
            <li key={item.id} className={`kitchen-card min-w-0 content-start justify-items-center gap-1 px-1 py-2 text-center ${index < shownOnPhone ? "grid" : "hidden sm:grid"}`}>
              {isQuickKind(item.pantry_kind) && !item.ingredients ? (
                <MealIcon kind={item.pantry_kind} name={name} look={item.custom_look} />
              ) : (
                <IngredientIcon id={item.ingredients?.icon_key} name={name} look={item.custom_look} />
              )}
              <span className="line-clamp-2 max-w-full text-sm leading-tight font-bold wrap-anywhere">{name}</span>
              <span className={`text-sm font-bold ${item.due === today ? "text-expiring" : "text-use-soon"}`}>
                {dueLabel(item.due, today)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Recipes the pantry covers, using the food that expires soonest first. */
export async function ReadyToCook() {
  const [account, calendar] = await Promise.all([homeAccount(), homeCalendar().catch(() => null)]);
  if (!account || !calendar) return null;
  const { today } = calendar;
  const result = await loadRecipeSnapshot();
  if (result.status !== "ok") return null;
  const ready = browseRecipes(
    recipeEntries(result.kitchen.recipes, result.kitchen.lots, today),
    { ...emptyView, filters: { pantry: ["ready"] } },
  );

  return (
    <section aria-labelledby="home-ready" className="grid gap-2">
      <SectionTitle id="home-ready" title="Ready to cook"
        action={ready.length > shownRecipes && (
          <Link href="/recipes?pantry=ready" className={sectionAction}>See all {ready.length}</Link>
        )} />
      {ready.length ? (
        <ul className="grid gap-3 sm:grid-cols-3">
          {ready.slice(0, shownRecipes).map(({ recipe, match, minutes }) => {
            const due = match.earliestExpiry;
            return (
              <li key={recipe.id}>
                <Link href={`/recipes/${recipe.id}`}
                  className="kitchen-card flex h-full items-center gap-3 p-3 hover:bg-[#fff0bd] active:translate-y-[3px] active:shadow-none sm:flex-col sm:text-center">
                  <DishPlaceholder size={64} title={recipe.title} />
                  <span className="grid min-w-0 gap-0.5">
                    <span className="text-lg leading-tight font-bold wrap-anywhere">{recipe.title}</span>
                    <span className="text-sm font-semibold text-muted">
                      {minutes !== null && `~${minutes} min`}
                      {minutes !== null && due && " · "}
                      {due && (due === today
                        ? <span className="text-expiring">Use today</span>
                        : `Use by ${shortDate.format(new Date(due))}`)}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-muted">
          Nothing is covered by your pantry yet.{" "}
          <Link href="/pantry" className="font-bold text-foreground underline underline-offset-4">Add food</Link>
        </p>
      )}
    </section>
  );
}
