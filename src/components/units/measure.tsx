"use client";

import { useSyncExternalStore } from "react";
import { formatMeasure, type StoredUnit } from "@/lib/recipes/measures";
import { defaultUnitSystem, readUnitSystem, watchUnitSystem, type UnitSystem } from "@/lib/units";

/** This device's choice. The server doesn't know it, so the first paint uses the default. */
export function useUnitSystem(): UnitSystem {
  return useSyncExternalStore(watchUnitSystem, readUnitSystem, () => defaultUnitSystem);
}

/** A saved amount in the units this device uses. */
export function Measure({ quantity, unit, ingredientId }: {
  quantity: number;
  unit: StoredUnit;
  ingredientId?: string | null;
}) {
  return formatMeasure(quantity, unit, useUnitSystem(), ingredientId);
}
