import {
  parsePushEndpoint,
  parsePushSubscription,
} from "@/lib/notifications/subscription";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const account = await getAuthenticatedUser();
  if (!account) {
    return Response.json({ error: "Sign in to save kitchen alerts." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid subscription." }, { status: 400 });
  }

  const subscription = parsePushSubscription(body);
  if (!subscription) {
    return Response.json({ error: "Invalid subscription." }, { status: 400 });
  }

  const { error } = await account.supabase.from("push_subscriptions").upsert(
    {
      user_id: account.user.id,
      endpoint: subscription.endpoint,
      p256dh: subscription.p256dh,
      auth: subscription.auth,
      time_zone: subscription.timeZone,
    },
    { onConflict: "user_id,endpoint" },
  );
  if (error) {
    return Response.json({ error: "Couldn’t save kitchen alerts." }, { status: 500 });
  }

  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const account = await getAuthenticatedUser();
  if (!account) {
    return Response.json({ error: "Sign in to change kitchen alerts." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid subscription." }, { status: 400 });
  }

  const endpoint = parsePushEndpoint(body);
  if (!endpoint) {
    return Response.json({ error: "Invalid subscription." }, { status: 400 });
  }

  const { error } = await account.supabase
    .from("push_subscriptions")
    .delete()
    .eq("user_id", account.user.id)
    .eq("endpoint", endpoint);
  if (error) {
    return Response.json({ error: "Couldn’t update kitchen alerts." }, { status: 500 });
  }

  return Response.json({ ok: true });
}
