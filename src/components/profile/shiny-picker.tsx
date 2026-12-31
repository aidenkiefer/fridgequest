"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { button } from "@/components/friends/styles";
import { ItemSplash, rarityStyle } from "@/components/shop/item-splash";
import styles from "@/components/shop/loot-box.module.css";
import type { Chef } from "@/lib/profile/chef";
import { cosmetics, type CosmeticId } from "@/lib/quests/catalog";
import { shinies, shiniesOf, type ShinyId } from "@/lib/quests/shinies";
import { MovingChef } from "./moving-chef";

/** Picks the color for three copies of a Legendary. Nothing is used up until the color is confirmed. */
export function ShinyPicker({ id, chef, owned, onPick, onClose }: {
  id: CosmeticId;
  chef: Chef;
  owned: readonly CosmeticId[];
  /** Makes the Shiny. Gives back what went wrong, if anything did. */
  onPick: (id: ShinyId) => Promise<string>;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const choices = shiniesOf(id);
  const [chosen, setChosen] = useState(choices[0]);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const shiny = shinies[chosen];

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);

  async function make() {
    setError("");
    setWorking(true);
    const problem = await onPick(chosen);
    // When it works, this dialog gives way to the new piece.
    if (!problem) return;
    setError(problem);
    setWorking(false);
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="shiny-title"
      className={styles.dialog}
      onCancel={(event) => {
        event.preventDefault();
        if (!working) onClose();
      }}
    >
      <div className={styles.stage}>
        <h2 id="shiny-title" tabIndex={-1} autoFocus className="font-[family-name:var(--font-display)] text-3xl leading-tight outline-none">
          Pick your Shiny
        </h2>
        <div className={styles.scene} style={{ "--glow": "#ff9638" } as CSSProperties}>
          <span className={styles.rays} aria-hidden="true" />
          <div className={`relative ${working ? "motion-safe:animate-pulse" : ""}`}>
            <MovingChef chef={{ ...chef, [shiny.slot]: chosen }} className="h-40 w-auto" />
          </div>
        </div>
        <fieldset disabled={working} className="grid w-full grid-cols-5 gap-1">
          <legend className="sr-only">Shiny colors for {cosmetics[id].name}</legend>
          {choices.map((choice) => (
            <label key={choice} className="relative cursor-pointer">
              <input
                type="radio"
                name="shiny"
                aria-label={shinies[choice].color}
                className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0"
                checked={choice === chosen}
                onChange={() => {
                  setError("");
                  setChosen(choice);
                }}
              />
              {/* The tile keeps its orange frame, so the chosen one gets a second frame around it. */}
              <span className="block rounded-2xl border-[3px] border-transparent p-0.5 peer-checked:border-border peer-checked:bg-[#fff1bf] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-border">
                <span className={`relative block aspect-square overflow-hidden rounded-xl border-[3px] ${rarityStyle.shiny.art}`}>
                  <span className="absolute inset-0 grid place-items-center"><ItemSplash id={choice} /></span>
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        <p role="status" className="min-h-12 font-semibold">
          {error || <><strong className="block">{shiny.name}</strong>{owned.includes(chosen) ? "You already have this one." : `Uses 3 of your ${cosmetics[id].name}.`}</>}
        </p>
        <div className="grid w-full gap-3">
          <button type="button" className={`${button} w-full bg-[#9be4be]`} disabled={working} onClick={make}>
            {working ? "Making it Shiny…" : "Make this one"}
          </button>
          <button type="button" className={`${button} w-full bg-card`} disabled={working} onClick={onClose}>Not now</button>
        </div>
      </div>
    </dialog>
  );
}
