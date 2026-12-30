import type { ReactNode } from "react";

export const sectionAction =
  "inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-border bg-card px-3 font-bold hover:bg-[#fff0bd]";

export function SectionTitle({ id, title, action }: { id: string; title: string; action?: ReactNode }) {
  return (
    <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3">
      <h2 id={id} className="font-[family-name:var(--font-display)] text-3xl leading-none">{title}</h2>
      {action}
    </div>
  );
}
