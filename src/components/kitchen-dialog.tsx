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

/** The bottom sheet on phones, a centered card on wider screens. Holds one NotepadPage. */
export const notepad =
  "fixed inset-x-0 top-auto bottom-0 m-0 max-h-[92dvh] w-full max-w-none flex-col overflow-hidden bg-transparent p-0 pt-[10px] text-foreground open:flex backdrop:bg-[#332036]/50 sm:inset-0 sm:m-auto sm:max-w-xl";

/** A page bound along its top edge. It scrolls under the spiral. */
export function NotepadPage({ children }: { children: ReactNode }) {
  return (
    <>
      <div aria-hidden="true" className="notepad-binding" />
      <div className="min-h-0 overflow-auto overscroll-contain rounded-t-2xl border-[3px] border-border bg-card sm:rounded-2xl">
        {children}
      </div>
    </>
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
  /** "top" drops a half-screen drawer from the top edge. "bottom" is a notepad that sits at the bottom of phones. */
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

  const content = (
    <>
      <header className={`sticky top-0 z-10 flex items-center justify-between gap-3 border-b-2 border-border/20 bg-card px-4 sm:px-6 ${from === "top" ? "pt-[max(0.25rem,env(safe-area-inset-top))] pb-1" : "pt-4 pb-1"}`}>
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
    </>
  );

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
        className={
          from === "top"
            ? "kitchen-drawer fixed inset-x-0 top-0 bottom-auto m-0 mx-auto h-[max(50dvh,22rem)] max-h-dvh w-full max-w-3xl flex-col overflow-hidden overscroll-contain rounded-b-2xl border-[3px] border-t-0 border-border bg-card p-0 text-foreground backdrop:bg-[#332036]/50 open:flex sm:h-auto sm:max-h-[70dvh]"
            : notepad
        }
        onClick={(event) => {
          // A drawer leaves half the page in view, so tapping that half puts it away.
          if (from === "top" && event.target === event.currentTarget) dialog.current?.close();
        }}
        onClose={() => {
          setOpened(false);
          trigger.current?.focus();
        }}
      >
        {from === "top" ? content : <NotepadPage>{content}</NotepadPage>}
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
