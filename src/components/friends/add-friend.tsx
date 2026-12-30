"use client";

import Link from "next/link";
import { useActionState, useEffect, useState, type ReactNode } from "react";
import { loadFriendInvitation, requestFriend } from "@/app/friends/actions";
import { KitchenDialog, quietAction } from "@/components/kitchen-dialog";
import { FriendCode } from "./friend-code";
import { button } from "./styles";

export function AddFriend({
  returnTo,
  primary = false,
  buttonText = "Add a friend",
  buttonClass = primary ? `${button} bg-[#9be4be]` : quietAction,
}: {
  returnTo: string;
  primary?: boolean;
  buttonText?: ReactNode;
  buttonClass?: string;
}) {
  return (
    <KitchenDialog title="Add a friend" buttonText={buttonText} buttonClass={buttonClass}>
      <Invitation returnTo={returnTo} />
    </KitchenDialog>
  );
}

function Invitation({ returnTo }: { returnTo: string }) {
  const [invitation, setInvitation] = useState<Awaited<ReturnType<typeof loadFriendInvitation>>>();
  const [feedback, submit, pending] = useActionState(requestFriend, null);

  useEffect(() => {
    let active = true;
    loadFriendInvitation().then(
      (result) => { if (active) setInvitation(result); },
      () => { if (active) setInvitation({ status: "unavailable" }); },
    );
    return () => { active = false; };
  }, []);

  if (!invitation) return <p role="status">Opening friend tools…</p>;
  if (invitation.status === "signed-out") {
    return <Link className={quietAction} href={`/login?next=${encodeURIComponent(returnTo)}`}>Sign in to add a friend</Link>;
  }
  if (invitation.status === "unavailable") return <p role="alert">Friend codes are unavailable. Reopen this panel to try again.</p>;

  return (
    <>
      <form action={submit} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <label className="grid min-w-0 gap-1 font-semibold">
          Enter a friend code
          <input name="code" autoComplete="off" spellCheck={false} maxLength={12} required
            className="min-h-12 min-w-0 rounded-xl border-2 border-border bg-background px-3 uppercase tracking-widest" />
        </label>
        <button type="submit" className={`${button} self-end bg-[#9be4be]`} disabled={pending}>
          {pending ? "Sending…" : "Send request"}
        </button>
        {feedback?.error && <p role="alert" className="sm:col-span-2">{feedback.error}</p>}
        {feedback?.message && <p role="status" className="sm:col-span-2">{feedback.message}</p>}
      </form>
      <FriendCode code={invitation.code} />
    </>
  );
}
