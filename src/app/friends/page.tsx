import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { KitchenLoader } from "@/components/kitchen-loader";
import { FriendCode } from "@/components/friends/friend-code";
import { FriendRecipes, type FriendRecipeCard } from "@/components/friends/friend-recipes";
import { FriendsFeed, type FeedEntry } from "@/components/friends/friends-feed";
import { FriendsPanel } from "@/components/friends/friends-panel";
import { FriendsSignInNotice } from "@/components/friends/sign-in-notice";
import { UnblockCookControl } from "@/components/friends/moderation-controls";
import { button, card, pixel } from "@/components/friends/styles";
import { cheerFor, loadMealCheers } from "@/lib/friends/load-cheers";
import {
  cookName,
  otherCookId,
  toFeedMeals,
  visiblePhotoPaths,
  type FriendCook,
  type FriendshipRow,
} from "@/lib/friends/friends";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata = { title: "Friends | FridgeQuest" };

const chefSelect =
  "id, display_name, presentation, hairstyle, skin_color, hair_color, eye_color, expression, name_color, personality";

type ProfileRow = {
  id: string;
  display_name: string | null;
  presentation: string | null;
  hairstyle: string | null;
  skin_color: string | null;
  hair_color: string | null;
  eye_color: string | null;
  expression: string | null;
  name_color: string | null;
  personality: string | null;
};

function toCook(row: ProfileRow | undefined, id: string): FriendCook {
  return {
    id,
    name: cookName(row?.display_name),
    chef: {
      presentation: row?.presentation,
      hairstyle: row?.hairstyle,
      skin_color: row?.skin_color,
      hair_color: row?.hair_color,
      eye_color: row?.eye_color,
      expression: row?.expression,
      name_color: row?.name_color,
      personality: row?.personality,
    },
  };
}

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

