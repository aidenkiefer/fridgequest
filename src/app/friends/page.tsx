import { Suspense } from "react";
import { io } from "next/cache";
import { KitchenLoader } from "@/components/kitchen-loader";
import { FriendsFeed, type FeedEntry } from "@/components/friends/friends-feed";
import { FriendsSignInNotice } from "@/components/friends/sign-in-notice";
import { card, pixel } from "@/components/friends/styles";
import { cheerFor, loadMealCheers } from "@/lib/friends/load-cheers";
import { loadFriendCooks } from "@/lib/friends/load-friends";
import { toFeedMeals, visiblePhotoPaths } from "@/lib/friends/friends";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata = { title: "Feed | FridgeQuest" };

function FeedNotice({ title }: { title: string }) {
  return <section className={`${card} mx-auto max-w-md px-6 py-10 text-center`}>
    <h1 className={`${pixel.className} text-4xl`}>{title}</h1>
  </section>;
}

async function FeedContent() {
  await io();
  if (!isSupabaseConfigured()) return <FeedNotice title="Feed unavailable" />;
  const account = await getAuthenticatedUser();
  if (!account) return <FriendsSignInNotice />;
  const { supabase, user } = account;

  const [mealsResult, friendsResult] = await Promise.all([
    supabase.from("meals").select("id, user_id, title, photo_path, cooked_at, posted_at, recipe_id")
      .not("posted_at", "is", null).neq("user_id", user.id).order("posted_at", { ascending: false }),
    supabase.from("friendships").select("id", { count: "exact", head: true })
      .eq("status", "accepted").or(`requester_id.eq.${user.id},addressee_id.eq.${user.id}`),
  ]);
  if (mealsResult.error) return <FeedNotice title="Couldn’t open the feed" />;
  const meals = toFeedMeals(mealsResult.data ?? []);
  const paths = visiblePhotoPaths(meals);
  const [cooks, photos, cheers] = await Promise.all([
    loadFriendCooks(supabase, [...new Set(meals.map((meal) => meal.cookId))]),
    paths.length ? supabase.storage.from("meal-photos").createSignedUrls(paths, 600) : null,
    loadMealCheers(supabase, meals.map((meal) => meal.id), user.id).catch(() => null),
  ]);
  if (!cooks || !cheers) return <FeedNotice title="Couldn’t open the feed" />;
  const urls = new Map((photos?.data ?? []).flatMap((photo) =>
    photo.path && photo.signedUrl && !photo.error ? [[photo.path, photo.signedUrl] as const] : [],
  ));
  const feed: FeedEntry[] = meals.flatMap((meal) => {
    const cook = cooks.get(meal.cookId);
    if (!cook) return [];
    return [{
      ...meal,
      photoUrl: meal.photoPath ? urls.get(meal.photoPath) ?? null : null,
      cook,
      cheer: cheerFor(cheers, meal.id),
    }];
  });
  return (
    <section className="mx-auto grid w-full max-w-2xl gap-3 pb-2">
      <h1 className={`${pixel.className} text-4xl sm:text-5xl`}>Feed</h1>
      <FriendsFeed meals={feed} showInvite={friendsResult.count === 0} />
    </section>
  );
}

export default function FriendsPage() {
  return <Suspense fallback={<KitchenLoader label="Opening the feed…" />}><FeedContent /></Suspense>;
}
