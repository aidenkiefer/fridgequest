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
  from = "bottom",
  footer,
  children,
}: {
  title: string;
  buttonText: ReactNode;
  buttonLabel?: string;
  buttonClass?: string;
  /** "top" drops a half-screen drawer from the top edge. "bottom" is a sheet on phones. */
  from?: "top" | "bottom";
  /** Stays in view under a scrolling "top" drawer. */
  footer?: ReactNode;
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
        className={`fixed w-full overscroll-contain border-[3px] border-border bg-card p-0 text-foreground backdrop:bg-[#332036]/50 ${
          from === "top"
            ? "kitchen-drawer inset-x-0 top-0 bottom-auto m-0 mx-auto h-[max(50dvh,22rem)] max-h-dvh max-w-3xl flex-col overflow-hidden rounded-b-2xl border-t-0 open:flex sm:h-auto sm:max-h-[70dvh]"
            : "inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] max-w-none overflow-auto rounded-t-2xl sm:inset-0 sm:m-auto sm:max-w-xl sm:rounded-2xl"
        }`}
        onClick={(event) => {
          // A drawer leaves half the page in view, so tapping that half puts it away.
          if (from === "top" && event.target === event.currentTarget) dialog.current?.close();
        }}
        onClose={() => {
          setOpened(false);
          trigger.current?.focus();
        }}
      >
        <header className={`sticky top-0 z-10 flex items-center justify-between gap-3 border-b-2 border-border/20 bg-card px-4 sm:px-6 ${from === "top" ? "pt-[max(0.25rem,env(safe-area-inset-top))] pb-1" : "py-2"}`}>
          <h2 id={titleId} className="min-w-0 wrap-anywhere font-[family-name:var(--font-display)] text-3xl">{title}</h2>
          <button type="button" className={quietAction} onClick={() => dialog.current?.close()}>
            Close
          </button>
        </header>
        {opened && (
          <div className={`grid gap-4 px-4 pt-4 sm:px-6 ${from === "top" ? "min-h-0 flex-1 content-start overflow-y-auto overscroll-contain pb-4" : "pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-6"}`}>
            {children}
          </div>
        )}
        {opened && footer && (
          <footer className="flex items-center justify-between gap-3 border-t-2 border-border/20 px-4 py-2 sm:px-6">
            {footer}
          </footer>
        )}
      </dialog>
    </>
  );
}

export function KitchenOptions({ label, iconOnly = false, children }: {
  label: string;
  iconOnly?: boolean;
  children: ReactNode;
}) {
  return (
    <KitchenDialog title={label} buttonLabel={label}
      buttonClass={iconOnly ? `${quietAction} min-w-11 justify-center` : quietAction}
      buttonText={iconOnly ? <OptionLines /> : <><OptionLines /> <span>Options</span></>}>
      {children}
    </KitchenDialog>
  );
}
