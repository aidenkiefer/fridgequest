import { Suspense } from "react";
import { io } from "next/cache";
import { KitchenLoader } from "@/components/kitchen-loader";
import { QuestLoader } from "@/components/quests/quest-loader";
import { QuestNotice } from "@/components/quests/quest-board";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata = { title: "Quests | FridgeQuest" };

async function QuestsKitchen() {
  await io();
  if (!isSupabaseConfigured()) {
    return (
      <QuestNotice
        title="Quests unavailable"
        body="Accounts aren’t set up here, so quests can’t be saved."
        href="/"
        action="Back home"
      />
    );
  }
  const account = await getAuthenticatedUser();
  if (!account) {
    return (
      <QuestNotice
        title="Sign in for quests"
        body="Daily and weekly quests stay with your account."
        href="/login?next=/quests"
        action="Sign in"
      />
    );
  }
  return <QuestLoader />;
}

export default function QuestsPage() {
  return (
    <Suspense fallback={<KitchenLoader label="Opening quests…" />}>
      <QuestsKitchen />
    </Suspense>
  );
}
