export type VapidConfig = {
  publicKey: string;
  privateKey: string;
  subject: string;
};

function trim(value: string | undefined) {
  const next = value?.trim();
  return next ? next : "";
}

/** Push stays optional: missing keys must not break the rest of the app. */
export function getVapidConfig(): VapidConfig | null {
  const publicKey =
    trim(process.env.VAPID_PUBLIC_KEY) ||
    trim(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY);
  const privateKey = trim(process.env.VAPID_PRIVATE_KEY);
  const subject =
    trim(process.env.VAPID_SUBJECT) || "mailto:noreply@fridgequest.local";

  if (!publicKey || !privateKey) return null;
  if (!subject.startsWith("mailto:") && !subject.startsWith("https://")) {
    return null;
  }

  return { publicKey, privateKey, subject };
}

export function getVapidPublicKey() {
  return getVapidConfig()?.publicKey ?? null;
}

export function isPushConfigured() {
  return getVapidConfig() !== null;
}
