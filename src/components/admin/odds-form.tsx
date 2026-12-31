"use client";

import { useState, useTransition } from "react";
import { deleteOdds, saveOdds } from "@/app/admin/actions";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { button } from "@/components/friends/styles";
import { quietAction } from "@/components/kitchen-dialog";
import { odds } from "@/lib/admin/admin";
import { averagePrize, oddsTotal, perThousand, type OddsSpread, type OddsTemplate } from "@/lib/admin/odds";
import { rarities, type Rarity } from "@/lib/quests/loot-box";
import { AdminDialog, RarityTag, field } from "./parts";

/** Makes or changes an odds template: which rarities a box can hold, and how likely each is. */
export function OddsForm({ template, isNew, prices, boxNames, onClose, onDone }: {
  template: OddsTemplate;
  isNew: boolean;
  prices: OddsSpread;
  /** The boxes that use it now. */
  boxNames: readonly string[];
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [name, setName] = useState(template.name);
  const [included, setIncluded] = useState<Rarity[]>(rarities.filter((rarity) => template.spread[rarity]));
  const [percents, setPercents] = useState(
    () => Object.fromEntries(rarities.map((rarity) => [rarity, template.spread[rarity] ? String(template.spread[rarity] / 10) : ""])) as Record<Rarity, string>,
  );
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();

  const share = (rarity: Rarity) => (included.includes(rarity) ? perThousand(percents[rarity]) ?? 0 : 0);
  const spread: OddsSpread = { common: share("common"), uncommon: share("uncommon"), rare: share("rare"), legendary: share("legendary") };
  const total = oddsTotal(spread);
  const off = 1000 - total;

  function run(action: () => Promise<{ error: string | null }>, done: string) {
    setError("");
    startSaving(async () => {
      try {
        const result = await action();
        if (result.error) setError(result.error);
        else onDone(done);
      } catch {
        setError("Couldn’t reach the kitchen. Try again.");
      }
    });
  }

  function save() {
    const unclear = included.find((rarity) => !perThousand(percents[rarity]));
    if (unclear) return setError(`Give ${unclear} a chance from 0.1% to 100%, with one decimal at most, or untick it.`);
    if (off) return setError("The chances must add up to 100%.");
    run(() => saveOdds({ id: template.id, name, spread }), isNew ? `“${name.trim()}” is ready to use on a box.` : `“${name.trim()}” is updated.`);
  }

  return (
    <AdminDialog title={isNew ? "New odds" : "Edit odds"} onClose={onClose}>
      <form
        className="grid gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <label className="grid gap-1 font-bold">
          Name
          <input className={field} maxLength={40} value={name} placeholder="Commons only" onChange={(event) => setName(event.target.value)} />
        </label>
        <fieldset className="grid gap-2">
          <legend className="mb-1 font-bold">Rarities in the box</legend>
          {rarities.map((rarity) => {
            const on = included.includes(rarity);
            return (
              <div key={rarity} className="grid min-h-12 grid-cols-[1fr_8rem] items-center gap-3">
                <label className="flex min-h-11 cursor-pointer items-center gap-3">
                  <input type="checkbox" className="size-5" checked={on}
                    onChange={() => setIncluded(on ? included.filter((one) => one !== rarity) : [...included, rarity])} />
                  <RarityTag rarity={rarity} />
                </label>
                {on && (
                  <span className="flex items-center gap-2 font-bold">
                    <input className={field} inputMode="decimal" aria-label={`Chance of ${rarity}, percent`} value={percents[rarity]}
                      onChange={(event) => setPercents({ ...percents, [rarity]: event.target.value })} />
                    %
                  </span>
                )}
              </div>
            );
          })}
        </fieldset>
        <div className={`rounded-lg px-3 py-2 font-semibold ${off ? "bg-[#ffd3dc]" : "bg-[#e6f6dd]"}`}>
          {off ? `Total ${odds(total)}. ${off > 0 ? `Add ${odds(off)}.` : `Take away ${odds(-off)}.`}` : (
            <span className="flex flex-wrap items-center gap-1">Total 100%. The average prize is worth {averagePrize(spread, prices)} <CrumbsIcon /></span>
          )}
        </div>
        {boxNames.length > 0 && (
          <p>
            {boxNames.length === 1 ? boxNames[0] : `${boxNames.length} boxes (${boxNames.join(", ")})`} will change as soon as you save. Boxes
            already in a player’s inventory keep their odds.
          </p>
        )}
        <button type="submit" className={`${button} bg-[#9be4be]`} disabled={saving}>{saving ? "Saving…" : "Save odds"}</button>
        {!isNew && !boxNames.length && (
          <button type="button" className={`${quietAction} underline`} disabled={saving}
            onClick={() => run(() => deleteOdds(template.id), `“${template.name}” is deleted.`)}>
            Delete these odds
          </button>
        )}
        <p role="alert" className="font-semibold empty:sr-only">{error}</p>
      </form>
    </AdminDialog>
  );
}
