import { DishPlaceholder } from "@/components/profile/dish-art";
import type { RecipeEntry, RecipeView } from "@/lib/recipes/browse";
import { mealLabels, meals } from "@/lib/recipes/meals";
import { StatusIcon } from "./recipe-art";

type Choice = NonNullable<RecipeView["meal"]>;

/** A dish title picks each picture, the same way a recipe's own title does. */
export const mealLooks: Record<Choice, { label: string; dish: string; tone: string }> = {
  breakfast: { label: mealLabels.breakfast, dish: "Pancakes", tone: "bg-[#ffe9a8]" },
  lunch: { label: mealLabels.lunch, dish: "Sandwich", tone: "bg-[#d9f3c8]" },
  dinner: { label: mealLabels.dinner, dish: "Spaghetti", tone: "bg-[#ffd3cb]" },
  snack: { label: mealLabels.snack, dish: "Rye bread", tone: "bg-[#e4d4f4]" },
  all: { label: "All recipes", dish: "Rice bowl", tone: "bg-[#cfe8f7]" },
};

/** The first stop in Recipes: what meal are we cooking? */
export function MealPicker({ entries, onPick }: {
  entries: readonly RecipeEntry[];
  onPick: (meal: Choice) => void;
}) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Meals">
      {([...meals, "all"] as const).map((meal) => {
        const { label, dish, tone } = mealLooks[meal];
        const inMeal = meal === "all" ? entries : entries.filter((entry) => entry.meals.includes(meal));
        const ready = inMeal.filter(({ match }) => match.canCook).length;
        const wide = meal === "all";
        return (
          <li key={meal} className={wide ? "col-span-full" : ""}>
            <button
              type="button"
              onClick={() => onPick(meal)}
              className={`${tone} flex h-full w-full cursor-pointer items-center justify-center gap-x-4 gap-y-1 rounded-2xl border-[3px] border-border p-3 text-center shadow-[0_4px_var(--border)] hover:brightness-105 active:translate-y-[3px] active:shadow-none ${wide ? "" : "flex-col sm:py-5"}`}
            >
              <DishPlaceholder size={wide ? 64 : 96} title={dish} />
              <span className={wide ? "text-left" : ""}>
                <span className="block font-[family-name:var(--font-display)] text-2xl leading-tight sm:text-3xl">{label}</span>
                <span className={`flex flex-wrap items-center gap-x-2 text-sm font-bold ${wide ? "" : "justify-center"}`}>
                  <span>{inMeal.length} {inMeal.length === 1 ? "recipe" : "recipes"}</span>
                  {ready > 0 && (
                    <span className="inline-flex items-center gap-1"><StatusIcon ready /> {ready} ready</span>
                  )}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
