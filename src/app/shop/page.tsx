import { Suspense } from "react";
import { io } from "next/cache";
import { KitchenLoader } from "@/components/kitchen-loader";
import { QuestNotice } from "@/components/quests/quest-board";
import { ShopLoader } from "@/components/shop/shop-loader";
import { loadAcceptedFriends } from "@/lib/friends/load-friends";
import { readChef } from "@/lib/profile/chef";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata = { title: "Cosmetic shop | FridgeQuest" };

async function ShopKitchen() {
  await io();
  if (!isSupabaseConfigured()) {
    return (
      <QuestNotice
        title="Shop unavailable"
        body="Accounts aren’t set up here, so cosmetics can’t be saved."
        href="/"
        action="Back home"
      />
    );
  }
  const account = await getAuthenticatedUser();
  if (!account) {
    return (
      <QuestNotice
        title="Sign in for the shop"
        body="Cosmetic rewards stay with your account."
        href="/login?next=/shop"
        action="Sign in"
      />
    );
  }
  const [profile, friends] = await Promise.all([
    account.supabase
      .from("profiles")
      .select(
        "presentation, hairstyle, skin_color, hair_color, eye_color, expression, name_color, personality, apron, hat, kitchen_background",
      )
      .eq("id", account.user.id)
      .maybeSingle(),
    loadAcceptedFriends(account.supabase, account.user.id),
  ]);
  if (profile.error) {
    return (
      <QuestNotice
        title="Couldn’t open the shop"
        body="Please refresh and try again."
        href="/shop"
        action="Try again"
      />
    );
  }
  return <ShopLoader chef={readChef(profile.data)} friends={friends.map(({ id, name }) => ({ id, name }))} />;
}

export default function ShopPage() {
  return (
    <Suspense fallback={<KitchenLoader label="Opening the shop…" />}>
      <ShopKitchen />
    </Suspense>
  );
}
