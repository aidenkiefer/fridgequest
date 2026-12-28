"use client";

export function pushSupported() {
  return (
    typeof window !== "undefined" &&
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window
  );
}

export function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; ++i) output[i] = raw.charCodeAt(i);
  return output;
}

export async function registerKitchenWorker() {
  if (!("serviceWorker" in navigator)) return null;
  return navigator.serviceWorker.register("/sw.js", {
    scope: "/",
    updateViaCache: "none",
  });
}

export async function showKitchenNotification(payload: {
  title: string;
  body: string;
  url: string;
  tag?: string;
}) {
  if (!("Notification" in window) || Notification.permission !== "granted") {
    return false;
  }

  try {
    const registration = await navigator.serviceWorker?.ready;
    if (registration) {
      await registration.showNotification(payload.title, {
        body: payload.body,
        icon: "/favicon.ico",
        tag: payload.tag,
        data: { url: payload.url },
      });
      return true;
    }
  } catch {
    // Fall through to the page Notification constructor.
  }

  new Notification(payload.title, { body: payload.body, tag: payload.tag });
  return true;
}
