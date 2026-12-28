import { useRef, useState } from "react";
import type { BrowserRecipe } from "@/components/recipes/recipe-browser";
import type { CookAlongFriend } from "@/lib/cooking/cook-along";
import type { Chef } from "@/lib/profile/chef";
import { MealCelebration } from "./meal-celebration";
import { MealPhoto } from "./meal-photo";
import { button } from "./styles";

export type CompleteMeal = (request: {
  recipeId: string;
  requestId: string;
  timeZone: string;
  photoPath?: string;
}) => Promise<{ status: "saved"; mealId: string } | "insufficient_pantry">;

export function MealConfirmation({
  recipe,
  complete,
  ready,
  chef,
  friends,
}: {
  recipe: BrowserRecipe;
  complete: CompleteMeal;
  ready: boolean;
  chef: Chef;
  friends: CookAlongFriend[];
}) {
  const request = useRef<Parameters<CompleteMeal>[0] | null>(null);
  const [mealId, setMealId] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "saving" | "saved" | "insufficient_pantry" | "error"
  >("idle");

  async function confirm() {
    setStatus("saving");
    try {
      request.current ??= {
        recipeId: recipe.id,
        requestId: crypto.randomUUID(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      };
      const result = await complete(request.current);
      if (result === "insufficient_pantry") {
        setStatus(result);
        return;
      }
      setMealId(result.mealId);
      setCelebrating(true);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  if (!ready || !recipe.ingredients.length) return null;
  if (status === "saved" && mealId) {
    if (celebrating) {
      return (
        <MealCelebration
          chef={chef}
          title={recipe.title}
          onContinue={() => setCelebrating(false)}
        />
      );
    }
    return <MealPhoto mealId={mealId} title={recipe.title} friends={friends} />;
  }
  return (
    <section className="space-y-3 border-t-2 border-dashed border-border pt-4">
      <p>
        Complete will log this meal and deduct all of these amounts from your
        pantry:
      </p>
      <ul className="list-inside list-disc">
        {recipe.ingredients.map(({ ingredientId, name, quantity, unit }, i) => (
          <li key={`${ingredientId}-${i}`}>
            {name}: {quantity} {unit}
          </li>
        ))}
      </ul>
      <button
        type="button"
        disabled={status === "saving"}
        className={`${button} w-full bg-[#9be4be]`}
        onClick={confirm}
      >
        {status === "saving" ? "Saving…" : "Complete"}
      </button>
      {status === "insufficient_pantry" && (
        <p role="alert">
          Not enough in your pantry. Nothing was saved or deducted.
        </p>
      )}
      {status === "error" && (
        <p role="alert">We couldn’t confirm the save. Try again.</p>
      )}
    </section>
  );
}
