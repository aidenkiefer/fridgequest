import { createServiceClient } from "@/lib/supabase/admin";
import { expirationNudgeCopy } from "./copy";
import { calendarDateInZone, isNudgeWorthy } from "./dates";
import { isSafePushEndpoint } from "./endpoint";
import { sendPush } from "./send";
import { isPushConfigured } from "./vapid";

type LotRow = {
  id: string;
  user_id: string;
  custom_name: string | null;
  ingredient_id: string | null;
  expires_on: string | null;
};

type SubscriptionRow = {
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  time_zone: string;
};

export type NudgeJobResult = {
  skipped?: string;
  users: number;
  sent: number;
  gone: number;
  failed: number;
  notifications: Array<{
    userId: string;
    title: string;
    body: string;
    items: string[];
  }>;
};

function lotName(
  lot: LotRow,
  catalog: Map<string, string>,
) {
  return lot.custom_name?.trim() || catalog.get(lot.ingredient_id ?? "") || "an ingredient";
}

export async function runExpirationNudges(now = new Date()): Promise<NudgeJobResult> {
  const empty: NudgeJobResult = {
    users: 0,
    sent: 0,
    gone: 0,
    failed: 0,
    notifications: [],
  };

  if (!isPushConfigured()) {
    return { ...empty, skipped: "vapid_unconfigured" };
  }

  const supabase = createServiceClient();
  if (!supabase) {
    return { ...empty, skipped: "service_role_unconfigured" };
  }

  const [subscriptionsResult, lotsResult, catalogResult, profilesResult] =
    await Promise.all([
      supabase
        .from("push_subscriptions")
        .select("user_id, endpoint, p256dh, auth, time_zone"),
      supabase
        .from("pantry_items")
        .select("id, user_id, custom_name, ingredient_id, expires_on")
        .not("expires_on", "is", null),
      supabase.from("ingredients").select("id, name"),
      supabase.from("profiles").select("id, display_name"),
    ]);

  if (
    subscriptionsResult.error ||
    lotsResult.error ||
    catalogResult.error ||
    profilesResult.error
  ) {
    throw new Error("nudge_query_failed");
  }

  const catalog = new Map(
    (catalogResult.data ?? []).map((row) => [row.id, row.name]),
  );
  const chefs = new Map(
    (profilesResult.data ?? []).map((row) => [row.id, row.display_name]),
  );
  const lotsByUser = new Map<string, LotRow[]>();
  for (const lot of (lotsResult.data ?? []) as LotRow[]) {
    const list = lotsByUser.get(lot.user_id) ?? [];
    list.push(lot);
    lotsByUser.set(lot.user_id, list);
  }

  const subscriptionsByUser = new Map<string, SubscriptionRow[]>();
  for (const row of (subscriptionsResult.data ?? []) as SubscriptionRow[]) {
    if (!isSafePushEndpoint(row.endpoint)) continue;
    const list = subscriptionsByUser.get(row.user_id) ?? [];
    list.push(row);
    subscriptionsByUser.set(row.user_id, list);
  }

  const result = { ...empty };

  for (const [userId, subscriptions] of subscriptionsByUser) {
    const timeZone = subscriptions[0]?.time_zone || "UTC";
    const today = calendarDateInZone(timeZone, now);
    const due = (lotsByUser.get(userId) ?? []).filter((lot) =>
      isNudgeWorthy(lot.expires_on, today),
    );
    if (!due.length) continue;

    const { data: already, error: alreadyError } = await supabase
      .from("expiration_nudges")
      .select("pantry_item_id")
      .eq("user_id", userId)
      .eq("nudged_on", today);
    if (alreadyError) throw new Error("nudge_query_failed");

    const seen = new Set((already ?? []).map((row) => row.pantry_item_id));
    const fresh = due.filter((lot) => !seen.has(lot.id));
    if (!fresh.length) continue;

    const copy = expirationNudgeCopy(
      fresh.map((lot) => ({
        name: lotName(lot, catalog),
        expiresOn: lot.expires_on ?? today,
      })),
      today,
      chefs.get(userId),
    );
    if (!copy) continue;

    result.users += 1;
    result.notifications.push({
      userId,
      title: copy.title,
      body: copy.body,
      items: fresh.map((lot) => lotName(lot, catalog)),
    });

    let delivered = false;
    for (const subscription of subscriptions) {
      const sent = await sendPush(subscription, copy);
      if (sent.status === "sent") {
        result.sent += 1;
        delivered = true;
      } else if (sent.status === "gone") {
        result.gone += 1;
        await supabase
          .from("push_subscriptions")
          .delete()
          .eq("user_id", userId)
          .eq("endpoint", subscription.endpoint);
      } else if (sent.status === "failed") {
        result.failed += 1;
      }
    }

    if (delivered) {
      const { error: insertError } = await supabase.from("expiration_nudges").insert(
        fresh.map((lot) => ({
          user_id: userId,
          pantry_item_id: lot.id,
          nudged_on: today,
        })),
      );
      if (insertError) throw new Error("nudge_receipt_failed");
    }
  }

  return result;
}
