"use client";

import { useEffect } from "react";

const moves = new Set(["Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

/**
 * Marks the page while someone taps or clicks, so globals.css can hide focus rings.
 * Browsers still draw them after a tap when a dialog moves focus. Moving by keyboard brings them back.
 */
export function PointerFocus() {
  useEffect(() => {
    const root = document.documentElement;
    const tapped = () => root.setAttribute("data-pointer", "");
    const typed = (event: KeyboardEvent) => {
      if (moves.has(event.key)) root.removeAttribute("data-pointer");
    };
    addEventListener("pointerdown", tapped, true);
    addEventListener("keydown", typed, true);
    return () => {
      removeEventListener("pointerdown", tapped, true);
      removeEventListener("keydown", typed, true);
    };
  }, []);

  return null;
}
