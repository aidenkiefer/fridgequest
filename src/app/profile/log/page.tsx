import { Suspense } from "react";
import { io } from "next/cache";
import { MealLog, MealLogNotice } from "@/components/profile/meal-log";
import { tagsByMeal } from "@/lib/cooking/cook-along";
import { loadAcceptedFriends, loadCookNames } from "@/lib/friends/load-friends";
import { readChef } from "@/lib/profile/chef";
import { cheerFor, loadMealCheers } from "@/lib/friends/load-cheers";
import { loadKitchenInsights } from "@/lib/profile/kitchen";
import {
  mergeLoggedMeals,
  toLoggedMeals,
  visibleLogPhotoPaths,
  type MealRow,
} from "@/lib/profile/meals";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata = { title: "Meal history | FridgeQuest" };

async function signedPhotoUrls(
  supabase: NonNullable<
    Awaited<ReturnType<typeof getAuthenticatedUser>>
  >["supabase"],
  paths: string[],
) {
  const urls = new Map<string, string>();
  if (!paths.length) return urls;

  const { data, error } = await supabase.storage
    .from("meal-photos")
    .createSignedUrls(paths, 60 * 10);
  if (error || !data) return urls;

  for (const item of data) {
    if (item.path && item.signedUrl && !item.error) {
      urls.set(item.path, item.signedUrl);
    }
  }
  return urls;
}

async function MealHistory() {
  // Auth cookies and the Supabase session clock are request-time work.
  await io();

  if (!isSupabaseConfigured()) {
    return (
      <MealLogNotice
        title="Meal history unavailable"
        body="Accounts aren’t set up here, so completed meals can’t be saved."
        href="/profile"
        action="Back to chef"
      />
    );
  }

  const account = await getAuthenticatedUser();
  if (!account) {
    return (
      <MealLogNotice
        title="Sign in to see meals"
        body="Your cooking log stays with your account. Sign in to see meals you have completed."
        href="/login?next=/profile/log"
        action="Sign in"
      />
    );
  }

  const [profileResult, mealsResult, tagsResult, insights, friends] =
    await Promise.all([
      account.supabase
        .from("profiles")
        .select(
          "display_name, presentation, hairstyle, skin_color, hair_color, eye_color, expression, name_color, personality, apron, hat, kitchen_background",
        )
        .eq("id", account.user.id)
        .maybeSingle(),
      account.supabase
        .from("meals")
        .select("id, user_id, title, photo_path, cooked_at, posted_at")
        .eq("user_id", account.user.id)
        .order("cooked_at", { ascending: false }),
      account.supabase.from("cook_alongs").select("meal_id, cook_id"),
      loadKitchenInsights(account.supabase, account.user.id),
      loadAcceptedFriends(account.supabase, account.user.id),
    ]);

  if (profileResult.error || mealsResult.error || tagsResult.error || !insights) {
    return (
      <MealLogNotice
        title="Couldn’t open meal history"
        body="Please refresh and try again."
        href="/profile/log"
        action="Try again"
      />
    );
  }

  const ownMeals = toLoggedMeals((mealsResult.data ?? []) as MealRow[]);
  const tags = tagsByMeal(tagsResult.data ?? []);
  const taggedMealIds = [
    ...new Set(
      (tagsResult.data ?? []).flatMap((row) =>
        typeof row.meal_id === "string" && row.cook_id === account.user.id
          ? [row.meal_id]
          : [],
      ),
    ),
  ];
  const taggedResult = taggedMealIds.length
    ? await account.supabase
        .from("meals")
        .select("id, user_id, title, photo_path, cooked_at, posted_at")
        .in("id", taggedMealIds)
    : { data: [] as MealRow[], error: null };

  if (taggedResult.error) {
    return (
      <MealLogNotice
        title="Couldn’t open meal history"
        body="Please refresh and try again."
        href="/profile/log"
        action="Try again"
      />
    );
  }

  const meals = mergeLoggedMeals([
    ownMeals,
    toLoggedMeals((taggedResult.data ?? []) as MealRow[]),
  ]);
  const cookIds = [
    ...new Set([
      ...meals.flatMap((meal) =>
        meal.ownerId && meal.ownerId !== account.user.id ? [meal.ownerId] : [],
      ),
      ...[...tags.values()].flat(),
    ]),
  ];
  const names = await loadCookNames(account.supabase, cookIds);
  const photos = await signedPhotoUrls(
    account.supabase,
    visibleLogPhotoPaths(meals),
  );
  const postedIds = meals.flatMap((meal) => (meal.postedAt ? [meal.id] : []));
  let cheers;
  try {
    cheers = await loadMealCheers(
      account.supabase,
      postedIds,
      account.user.id,
    );
  } catch {
    return (
      <MealLogNotice
        title="Couldn’t open meal history"
        body="Please refresh and try again."
        href="/profile/log"
        action="Try again"
      />
    );
  }

  return (
    <MealLog
      chef={readChef(profileResult.data)}
      chefName={profileResult.data?.display_name?.trim() ?? ""}
      streak={insights.streak}
      takeoutUsd={insights.takeoutUsd}
      friends={friends.map((friend) => ({ id: friend.id, name: friend.name }))}
      meals={meals.map((meal) => {
        const taggedIds = tags.get(meal.id) ?? [];
        const owned = meal.ownerId === account.user.id || meal.ownerId == null;
        const cookAlongNames = owned
          ? taggedIds.flatMap((id) => {
              const name = names.get(id);
              return name ? [name] : [];
            })
          : meal.ownerId
            ? [names.get(meal.ownerId) ?? "Chef"]
            : [];
        return {
          ...meal,
          owned,
          taggedIds,
          cookAlongNames,
          photoUrl: meal.photoPath ? (photos.get(meal.photoPath) ?? null) : null,
          cheer: meal.postedAt ? cheerFor(cheers, meal.id) : null,
        };
      })}
    />
  );
}

export default function MealHistoryPage() {
  return (
    <Suspense fallback={<p role="status">Opening your meal history…</p>}>
      <MealHistory />
    </Suspense>
  );
}
