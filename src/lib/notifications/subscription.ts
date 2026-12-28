const pushHost =
  /^(?:[a-z0-9-]+\.)*(?:googleapis\.com|google\.com|mozilla\.com|mozaws\.net|push\.apple\.com|notify\.windows\.com|windows\.com)$/i;

function isSafePushEndpoint(endpoint: string) {
  if (!URL.canParse(endpoint)) return false;
  const url = new URL(endpoint);
  if (url.protocol !== "https:") return false;
  if (url.username || url.password) return false;
  if (url.port && url.port !== "443") return false;
  return pushHost.test(url.hostname);
}

const timeZoneName = /^[A-Za-z0-9_+\-/]{1,64}$/;
const keyMaterial = /^[A-Za-z0-9_\-+/=]{8,256}$/;

export type PushSubscriptionInput = {
  endpoint: string;
  p256dh: string;
  auth: string;
  timeZone: string;
};

export function parsePushSubscription(
  value: unknown,
): PushSubscriptionInput | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const keys =
    record.keys && typeof record.keys === "object"
      ? (record.keys as Record<string, unknown>)
      : record;
  const endpoint = record.endpoint;
  const p256dh = keys.p256dh;
  const auth = keys.auth;
  const timeZone =
    typeof record.timeZone === "string" && record.timeZone
      ? record.timeZone
      : "UTC";

  if (typeof endpoint !== "string" || !isSafePushEndpoint(endpoint)) return null;
  if (typeof p256dh !== "string" || !keyMaterial.test(p256dh)) return null;
  if (typeof auth !== "string" || !keyMaterial.test(auth)) return null;
  if (!timeZoneName.test(timeZone)) return null;

  return { endpoint, p256dh, auth, timeZone };
}

export function parsePushEndpoint(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const endpoint = (value as Record<string, unknown>).endpoint;
  return typeof endpoint === "string" && isSafePushEndpoint(endpoint)
    ? endpoint
    : null;
}
