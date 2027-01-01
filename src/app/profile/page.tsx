import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { KitchenLoader } from "@/components/kitchen-loader";
import { AddFriend } from "@/components/friends/add-friend";
import { FriendsPanel } from "@/components/friends/friends-panel";
import { FriendRecipes } from "@/components/friends/friend-recipes";
import { KitchenDialog, KitchenOptions, quietAction } from "@/components/kitchen-dialog";
import { PixelImage } from "@/components/art/pixel-image";
import { MovingChef } from "@/components/profile/moving-chef";
import { ChefEditor } from "@/components/profile/chef-editor";
import { Inventory } from "@/components/profile/inventory";
import { KitchenStats } from "@/components/profile/kitchen-stats";
import { ProfileSignInNotice } from "@/components/profile/sign-in-notice";
import { loadFriendDirectory } from "@/lib/friends/load-friends";
import { inventoryItems } from "@/lib/profile/inventory";
import { formatCookedAt } from "@/lib/profile/meals";
import { readChef } from "@/lib/profile/chef";
import { loadKitchenInsights } from "@/lib/profile/kitchen";
import { parseGifts } from "@/lib/quests/gifts";
import { kitchenWall } from "@/lib/quests/kitchen-wall";
import { parseSavedBoxes } from "@/lib/quests/loot-box";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My chef | FridgeQuest" };

const chefButton =
  "relative inline-flex min-h-16 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border-[3px] border-border px-1 py-1.5 text-[clamp(0.75rem,3.6vw,0.875rem)] leading-tight font-bold shadow-[0_3px_var(--border)] hover:brightness-105 active:translate-y-[3px] active:shadow-none";

function Badge({ count }: { count: number }) {
  return (
    <span className="absolute -top-2 -right-1 min-w-6 rounded-full border-2 border-border bg-accent px-1 text-center text-xs leading-5 text-card">
      {count}
    </span>
  );
}

async function ProfileContent() {
  // Auth cookies and the Supabase session clock are request-time work.
  await io();
  const auth = await getAuthenticatedUser();
  if (!auth) {
    return <ProfileSignInNotice />;
  }

  const [{ data, error }, insights, directory, recent, owned, boxes, inbox, trades] = await Promise.all([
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
    auth.supabase.from("owned_cosmetics").select("cosmetic_id, quantity, cosmetics(rarity)").eq("user_id", auth.user.id),
    auth.supabase.rpc("saved_crates"),
    auth.supabase.rpc("gift_inbox"),
    auth.supabase.rpc("trade_inbox"),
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
  const name = data?.display_name;
  const unclaimed = parseGifts(inbox.data).filter((gift) => gift.received).length
    + (Array.isArray(trades.data) ? trades.data.length : 0);
  const requests = directory?.incoming.length ?? 0;
  const friendCount = directory ? `Friends (${directory.friends.length})` : "Friends";
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-4">
      {insights && <KitchenStats streak={insights.streak} takeoutUsd={insights.takeoutUsd} showGraveyard={false} />}
      <header className="kitchen-card grid gap-3 p-3 sm:p-5">
        <div className="flex gap-3 sm:gap-5">
          <div
            className="flex aspect-[5/6] w-[46%] max-w-56 shrink-0 items-end justify-center rounded-xl border-[3px] border-border"
            style={kitchenWall(chef.background)}
          >
            <MovingChef chef={chef} className="h-[84%] w-auto" />
          </div>
          <div className="@container flex min-w-0 flex-1 flex-col gap-3">
            <div className="my-auto">
              {name && <p className="font-semibold text-muted">My chef</p>}
              {/* Short names grow to fill the line. Twelve letters still fit on one. */}
              <h1 className="font-[family-name:var(--font-display)] leading-none wrap-anywhere"
                style={{ fontSize: `clamp(1.5rem, ${Math.round(228 / (name || "My chef").length)}cqw, 3.5rem)` }}>
                {name || "My chef"}
              </h1>
            </div>
            <Link href="/profile/inbox" className={`${chefButton} bg-[#e4d4f4]`}
              aria-label={unclaimed ? `Inbox, ${unclaimed} to claim` : "Inbox"}>
              <PixelImage src="/art/icons/inbox.png" width={32} /> Inbox
              {unclaimed > 0 && <Badge count={unclaimed} />}
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <KitchenDialog title="Edit chef" buttonClass={`${chefButton} bg-[#ffe9a0]`}
            buttonText={<><PixelImage src="/art/icons/pencil.png" width={32} /> Edit chef</>}>
            <ChefEditor initialName={name ?? ""} initialChef={chef} />
          </KitchenDialog>
          <KitchenDialog title="Friends" buttonClass={`${chefButton} bg-[#cfeefa]`}
            buttonLabel={requests ? `${friendCount}, ${requests} pending ${requests === 1 ? "request" : "requests"}` : undefined}
            buttonText={<>
              <PixelImage src="/art/icons/friends.png" width={32} /> {friendCount}
              {requests > 0 && <Badge count={requests} />}
            </>}>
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
          <AddFriend returnTo="/profile" buttonClass={`${chefButton} bg-[#ffd3dc]`}
            buttonText={<><PixelImage src="/art/icons/heart.png" width={32} /> Add friend</>} />
        </div>
      </header>
      {owned.error ? <p role="alert">Couldn’t load your inventory. Refresh to try again.</p> : (
        <Inventory chef={chef} friends={directory?.friends.map(({ id, name }) => ({ id, name })) ?? []} items={inventoryItems(owned.data)} boxes={parseSavedBoxes(boxes.data)} />
      )}
      {boxes.error && <p role="alert">Couldn’t load your loot boxes. Refresh to try again.</p>}
      <section className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-[family-name:var(--font-display)] text-3xl">Recent meals</h2>
          <KitchenOptions label="Profile options">
            <Link href="/profile/graveyard" className={quietAction}>Ingredient Graveyard</Link>
            <Link href="/quests" className={quietAction}>Quests</Link>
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