async function FriendsContent({ searchParams }: Pick<PageProps<"/friends">, "searchParams">) {
  await io();

  if (!isSupabaseConfigured()) {
    return (
      <section className={`${card} mx-auto max-w-md px-6 py-10 text-center`}>
        <h1 className={`${pixel.className} text-4xl`}>Friends unavailable</h1>
      </section>
    );
  }

  const account = await getAuthenticatedUser();
  if (!account) return <FriendsSignInNotice />;

  const codeResult = await account.supabase.rpc("ensure_friend_code");
  if (codeResult.error || typeof codeResult.data !== "string") {
    return (
      <section className={`${card} mx-auto max-w-md px-6 py-10 text-center`}>
        <h1 className={`${pixel.className} text-4xl`}>Couldn’t open friends</h1>
      </section>
    );
  }

  const [friendshipsResult, mealsResult, blocksResult] = await Promise.all([
    account.supabase
      .from("friendships")
      .select("id, requester_id, addressee_id, status")
      .order("created_at", { ascending: false }),
    account.supabase
      .from("meals")
      .select("id, user_id, title, photo_path, cooked_at, posted_at, recipe_id")
      .not("posted_at", "is", null)
      .neq("user_id", account.user.id)
      .order("posted_at", { ascending: false }),
    account.supabase.rpc("list_blocked_cooks"),
  ]);

  if (friendshipsResult.error || mealsResult.error) {
    return (
      <section className={`${card} mx-auto max-w-md px-6 py-10 text-center`}>
        <h1 className={`${pixel.className} text-4xl`}>Couldn’t open friends</h1>
      </section>
    );
  }

  const friendships = (friendshipsResult.data ?? []) as FriendshipRow[];
  const cookIds = [
    ...new Set(
      friendships.flatMap((row) => {
        const other = otherCookId(row, account.user.id);
        return other ? [other] : [];
      }),
    ),
  ];
  const meals = toFeedMeals(mealsResult.data ?? []);
  const recipesResult = await account.supabase
    .from("recipes")
    .select("id, title, user_id, shared_at")
    .eq("source", "personal")
    .not("shared_at", "is", null)
    .neq("user_id", account.user.id)
    .order("title");
  if (recipesResult.error) {
    return (
      <section className={`${card} mx-auto max-w-md px-6 py-10 text-center`}>
        <h1 className={`${pixel.className} text-4xl`}>Couldn’t open friends</h1>
      </section>
    );
  }
  const friendRecipeRows = (recipesResult.data ?? []).flatMap((row) => {
    if (typeof row.id !== "string" || typeof row.title !== "string") return [];
    if (typeof row.user_id !== "string") return [];
    return [{ id: row.id, title: row.title, cookId: row.user_id }];
  });
  const feedCookIds = [...new Set(meals.map((meal) => meal.cookId))];
  const recipeCookIds = [...new Set(friendRecipeRows.map((row) => row.cookId))];
  const profileIds = [...new Set([...cookIds, ...feedCookIds, ...recipeCookIds])];

  const profilesResult = profileIds.length
    ? await account.supabase.from("profiles").select(chefSelect).in("id", profileIds)
    : { data: [] as ProfileRow[], error: null };

  if (profilesResult.error) {
    return (
      <section className={`${card} mx-auto max-w-md px-6 py-10 text-center`}>
        <h1 className={`${pixel.className} text-4xl`}>Couldn’t open friends</h1>
      </section>
    );
  }

  const profiles = new Map(
    ((profilesResult.data ?? []) as ProfileRow[]).map((row) => [row.id, row]),
  );

  const incoming = friendships.flatMap((row) => {
    if (row.status !== "pending" || row.addressee_id !== account.user.id) {
      return [];
    }
    if (typeof row.id !== "string" || typeof row.requester_id !== "string") {
      return [];
    }
    return [{ id: row.id, cook: toCook(profiles.get(row.requester_id), row.requester_id) }];
  });
  const outgoing = friendships.flatMap((row) => {
    if (row.status !== "pending" || row.requester_id !== account.user.id) {
      return [];
    }
    if (typeof row.id !== "string" || typeof row.addressee_id !== "string") {
      return [];
    }
    return [{ id: row.id, cook: toCook(profiles.get(row.addressee_id), row.addressee_id) }];
  });
  const friends = friendships.flatMap((row) => {
    if (row.status !== "accepted") return [];
    const other = otherCookId(row, account.user.id);
    return other ? [toCook(profiles.get(other), other)] : [];
  });

  const photos = await signedPhotoUrls(
    account.supabase,
    visiblePhotoPaths(meals),
  );
  let cheers;
  try {
    cheers = await loadMealCheers(
      account.supabase,
      meals.map((meal) => meal.id),
      account.user.id,
    );
  } catch {
    return (
      <section className={`${card} mx-auto max-w-md px-6 py-10 text-center`}>
        <h1 className={`${pixel.className} text-4xl`}>Couldn’t open friends</h1>
      </section>
    );
  }
  const feed: FeedEntry[] = meals.map((meal) => ({
    ...meal,
    photoUrl: meal.photoPath ? (photos.get(meal.photoPath) ?? null) : null,
    cook: toCook(profiles.get(meal.cookId), meal.cookId),
    cheer: cheerFor(cheers, meal.id),
  }));
  const friendRecipes: FriendRecipeCard[] = friendRecipeRows.map((recipe) => ({
    id: recipe.id,
    title: recipe.title,
    cookName: toCook(profiles.get(recipe.cookId), recipe.cookId).name,
  }));

  const blockedCooks = blocksResult.data ?? [];
  const showBlocked = (await searchParams).manage === "blocked";

  return (
    <div className="tablet-friends mx-auto grid w-full max-w-3xl gap-4 pb-2">
      <header className={`${card} bg-[#ffe9a0] p-4 sm:p-5`}>
        <h1 className={`${pixel.className} text-4xl sm:text-5xl`}>Friends</h1>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link href="/friends#add-friend" className={`${button} bg-[#9be4be]`}>Add a friend</Link>
          <Link href="/friends#friend-code" className={`${button} bg-card`}>My friend code</Link>
        </div>
      </header>
      <div className="tablet-friends-columns grid items-start gap-4">
        <section aria-labelledby="kitchen-feed" className="min-w-0 grid gap-3">
          <h2 id="kitchen-feed" className={`${pixel.className} text-3xl`}>Kitchen feed</h2>
          <FriendsFeed key={blockedCooks.map((cook) => cook.id).join(",")} meals={feed} />
        </section>
        <div className="min-w-0 grid gap-4">
          <div id="friend-code" className="scroll-mt-4">
            <FriendCode code={codeResult.data} />
          </div>
          <FriendsPanel incoming={incoming} outgoing={outgoing} friends={friends} />
          <FriendRecipes recipes={friendRecipes} />
          <details id="blocked-cooks" open={showBlocked || undefined} className={`${card} scroll-mt-4 p-4`}>
            <summary className={`${pixel.className} cursor-pointer text-2xl`}>Blocked cooks</summary>
            {blocksResult.error && <p role="alert" className="mt-2">Couldn’t load blocked cooks.</p>}
            {!blocksResult.error && blockedCooks.length === 0 && <p className="mt-2">No blocked cooks.</p>}
            {blockedCooks.length > 0 && (
              <ul className="mt-3 grid gap-2">
                {blockedCooks.map((cook) => (
                  <li key={cook.id} className="flex flex-wrap items-center justify-between gap-2">
                    <span>{cookName(cook.display_name)}</span>
                    <UnblockCookControl cookId={cook.id} name={cookName(cook.display_name)} />
                  </li>
                ))}
              </ul>
            )}
          </details>
        </div>
      </div>
    </div>
  );
}

export default function FriendsPage({ searchParams }: PageProps<"/friends">) {
  return (
    <Suspense fallback={<KitchenLoader label="Opening friends…" />}>
      <FriendsContent searchParams={searchParams} />
    </Suspense>
  );
}
