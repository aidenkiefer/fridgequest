"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { readBlockedCooks, readSettingsAccount } from "@/app/settings/actions";
import { unblockFriendCook } from "@/app/friends/moderation-actions";
import { SignOutForm } from "@/app/login/account-form";
import { quietAction } from "@/components/kitchen-dialog";
import { PushPermission } from "@/components/notifications/push-permission";
import { SoundToggle } from "@/components/sound/sound-toggle";
import { UnitsChoice } from "@/components/units/units-choice";
import { cookName } from "@/lib/friends/friends";

const section = "grid gap-2 border-b border-border/20 pb-3 last:border-0";
const heading = "text-lg font-extrabold";

export function SettingsPanel({ rootPage = false }: { rootPage?: boolean }) {
  const Heading = rootPage ? "h2" : "h3";
  const prefix = useId();
  const [account, setAccount] = useState<Awaited<ReturnType<typeof readSettingsAccount>>>();
  const [accountError, setAccountError] = useState(false);
  const [view, setView] = useState<"settings" | "blocked">("settings");
  const privacy = useRef<HTMLButtonElement>(null);
  const blockedHeading = useRef<HTMLHeadingElement>(null);
  const returning = useRef(false);
  const [list, setList] = useState<Awaited<ReturnType<typeof readBlockedCooks>>>();
  const [busy, setBusy] = useState<string>();
  const [feedback, setFeedback] = useState<{ status: "success" | "error"; message: string }>();

  useEffect(() => {
    let active = true;
    readSettingsAccount().then(
      (result) => { if (active) setAccount(result); },
      () => { if (active) setAccountError(true); },
    );
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (view === "blocked") blockedHeading.current?.focus();
    if (view === "settings" && returning.current) {
      returning.current = false;
      privacy.current?.focus();
    }
  }, [view]);

  async function showBlocked() {
    setView("blocked");
    setList(undefined);
    setFeedback(undefined);
    try {
      setList(await readBlockedCooks());
    } catch {
      setList({ error: true, cooks: [] });
    }
  }

  async function unblock(id: string) {
    if (busy) return;
    setBusy(id);
    setFeedback(undefined);
    try {
      const result = await unblockFriendCook(id);
      setFeedback(result);
      if (result.status === "success") {
        setList((previous) => previous && { ...previous, cooks: previous.cooks.filter((cook) => cook.id !== id) });
        blockedHeading.current?.focus();
      }
    } catch {
      setFeedback({ status: "error", message: "Couldn’t unblock that cook. Try again." });
    } finally {
      setBusy(undefined);
    }
  }

  if (view === "blocked") {
    return (
      <section className="grid gap-3" aria-labelledby={prefix + "-blocked"}>
        <button type="button" className={quietAction + " justify-self-start"} onClick={() => {
          returning.current = true;
          setView("settings");
        }}>Back to Settings</button>
        <Heading className={heading} id={prefix + "-blocked"} ref={blockedHeading} tabIndex={-1}>Blocked cooks</Heading>
        {feedback && <p role={feedback.status === "error" ? "alert" : "status"}>{feedback.message}</p>}
        {!list && <p role="status">Loading blocked cooks…</p>}
        {list?.error && <p role="alert">Couldn’t load blocked cooks.</p>}
        {list && !list.error && (list.cooks.length ? (
          <ul className="divide-y divide-border/20">
            {list.cooks.map((cook) => (
              <li key={cook.id} className="flex flex-wrap items-center justify-between gap-2">
                <span>{cookName(cook.display_name)}</span>
                <button type="button" disabled={Boolean(busy)} className={quietAction}
                  aria-label={`Unblock ${cookName(cook.display_name)}`} onClick={() => void unblock(cook.id)}>
                  {busy === cook.id ? "Unblocking…" : "Unblock"}
                </button>
              </li>
            ))}
          </ul>
        ) : <p>No blocked cooks.</p>)}
      </section>
    );
  }

  return (
    <div className="grid gap-3">
      <section className={section}>
        <Heading className={heading}>Sound</Heading>
        <SoundToggle />
      </section>
      <section className={section}>
        <Heading className={heading}>Units</Heading>
        <UnitsChoice />
        <p className="text-sm text-muted">For pantry, recipe and grocery amounts on this device.</p>
      </section>
      {accountError && <p role="alert">Couldn’t load account settings.</p>}
      {account === undefined && !accountError && <p role="status">Loading account settings…</p>}
      {account !== undefined && (
        <>
          <section className={section}>
            <Heading className={heading}>Account</Heading>
            {account ? <><p className="wrap-anywhere">{account.email}</p><SignOutForm /></>
              : <Link href="/login?next=/settings" className={quietAction}>Sign in or create an account</Link>}
          </section>
          <section className={section}>
            <Heading className={heading}>Pantry reminders</Heading>
            {account ? <PushPermission /> : <Link href="/login?next=/settings" className={quietAction}>Sign in to set up reminders</Link>}
          </section>
          {account && (
            <section className={section}>
              <Heading className={heading}>Privacy</Heading>
              <button ref={privacy} type="button" className={quietAction + " justify-self-start"} onClick={() => void showBlocked()}>
                Manage blocked cooks
              </button>
            </section>
          )}
        </>
      )}
      <Link href="/help" className={quietAction + " justify-self-start"}>Help and beta feedback</Link>
    </div>
  );
}
