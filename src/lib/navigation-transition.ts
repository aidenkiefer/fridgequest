// Whether a popstate should abandon the route transition that is in flight.
export function popStateCancels(
  phase: "idle" | "enter" | "hold" | "exit",
  startKey: string,
  currentKey: string,
) {
  // The new route is already pushed, so anything that moves history now would
  // leave the hold phase waiting for a page that will not arrive.
  if (phase === "hold") return true;
  // Nothing is pushed yet: an unchanged path and query means only the #fragment
  // moved, and the pending navigation should still happen.
  return phase === "enter" && startKey !== currentKey;
}
