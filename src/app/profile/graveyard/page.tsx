import { Suspense } from "react";
import { io } from "next/cache";
import { KitchenLoader } from "@/components/kitchen-loader";
import {
  GraveyardNotice,
  GraveyardRecapView,
} from "@/components/profile/graveyard";
import { loadKitchenInsights } from "@/lib/profile/kitchen";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata = { title: "Ingredient Graveyard | FridgeQuest" };

async function GraveyardScreen() {
  await io();

  if (!isSupabaseConfigured()) {
    return (
      <GraveyardNotice
        title="Graveyard unavailable"
        href="/profile"
        action="Back to chef"
      />
    );
  }

  const account = await getAuthenticatedUser();
  if (!account) {
    return (
      <GraveyardNotice
        title="Sign in to see the Graveyard"
        href="/login?next=/profile/graveyard"
        action="Sign in"
      />
    );
  }

  const insights = await loadKitchenInsights(account.supabase, account.user.id);
  if (!insights) {
    return (
      <GraveyardNotice
        title="Couldn’t open the Graveyard"
        href="/profile/graveyard"
        action="Try again"
      />
    );
  }

  return <GraveyardRecapView recap={insights.graveyard} />;
}

export default function GraveyardPage() {
  return (
    <Suspense fallback={<KitchenLoader label="Opening the Graveyard…" />}>
      <GraveyardScreen />
    </Suspense>
  );
}
