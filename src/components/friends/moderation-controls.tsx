"use client";

import { useActionState } from "react";
import { blockFriendCook, reportFriendContent, unblockFriendCook } from "@/app/friends/moderation-actions";
import { reportReasons, type ModerationFeedback, type ReportKind } from "@/lib/friends/moderation";

const disclosure = "flex min-h-11 cursor-pointer items-center text-sm font-semibold underline underline-offset-4";
const control = "min-h-11 rounded-lg border-2 border-border bg-card px-3 py-1 text-sm font-semibold disabled:opacity-50";
const targetLabels: Record<ReportKind, string> = {
  profile: "profile",
  photo: "meal photo",
  comment: "comment",
};

function Feedback({ result }: { result: ModerationFeedback | null }) {
  if (!result) return null;
  return <p role={result.status === "error" ? "alert" : "status"}>{result.message}</p>;
}

export function ReportControl({ kind, targetId }: { kind: ReportKind; targetId: string }) {
  const [result, submit, pending] = useActionState(
    reportFriendContent.bind(null, kind, targetId),
    null,
  );

  return (
    <details>
      <summary className={disclosure}>Report {targetLabels[kind]}</summary>
      {result?.status === "success" ? (
        <Feedback result={result} />
      ) : (
        <form action={submit} className="grid gap-2 rounded-xl border-2 border-border bg-card p-3 text-sm">
          <p>Report harassment, exposed personal information, spam, or inappropriate content.</p>
          <label className="grid gap-1 font-semibold">
            Why are you reporting?
            <select name="reason" defaultValue="" required className={control}>
              <option value="" disabled>Choose a reason</option>
              {reportReasons.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={pending} className={control}>
            {pending ? "Sending…" : "Send report"}
          </button>
          <Feedback result={result} />
        </form>
      )}
    </details>
  );
}

export function BlockCookControl({ cookId, name }: { cookId: string; name: string }) {
  const [result, submit, pending] = useActionState(blockFriendCook.bind(null, cookId), null);

  return (
    <details>
      <summary className={disclosure}>Block {name}</summary>
      <form action={submit} className="grid gap-2 rounded-xl border-2 border-border bg-card p-3 text-sm">
        <p>Blocking removes your friend connection, pending requests, and cook-along tags with this cook. You can unblock them in Settings under Privacy.</p>
        <button type="submit" disabled={pending} className={control}>
          {pending ? "Blocking…" : "Confirm block"}
        </button>
        <Feedback result={result} />
      </form>
    </details>
  );
}

export function UnblockCookControl({ cookId, name }: { cookId: string; name: string }) {
  const [result, submit, pending] = useActionState(unblockFriendCook.bind(null, cookId), null);

  return (
    <form action={submit} className="grid gap-1">
      <button type="submit" disabled={pending} className={control} aria-label={`Unblock ${name}`}>
        {pending ? "Unblocking…" : "Unblock"}
      </button>
      <Feedback result={result} />
    </form>
  );
}
