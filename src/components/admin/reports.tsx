"use client";

import { useRef, useState, useTransition } from "react";
import { reviewReport } from "@/app/admin/actions";
import { button, card } from "@/components/friends/styles";
import type { Report } from "@/lib/admin/admin";
import { reportReasons } from "@/lib/friends/moderation";
import { day, notice } from "./parts";

const kinds = { profile: "Profile", photo: "Meal photo", comment: "Comment" } as const;

export function Reports({ reports }: { reports: readonly (Report & { photo: string | null })[] }) {
  const status = useRef<HTMLParagraphElement>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function review(report: Report) {
    setBusy(report.id);
    startTransition(async () => {
      try {
        setMessage((await reviewReport(report.id)).error ?? `Marked the report about ${report.reported} as reviewed.`);
      } catch {
        setMessage("Couldn’t reach the kitchen. Try again.");
      }
      setBusy(null);
      // The report's card is gone, so its button can't keep the focus.
      status.current?.focus();
    });
  }

  return (
    <section aria-label="Reports" className="grid gap-3">
      <p ref={status} role="status" tabIndex={-1} className={`${notice} outline-none`}>{message}</p>
      {!reports.length && <p className={`${card} p-4`}>No reports to review.</p>}
      <ul className="grid gap-3">
        {reports.map((report) => (
          <li key={report.id} className={`${card} grid gap-2 p-4`}>
            <h2 className="text-lg font-bold">
              {kinds[report.kind]}: {reportReasons.find(({ value }) => value === report.reason)?.label ?? report.reason}
            </h2>
            <p className="wrap-anywhere">
              About <strong>{report.reported}</strong>{report.reportedEmail && ` (${report.reportedEmail})`}. Reported by {report.reporter} on {day(report.createdAt)}.
            </p>
            {report.text === null
              ? <p className="font-semibold">This has been deleted since.</p>
              : <blockquote className="rounded-lg border-2 border-border/20 bg-background px-3 py-2 wrap-anywhere">{report.text}</blockquote>}
            {report.photo && (
              // Signed storage links are short-lived, so the image optimizer can't cache them.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={report.photo} alt={`Reported photo: ${report.text ?? "meal"}`} className="max-h-96 w-full rounded-xl border-2 border-border object-contain" />
            )}
            {report.photoPath && !report.photo && <p className="font-semibold">The photo couldn’t be loaded. Refresh to try again.</p>}
            <button type="button" className={`${button} bg-[#9be4be]`} disabled={pending} onClick={() => review(report)}>
              {busy === report.id ? "Saving…" : "Mark reviewed"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
