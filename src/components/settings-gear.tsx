"use client";

import { useEffect, useId, useRef, useState } from "react";
import { PushPermission } from "@/components/notifications/push-permission";
import { SoundToggle } from "@/components/sound/sound-toggle";
import { createClient } from "@/lib/supabase/client";

function GearIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="#482835" shapeRendering="crispEdges">
      <path d="M9 1h6v3h2v2h2v2h3v6h-3v2h-2v2h-2v3H9v-3H7v-2H5v-2H2V8h3V6h2V4h2Z" />
      <path fill="#fff8e4" d="M10 4h4v2h2v2h2v2h2v4h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4v-4h2V8h2V6h2Z" />
      <path d="M9 9h6v6H9Z" />
      <path fill="#ffcc73" d="M10 10h4v4h-4Z" />
    </svg>
  );
}

export function SettingsGear() {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    let cancelled = false;
    supabase.auth.getUser().then(({ data }) => {
      if (!cancelled) {
        setSignedIn(Boolean(data.user && !data.user.is_anonymous));
      }
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session?.user && !session.user.is_anonymous));
    });
    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    if (open) {
      if (!modal.open) modal.showModal();
      closeButton.current?.focus();
    } else if (modal.open) {
      modal.close();
    }
  }, [open]);

  if (!signedIn) return null;

  return (
    <>
      <button
        type="button"
        className="kitchen-settings"
        aria-label="Settings"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <GearIcon />
      </button>
      <dialog
        ref={dialog}
        className="kitchen-settings-dialog"
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      >
        <div className="kitchen-settings-panel">
          <h2 id={titleId}>Settings</h2>
          <PushPermission />
          <SoundToggle />
          <button
            ref={closeButton}
            type="button"
            className="kitchen-settings-close"
            onClick={() => setOpen(false)}
          >
            Close
          </button>
        </div>
      </dialog>
    </>
  );
}
