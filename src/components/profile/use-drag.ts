"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

/** A finger rests this long to pick a piece up. A quicker swipe scrolls the page. */
const holdMs = 180;
const slack = 6;

/**
 * Picks an item up with a mouse, pen or finger and drops it on an element with a
 * `data-drop` value. A plain tap still reaches the item's own click handler.
 */
export function useDrag<Id extends string>(onDrop: (id: Id, target: string) => void) {
  const [dragging, setDragging] = useState<Id | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const ghost = useRef<HTMLDivElement>(null);
  /** The list the items sit in, so it can hold the page still under a lifted piece. */
  const area = useRef<HTMLUListElement>(null);
  const lifted = useRef(false);
  const justDropped = useRef(false);
  const stop = useRef<() => void>(() => {});

  useEffect(() => {
    const list = area.current;
    const hold = (event: TouchEvent) => {
      if (lifted.current && event.cancelable) event.preventDefault();
    };
    list?.addEventListener("touchmove", hold, { passive: false });
    return () => {
      list?.removeEventListener("touchmove", hold);
      stop.current();
    };
  }, []);

  const start = useCallback(
    (event: PointerEvent, id: Id) => {
      justDropped.current = false;
      if (event.button !== 0 || !event.isPrimary) return;
      stop.current();
      const { pointerId, clientX, clientY } = event;
      const mouse = event.pointerType === "mouse";
      let [x, y] = [clientX, clientY];
      const place = () => {
        if (ghost.current) ghost.current.style.translate = `${x}px ${y}px`;
      };
      const target = () => document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-drop]")?.dataset.drop ?? null;
      const lift = () => {
        lifted.current = true;
        setDragging(id);
        requestAnimationFrame(place);
      };
      const timer = mouse ? undefined : setTimeout(lift, holdMs);

      const move = (next: globalThis.PointerEvent) => {
        if (next.pointerId !== pointerId) return;
        [x, y] = [next.clientX, next.clientY];
        if (!lifted.current) {
          if (Math.hypot(x - clientX, y - clientY) < slack) return;
          if (!mouse) return end();
          lift();
        }
        place();
        setOver(target());
      };
      const up = (next: globalThis.PointerEvent) => {
        if (next.pointerId !== pointerId) return;
        const found = lifted.current ? target() : null;
        justDropped.current = lifted.current;
        end();
        if (found !== null) onDrop(id, found);
      };
      const cancel = (next: globalThis.PointerEvent) => {
        if (next.pointerId === pointerId) end();
      };
      const end = () => {
        clearTimeout(timer);
        lifted.current = false;
        setDragging(null);
        setOver(null);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", cancel);
        stop.current = () => {};
      };
      stop.current = end;
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", cancel);
    },
    [onDrop],
  );

  /** Whether the click that follows a pointer release belongs to a drag. */
  const wasDrag = useCallback(() => justDropped.current, []);

  return { start, wasDrag, dragging, over, ghost, area };
}
