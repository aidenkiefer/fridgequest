import webpush from "web-push";
import { isSafePushEndpoint } from "./endpoint";
import { getVapidConfig } from "./vapid";

export type PushTarget = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

export type PushPayload = {
  title: string;
  body: string;
  url: string;
};

export type SendResult =
  | { status: "sent" }
  | { status: "gone" }
  | { status: "skipped" }
  | { status: "failed"; error: string };

export async function sendPush(
  target: PushTarget,
  payload: PushPayload,
): Promise<SendResult> {
  const vapid = getVapidConfig();
  if (!vapid) return { status: "skipped" };
  if (!isSafePushEndpoint(target.endpoint)) {
    return { status: "failed", error: "unsafe_endpoint" };
  }

  webpush.setVapidDetails(vapid.subject, vapid.publicKey, vapid.privateKey);

  try {
    await webpush.sendNotification(
      {
        endpoint: target.endpoint,
        keys: { p256dh: target.p256dh, auth: target.auth },
      },
      JSON.stringify(payload),
      { TTL: 60 * 60 },
    );
    return { status: "sent" };
  } catch (error) {
    const statusCode =
      error && typeof error === "object" && "statusCode" in error
        ? Number(error.statusCode)
        : 0;
    if (statusCode === 404 || statusCode === 410) return { status: "gone" };
    const message = error instanceof Error ? error.message : "send_failed";
    return { status: "failed", error: message };
  }
}
