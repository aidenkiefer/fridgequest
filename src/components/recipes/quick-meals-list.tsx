import Image from "next/image";
import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import { quickArt } from "@/components/pantry/inventory";
import type { QuickMealOption } from "@/lib/recipes/quick-meals";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

/** Leftovers and quick meals that can be eaten without picking a recipe. */
export function QuickMealsList({ meals }: { meals: readonly QuickMealOption[] }) {
  return (
    <section
      aria-labelledby="quick-meals-title"
      className="grid gap-3 rounded-2xl border-[3px] border-border bg-card p-4 shadow-[0_4px_var(--border)]"
    >
      <h2 id="quick-meals-title" className={`${pixel.className} text-2xl`}>
        Quick Meals &amp; Leftovers
      </h2>
      {meals.length ? (
        <ul className="grid gap-2">
          {meals.map((meal) => (
            <li key={meal.id} className="flex items-center gap-3">
              <Image
                src={quickArt(meal.pantryKind)!}
                alt=""
                width={32}
                height={32}
                unoptimized
                className="shrink-0 [image-rendering:pixelated]"
              />
              <span className="min-w-0 wrap-anywhere">
                <strong className="block">{meal.name}</strong>
                <span className="text-sm text-muted">
                  {meal.pantryKind === "leftover" ? "Leftover" : "Quick meal"} · {meal.quantity}{" "}
                  {meal.unit} ·{" "}
                  {meal.expiresOn
                    ? `Use by ${shortDate.format(new Date(meal.expiresOn))}`
                    : "No date"}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">
          Nothing ready right now.{" "}
          <Link href="/pantry" className="underline">
            Add leftovers or quick meals
          </Link>
          .
        </p>
      )}
    </section>
  );
}
