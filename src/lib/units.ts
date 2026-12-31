/** Which units amounts are shown and typed in. Saved amounts never change. */
export type UnitSystem = "metric" | "imperial";

const key = "fridgequest.units";
const changed = "fridgequest:units";

export function readUnitSystem(): UnitSystem {
  try {
    return localStorage.getItem(key) === "imperial" ? "imperial" : "metric";
  } catch {
    // Storage can be blocked. Metric is what the pantry saves.
    return "metric";
  }
}

export function writeUnitSystem(system: UnitSystem) {
  try {
    localStorage.setItem(key, system);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(changed));
}

export function watchUnitSystem(refresh: () => void) {
  window.addEventListener(changed, refresh);
  window.addEventListener("storage", refresh);
  return () => {
    window.removeEventListener(changed, refresh);
    window.removeEventListener("storage", refresh);
  };
}
