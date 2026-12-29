"use client";

import { useEffect, useId, useRef, useState } from "react";
import { NavigationSprite } from "@/components/navigation-sprite";
import { PushPermission } from "@/components/notifications/push-permission";
import { SoundToggle } from "@/components/sound/sound-toggle";
import { createClient } from "@/lib/supabase/client";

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
        <NavigationSprite name="settings" />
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
