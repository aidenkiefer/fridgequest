import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { KitchenLoader } from "@/components/kitchen-loader";
import { AddFriend } from "@/components/friends/add-friend";
import { FriendsPanel } from "@/components/friends/friends-panel";
import { FriendRecipes } from "@/components/friends/friend-recipes";
import { KitchenDialog, KitchenOptions, quietAction } from "@/components/kitchen-dialog";
import { ChefAvatar } from "@/components/profile/chef-avatar";
import { ChefEditor } from "@/components/profile/chef-editor";
import { KitchenStats } from "@/components/profile/kitchen-stats";
import { ProfileSignInNotice } from "@/components/profile/sign-in-notice";
import { loadFriendDirectory } from "@/lib/friends/load-friends";
import { formatCookedAt } from "@/lib/profile/meals";
import { readChef } from "@/lib/profile/chef";
import { loadKitchenInsights } from "@/lib/profile/kitchen";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My chef | FridgeQuest" };

async function ProfileContent() {
  // Auth cookies and the Supabase session clock are request-time work.
  await io();
  const auth = await getAuthenticatedUser();
  if (!auth) {
    return <ProfileSignInNotice />;
  }

  const [{ data, error }, insights, directory, recent] = await Promise.all([
    auth.supabase
      .from("profiles")
      .select(
        "display_name, presentation, hairstyle, skin_color, hair_color, eye_color, expression, name_color, personality, apron, hat, kitchen_background",
      )
      .eq("id", auth.user.id)
      .maybeSingle(),
    loadKitchenInsights(auth.supabase, auth.user.id),
    loadFriendDirectory(auth.supabase, auth.user.id),
    auth.supabase.from("meals").select("id, title, cooked_at").eq("user_id", auth.user.id)
      .order("cooked_at", { ascending: false }).limit(3),
  ]);

  if (error) {
    return (
      <section className="rounded-2xl border-4 border-border bg-card px-3 py-2 shadow-[4px_4px_0_#5a3344] sm:p-5">
        <header className="mb-2 flex items-center justify-between">
          <h1 className="font-mono text-2xl font-bold">My chef</h1>
          <Link
            className="flex min-h-11 items-center font-semibold underline underline-offset-4"
            href="/settings"
          >
            Settings
          </Link>
        </header>
        <p role="alert">Couldn’t load your chef. Reload the page to try again.</p>
      </section>
    );
  }

  const chef = readChef(data);
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-4">
      <header className="kitchen-card grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 p-3 sm:gap-5 sm:p-5">
        <div className="grid size-20 place-items-center sm:size-28"><ChefAvatar chef={chef} /></div>
        <div className="min-w-0">
          <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl">My chef</h1>
          {data?.display_name && <p className="font-semibold wrap-anywhere">{data.display_name}</p>}
          <div className="flex flex-wrap items-center">
            <KitchenDialog title="Edit chef" buttonText="Edit chef">
              <ChefEditor key={JSON.stringify([data?.display_name, chef])} initialName={data?.display_name ?? ""} initialChef={chef} />
            </KitchenDialog>
            <KitchenDialog title="Friends" buttonText={directory ? `Friends (${directory.friends.length})` : "Friends"}>
              {directory ? (
                <>
                  <FriendsPanel incoming={directory.incoming} outgoing={directory.outgoing} friends={directory.friends} />
                  {directory.recipes.length > 0 && (
                    <details><summary className={quietAction}>Recipes from friends</summary>
                      <FriendRecipes recipes={directory.recipes} />
                    </details>
                  )}
                </>
              ) : <p role="alert">Couldn’t load friends. Refresh to try again.</p>}
            </KitchenDialog>
            <AddFriend returnTo="/profile" />
          </div>
          {directory && directory.incoming.length > 0 && (
            <p role="status" className="px-2 text-sm font-bold">{directory.incoming.length} pending {directory.incoming.length === 1 ? "request" : "requests"}</p>
          )}
        </div>
      </header>
      {insights && <KitchenStats streak={insights.streak} takeoutUsd={insights.takeoutUsd} showGraveyard={false} />}
      <section className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-[family-name:var(--font-display)] text-3xl">Recent meals</h2>
          <KitchenOptions label="Profile options">
            <Link href="/profile/graveyard" className={quietAction}>Ingredient Graveyard</Link>
            <Link href="/quests" className={quietAction}>Quests</Link>
            <Link href="/shop" className={quietAction}>Cosmetic shop</Link>
          </KitchenOptions>
        </div>
        {recent.error ? <p role="alert">Couldn’t load recent meals.</p> : recent.data.length > 0 ? (
          <ul className="divide-y divide-border/20">
            {recent.data.map((meal) => (
              <li key={meal.id}>
                <Link href={`/profile/log#meal-${meal.id}`} className="flex min-h-11 flex-wrap items-center justify-between gap-2 py-2 font-semibold">
                  <span>{meal.title}</span>
                  <span className="text-sm text-muted">{formatCookedAt(meal.cooked_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="text-muted">Meals you log will appear here.</p>}
        <Link href="/profile/log" className={quietAction + " justify-self-start"}>Cooking log</Link>
      </section>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<KitchenLoader label="Loading your chef…" />}>
      <ProfileContent />
    </Suspense>
  );
}
