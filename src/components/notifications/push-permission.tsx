"use client";

import { useEffect, useState } from "react";
import {
  pushSupported,
  registerKitchenWorker,
  urlBase64ToUint8Array,
} from "@/lib/notifications/browser";

const button =
  "flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl border-[3px] border-border bg-[#ffcc73] px-3 font-mono text-lg font-bold shadow-[0_3px_0_var(--border)] focus-visible:outline-3 focus-visible:outline-offset-4 enabled:active:translate-y-[3px] enabled:active:shadow-none disabled:cursor-default disabled:opacity-60";

type Status = "loading" | "unsupported" | "prompt" | "on" | "denied" | "working";

export function PushPermission() {
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function read() {
      if (!pushSupported()) {
        if (!cancelled) setStatus("unsupported");
        return;
      }
      if (Notification.permission === "denied") {
        if (!cancelled) setStatus("denied");
        return;
      }
      try {
        const registration = await registerKitchenWorker();
        if (cancelled) return;
        if (Notification.permission !== "granted") {
          setStatus("prompt");
          return;
        }

        const vapid = await fetch("/api/push/status").then((response) =>
          response.json(),
        );
        if (!vapid?.configured) {
          setStatus("on");
          return;
        }

        const subscription = await registration?.pushManager.getSubscription();
        setStatus(subscription ? "on" : "prompt");
      } catch {
        if (!cancelled) setStatus("prompt");
      }
    }

    read();
    return () => {
      cancelled = true;
    };
  }, []);

  async function enable() {
    setStatus("working");
    setMessage("");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "prompt");
        return;
      }

      const registration = await registerKitchenWorker();
      if (!registration) {
        setStatus("on");
        return;
      }

      const vapid = await fetch("/api/push/status").then((response) =>
        response.json(),
      );
      if (!vapid?.configured || typeof vapid.publicKey !== "string") {
        setStatus("on");
        setMessage("Timer alerts are on.");
        return;
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapid.publicKey),
      });
      const saved = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...subscription.toJSON(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      });
      if (!saved.ok) {
        setStatus("prompt");
        setMessage("Couldn’t save kitchen alerts. Try again.");
        return;
      }
      setStatus("on");
    } catch {
      setStatus("prompt");
      setMessage("Couldn’t turn on kitchen alerts. Try again.");
    }
  }

  async function disable() {
    setStatus("working");
    setMessage("");
    try {
      const registration = await navigator.serviceWorker?.ready;
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        await subscription.unsubscribe();
      }
      setStatus("prompt");
    } catch {
      setStatus("on");
      setMessage("Couldn’t turn off kitchen alerts. Try again.");
    }
  }

  if (status === "loading" || status === "unsupported") return null;

  return (
    <div className="mt-3 grid gap-2">
      {status === "on" ? (
        <button type="button" className={`${button} bg-[#9be4be]`} onClick={disable}>
          Kitchen alerts on
        </button>
      ) : status === "denied" ? (
        <p className="text-center font-semibold">Alerts blocked in this browser</p>
      ) : (
        <button
          type="button"
          className={button}
          disabled={status === "working"}
          onClick={enable}
        >
          {status === "working" ? "Asking…" : "Enable kitchen alerts"}
        </button>
      )}
      {message ? (
        <p role="status" className="text-center text-sm font-semibold">
          {message}
        </p>
      ) : null}
    </div>
  );
}
