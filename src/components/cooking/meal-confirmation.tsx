import { useRef, useState } from "react";
import Link from "next/link";
import { loadBoard } from "@/app/quests/actions";
import type { BrowserRecipe } from "@/components/recipes/recipe-browser";
import type { CookAlongFriend } from "@/lib/cooking/cook-along";
import type { Chef } from "@/lib/profile/chef";
import { kitchenTimeZone, type QuestBoard } from "@/lib/quests/board";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { QuestReward } from "@/components/quests/quest-reward";
import { Measure } from "@/components/units/measure";
import { currencyName } from "@/lib/quests/catalog";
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
  onSaved,
  onPendingChange,
}: {
  recipe: BrowserRecipe;
  complete: CompleteMeal;
  ready: boolean;
  chef: Chef;
  friends: CookAlongFriend[];
  onSaved?: () => void;
  onPendingChange?: (saving: boolean) => void;
}) {
  const request = useRef<Parameters<CompleteMeal>[0] | null>(null);
  const focusResult = useRef(false);
  const [mealId, setMealId] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [quests, setQuests] = useState<QuestBoard | null>(null);
  const [status, setStatus] = useState<
    "idle" | "saving" | "saved" | "insufficient_pantry" | "error"
  >("idle");

  async function confirm() {
    setStatus("saving");
    onPendingChange?.(true);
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
      onSaved?.();
      setCelebrating(true);
      setStatus("saved");
      setQuests(await loadBoard(kitchenTimeZone()));
    } catch {
      setStatus("error");
    } finally {
      onPendingChange?.(false);
    }
  }

  if (!ready || !recipe.ingredients.length) return null;
  if (status === "saved" && mealId) {
    if (celebrating) {
      return (
        <MealCelebration
          chef={chef}
          title={recipe.title}
          onContinue={() => {
            focusResult.current = true;
            setCelebrating(false);
          }}
        />
      );
    }
    const finished = quests?.quests.filter((quest) => quest.complete) ?? [];
    return (
      <div
        className="space-y-4 rounded-2xl"
        role="group"
        aria-label="Your saved meal"
        tabIndex={-1}
        ref={(node) => {
          // The button that closed the celebration is gone, so hand focus here.
          if (!node || !focusResult.current) return;
          focusResult.current = false;
          node.focus();
        }}
      >
        {finished.length > 0 && (
          <section className="space-y-2 rounded-2xl border-[3px] border-border bg-[#ffe9a0] p-4">
            <p className="font-bold">Quest complete</p>
            <ul className="grid gap-1">
              {finished.map((quest) => (
                <li key={quest.id} className="flex flex-wrap items-center gap-x-3">
                  {quest.title} <QuestReward reward={quest.reward} prize={quest.prize} />
                </li>
              ))}
            </ul>
            <p>
              <CrumbsIcon className="mr-1.5 align-[-3px]" />
              {quests?.crumbs} {currencyName} ready for the shop.
            </p>
            <Link
              href="/shop"
              className={`${button} w-full bg-[#ffbf69]`}
            >
              Unlock a cosmetic
            </Link>
          </section>
        )}
        <MealPhoto mealId={mealId} title={recipe.title} friends={friends} />
      </div>
    );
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
            {name}: <Measure quantity={quantity} unit={unit} ingredientId={ingredientId} />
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
