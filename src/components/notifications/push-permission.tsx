"use client";

import { useEffect, useState } from "react";
import {
  pushSupported,
  registerKitchenWorker,
  urlBase64ToUint8Array,
} from "@/lib/notifications/browser";

const button =
  "flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl border-[3px] border-border bg-[#ffcc73] px-3 font-mono text-lg font-bold shadow-[0_3px_0_var(--border)] focus-visible:outline-3 focus-visible:outline-offset-4 enabled:active:translate-y-[3px] enabled:active:shadow-none disabled:cursor-default disabled:opacity-60";

type Status = "loading" | "unsupported" | "unconfigured" | "prompt" | "on" | "denied" | "working";

async function reminderKey() {
  const response = await fetch("/api/push/status");
  if (!response.ok) throw new Error("reminder_status_failed");
  const status = await response.json();
  return status.configured && typeof status.publicKey === "string" ? status.publicKey : null;
}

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
      try {
        const key = await reminderKey();
        if (cancelled) return;
        if (!key) {
          setStatus("unconfigured");
          return;
        }
        if (Notification.permission !== "granted") {
          setStatus(Notification.permission === "denied" ? "denied" : "prompt");
          return;
        }
        const registration = await registerKitchenWorker();
        const subscription = await registration?.pushManager.getSubscription();
        if (!cancelled) setStatus(subscription ? "on" : "prompt");
      } catch {
        if (!cancelled) {
          setMessage("Couldn’t check your pantry reminders. Try again.");
          setStatus("prompt");
        }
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
      const key = await reminderKey();
      if (!key) {
        setStatus("unconfigured");
        return;
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "prompt");
        return;
      }

      const registration = await registerKitchenWorker();
      if (!registration) throw new Error("worker_unavailable");
      const current = await registration.pushManager.getSubscription();
      const subscription = current ?? await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key),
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
        if (!current) await subscription.unsubscribe();
        setMessage("Couldn’t save pantry reminders. Try again.");
        return;
      }
      setStatus("on");
    } catch {
      setStatus("prompt");
      setMessage("Couldn’t turn on pantry reminders. Try again.");
    }
  }

  async function disable() {
    setStatus("working");
    setMessage("");
    try {
      const registration = await navigator.serviceWorker?.ready;
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        const response = await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        if (!response.ok) throw new Error("reminder_remove_failed");
        await subscription.unsubscribe();
      }
      setStatus("prompt");
    } catch {
      setStatus("on");
      setMessage("Couldn’t turn off pantry reminders. Try again.");
    }
  }

  if (status === "loading") return <p role="status">Checking reminders…</p>;
  if (status === "unsupported") return <p>This browser doesn’t support pantry reminders.</p>;
  if (status === "unconfigured") return <p>Pantry reminders are unavailable right now.</p>;

  return (
    <div className="grid gap-2">
      {status === "on" ? (
        <button type="button" className={`${button} bg-[#9be4be]`} onClick={disable}>
          Turn off pantry reminders
        </button>
      ) : status === "denied" ? (
        <p className="text-center font-semibold">Allow notifications in your browser settings to turn on reminders.</p>
      ) : (
        <button
          type="button"
          className={button}
          disabled={status === "working"}
          onClick={enable}
        >
          {status === "working" ? "Saving…" : "Turn on pantry reminders"}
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
