"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export const quietAction =
  "inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg px-2 text-sm font-bold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2";

export function OptionLines() {
  return (
    <span aria-hidden="true" className="grid w-4 shrink-0 gap-[3px]">
      <span className="h-0.5 bg-current" />
      <span className="h-0.5 bg-current" />
      <span className="h-0.5 bg-current" />
    </span>
  );
}

export function KitchenDialog({
  title,
  buttonText,
  buttonLabel,
  buttonClass = quietAction,
  children,
}: {
  title: string;
  buttonText: ReactNode;
  buttonLabel?: string;
  buttonClass?: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    return () => {
      element?.close();
    };
  }, []);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={buttonClass}
        aria-label={buttonLabel}
        aria-haspopup="dialog"
        onClick={() => {
          setOpened(true);
          dialog.current?.showModal();
        }}
      >
        {buttonText}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] w-full max-w-none overscroll-contain overflow-auto rounded-t-2xl border-[3px] border-border bg-card p-0 text-foreground backdrop:bg-[#332036]/50 sm:inset-0 sm:m-auto sm:max-w-xl sm:rounded-2xl"
        onClose={() => {
          setOpened(false);
          trigger.current?.focus();
        }}
      >
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b-2 border-border/20 bg-card px-4 py-2 sm:px-6">
          <h2 id={titleId} className="min-w-0 wrap-anywhere font-[family-name:var(--font-display)] text-3xl">{title}</h2>
          <button type="button" className={quietAction} onClick={() => dialog.current?.close()}>
            Close
          </button>
        </header>
        {opened && (
          <div className="grid gap-4 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
            {children}
          </div>
        )}
      </dialog>
    </>
  );
}

export function KitchenOptions({ label, children }: { label: string; children: ReactNode }) {
  return (
    <KitchenDialog title={label} buttonLabel={label}
      buttonText={<><OptionLines /> <span>Options</span></>}>
      {children}
    </KitchenDialog>
  );
}
