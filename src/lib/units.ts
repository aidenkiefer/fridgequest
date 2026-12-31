/** Which units amounts are shown and typed in. Saved amounts never change. */
export type UnitSystem = "metric" | "imperial";

export const defaultUnitSystem: UnitSystem = "imperial";

const key = "fridgequest.units";
const changed = "fridgequest:units";

export function readUnitSystem(): UnitSystem {
  try {
    return localStorage.getItem(key) === "metric" ? "metric" : defaultUnitSystem;
  } catch {
    // Storage can be blocked.
    return defaultUnitSystem;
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
