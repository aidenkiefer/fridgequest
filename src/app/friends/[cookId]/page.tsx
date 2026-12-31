import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { KitchenLoader } from "@/components/kitchen-loader";
import {
  FriendProfile,
  FriendProfileNotice,
} from "@/components/friends/friend-profile";
import { FriendsSignInNotice } from "@/components/friends/sign-in-notice";
import {
  friendCookColumns,
  isUuid,
  toFeedMeals,
  toFriendCook,
  toFriendRecipes,
  visiblePhotoPaths,
} from "@/lib/friends/friends";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata = { title: "Friend | FridgeQuest" };

// Dynamic cook IDs leave the shared shell's usePathname() unknown at prerender.
export const instant = false;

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

async function FriendProfileContent({ cookId }: { cookId: string }) {
  await io();

  if (!isSupabaseConfigured()) {
    return (
      <FriendProfileNotice
        title="Friends unavailable"
        href="/"
        action="Home"
      />
    );
  }

  const account = await getAuthenticatedUser();
  if (!account) return <FriendsSignInNotice />;

  if (!isUuid(cookId)) {
    return (
      <FriendProfileNotice
        title="Friends only"
        href="/friends"
        action="Back to feed"
      />
    );
  }

  if (cookId === account.user.id) redirect("/profile");

  const [profileResult, mealsResult, recipesResult] = await Promise.all([
    account.supabase
      .from("profiles")
      .select(friendCookColumns)
      .eq("id", cookId)
      .maybeSingle(),
    account.supabase
      .from("meals")
      .select("id, user_id, title, photo_path, cooked_at, posted_at")
      .eq("user_id", cookId)
      .not("posted_at", "is", null)
      .order("cooked_at", { ascending: false })
      .limit(8),
    account.supabase
      .from("recipes")
      .select("id, title")
      .eq("user_id", cookId)
      .eq("source", "personal")
      .order("title"),
  ]);

  if (profileResult.error || mealsResult.error || recipesResult.error) {
    return (
      <FriendProfileNotice
        title="Couldn’t open this kitchen"
        href="/friends"
        action="Back to feed"
      />
    );
  }

  if (!profileResult.data) {
    return (
      <FriendProfileNotice
        title="Friends only"
        href="/friends"
        action="Back to feed"
      />
    );
  }

  const meals = toFeedMeals(mealsResult.data ?? []);
  const photos = await signedPhotoUrls(
    account.supabase,
    visiblePhotoPaths(meals),
  );

  return (
    <FriendProfile
      cook={toFriendCook(profileResult.data, cookId)}
      meals={meals.map((meal) => ({
        id: meal.id,
        title: meal.title,
        cookedAt: meal.cookedAt,
        photoUrl: meal.photoPath ? (photos.get(meal.photoPath) ?? null) : null,
      }))}
      recipes={toFriendRecipes(recipesResult.data ?? [])}
    />
  );
}

export default async function FriendProfilePage({
  params,
}: PageProps<"/friends/[cookId]">) {
  const { cookId } = await params;
  return (
    <Suspense fallback={<KitchenLoader label="Opening this kitchen…" />}>
      <FriendProfileContent cookId={cookId} />
    </Suspense>
  );
}
