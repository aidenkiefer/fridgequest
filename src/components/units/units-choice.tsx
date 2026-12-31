"use client";

import { useId } from "react";
import { writeUnitSystem, type UnitSystem } from "@/lib/units";
import { useUnitSystem } from "./measure";

const choices: readonly { value: UnitSystem; name: string; example: string }[] = [
  { value: "imperial", name: "Imperial", example: "oz, lb, cups" },
  { value: "metric", name: "Metric", example: "g, ml" },
];

export function UnitsChoice() {
  const system = useUnitSystem();
  const name = useId();
  return (
    <fieldset className="grid max-w-sm grid-cols-2 gap-2">
      <legend className="sr-only">Units for amounts</legend>
      {choices.map(({ value, name: label, example }) => (
        <label
          key={value}
          className="relative grid min-h-12 cursor-pointer place-content-center rounded-xl border-[3px] border-border bg-card px-3 py-1 text-center has-checked:bg-mint has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#275e92]"
        >
          <input
            type="radio"
            name={name}
            value={value}
            checked={system === value}
            onChange={() => writeUnitSystem(value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
          <span className="font-extrabold">{label}</span>
          <span className="text-sm">{example}</span>
        </label>
      ))}
    </fieldset>
  );
}
