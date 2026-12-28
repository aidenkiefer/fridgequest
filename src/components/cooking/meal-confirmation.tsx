import { useRef, useState } from "react";
import type { BrowserRecipe } from "@/components/recipes/recipe-browser";
import { button } from "./styles";

export type CompleteMeal = (request: {
  recipeId: string;
  requestId: string;
  timeZone: string;
  photoPath?: string;
}) => Promise<"saved" | "insufficient_pantry">;

export function MealConfirmation({
  recipe,
  complete,
  ready,
}: {
  recipe: BrowserRecipe;
  complete: CompleteMeal;
  ready: boolean;
}) {
  const request = useRef<Parameters<CompleteMeal>[0] | null>(null);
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
      setStatus(await complete(request.current));
    } catch {
      setStatus("error");
    }
  }

  if (!ready || !recipe.ingredients.length) return null;
  if (status === "saved") return <p role="status">Meal saved.</p>;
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
