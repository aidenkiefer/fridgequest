"use client";

import { useState, useTransition, type ReactNode } from "react";
import { deleteQuest, saveQuest } from "@/app/admin/actions";
import { button } from "@/components/friends/styles";
import { quietAction } from "@/components/kitchen-dialog";
import { QuestRow, cadenceStyle } from "@/components/quests/quest-row";
import type { Catalog, Player } from "@/lib/admin/admin";
import { prizePay, rateGoal, type AdminQuest, type QuestPlan, type QuestPrize } from "@/lib/admin/quests";
import { allowedCadences, difficulty, questShape, questTitle, type QuestCadence } from "@/lib/quests/shapes";
import { flavorKeys, flavorLabel } from "@/lib/tags/types";
import { AdminDialog, field } from "./parts";
import { PieceGrid } from "./piece-grid";

const cadenceNames: Record<QuestCadence, string> = { daily: "Daily", weekly: "Weekly", special: "Special (once)" };
const choice = "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-border px-3 font-bold";

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 font-[family-name:var(--font-display)] text-2xl leading-none">{title}</legend>
      {children}
    </fieldset>
  );
}

export function QuestForm({ quest, isNew, plan, catalog, players, boxName, onClose, onDone }: {
  quest: AdminQuest;
  isNew: boolean;
  plan: QuestPlan;
  catalog: Catalog;
  players: readonly Player[];
  boxName: (id: string) => string;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const shape = questShape(quest.shape);
  const nameOf = (detail: string | null) =>
    plan.ingredients.find(({ id }) => id === detail)?.name ?? plan.recipes.find(({ id }) => id === detail)?.title ?? detail ?? "…";
  const standardTitle = (from: Pick<AdminQuest, "shape" | "target" | "detail" | "cadence">) => questTitle(from, nameOf(from.detail));

  const [target, setTarget] = useState(String(quest.target));
  const [detail, setDetail] = useState(quest.detail ?? "");
  const [cadence, setCadence] = useState(quest.cadence);
  /** Null follows the goal, for the title and the Crumbs. */
  const [ownTitle, setOwnTitle] = useState(isNew || quest.title === standardTitle(quest) ? null : quest.title);
  const [ownCrumbs, setOwnCrumbs] = useState(isNew || quest.prize.kind !== "crumbs" ? null : String(quest.prize.crumbs));
  const [prizeKind, setPrizeKind] = useState<QuestPrize["kind"]>(quest.prize.kind);
  const [piece, setPiece] = useState(quest.prize.kind === "cosmetic" ? quest.prize.id : null);
  const [box, setBox] = useState(quest.prize.kind === "crate" ? quest.prize.id : "");
  const [everyone, setEveryone] = useState(quest.everyone);
  const [chosen, setChosen] = useState(quest.players);
  const [startsOn, setStartsOn] = useState(quest.startsOn ?? "");
  const [endsOn, setEndsOn] = useState(quest.endsOn ?? "");
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();

  const goal = { shape: quest.shape, target: Math.min(50, Math.max(1, Math.trunc(Number(target)) || 1)), detail: detail || null, cadence };
  const { matches, crumbs: suggested } = rateGoal(goal, plan.recipes);
  const title = ownTitle ?? standardTitle(goal);
  const crumbs = ownCrumbs ?? String(suggested);
  const worth = prizeKind === "cosmetic" ? catalog.pieces.find(({ id }) => id === piece)?.price
    : prizeKind === "crate" ? catalog.boxes.find(({ id }) => id === box)?.price : undefined;
  const prize: QuestPrize | null = prizeKind === "crumbs" ? { kind: "crumbs", crumbs: Number(crumbs) || 0 }
    : prizeKind === "cosmetic" ? piece && { kind: "cosmetic", id: piece }
    : prizeKind === "crate" ? (box ? { kind: "crate", id: box } : null)
    : { kind: "background" };

  function save() {
    setError("");
    if (!prize) return setError("Choose a reward.");
    if (!everyone && !chosen.length) return setError("Choose at least one player.");
    startSaving(async () => {
      try {
        const { error } = await saveQuest({ ...quest, ...goal, title, prize, everyone, players: chosen, startsOn: startsOn || null, endsOn: endsOn || null });
        if (error) setError(error);
        else onDone(isNew ? `“${title}” is added.` : `“${title}” is updated.`);
      } catch {
        setError("Couldn’t reach the kitchen. Try again.");
      }
    });
  }

  function remove() {
    startSaving(async () => {
      try {
        const { error } = await deleteQuest(quest.id);
        if (error) setError(error);
        else onDone(`“${quest.title}” is deleted.`);
      } catch {
        setError("Couldn’t reach the kitchen. Try again.");
      }
    });
  }

  return (
    <>
      <AdminDialog title={isNew ? "New quest" : "Edit quest"} onClose={onClose}>
        <form
          className="grid gap-6"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <div role="group" aria-label="Preview" className={`rounded-2xl border-[3px] border-border p-2 ${cadenceStyle[cadence].tone}`}>
            <div className="rounded-xl bg-card">
              <QuestRow progress={0} quest={{ shape: quest.shape, cadence, title, target: goal.target, complete: false, endsOn: endsOn || null,
                pay: prize ? prizePay(prize, boxName) : { kind: "surprise", name: "Choose a reward" } }} />
            </div>
          </div>

          <Part title={shape.blank}>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid content-end gap-1 font-bold">
                How many
                <input className={field} type="number" inputMode="numeric" min={1} max={50} step={1} required value={target} onChange={(event) => setTarget(event.target.value)} />
              </label>
              {(shape.detail === "minutes" || shape.detail === "ingredients") && (
                <label className="grid content-end gap-1 font-bold">
                  {shape.detail === "minutes" ? "Minutes" : "Ingredients"}
                  <input className={field} type="number" inputMode="numeric" min={1} max={shape.detail === "minutes" ? 999 : 99} step={1} required
                    value={detail} onChange={(event) => setDetail(event.target.value)} />
                </label>
              )}
              {shape.detail === "flavor" && (
                <label className="grid content-end gap-1 font-bold">
                  Flavor
                  <select className={field} value={detail} onChange={(event) => setDetail(event.target.value)}>
                    {flavorKeys.map((flavor) => <option key={flavor} value={flavor}>{flavorLabel[flavor]}</option>)}
                  </select>
                </label>
              )}
              {(shape.detail === "ingredient" || shape.detail === "recipe") && (
                <label className="grid min-w-0 content-end gap-1 font-bold">
                  {shape.detail === "ingredient" ? "Ingredient" : "Recipe"}
                  <select className={field} required value={detail} onChange={(event) => setDetail(event.target.value)}>
                    <option value="">Choose one</option>
                    {shape.detail === "ingredient"
                      ? plan.ingredients.map(({ id, name }) => <option key={id} value={id}>{name}</option>)
                      : plan.recipes.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
                  </select>
                </label>
              )}
            </div>
            <p className="text-sm">{shape.counts}</p>
            {matches !== null && goal.detail && shape.detail !== "recipe" && (
              <p className={`rounded-lg px-3 py-2 font-semibold ${matches ? "bg-[#e6f6dd]" : "bg-[#ffd3dc]"}`}>
                {matches ? `${matches} of ${plan.recipes.length} starter recipes count.` : "No starter recipe can finish this."}
              </p>
            )}
          </Part>

          <Part title="How often">
            <div className="flex flex-wrap gap-2">
              {allowedCadences(quest.shape).map((one) => (
                <label key={one} className={`${choice} ${cadenceStyle[one].tone}`}>
                  <input type="radio" name="cadence" checked={cadence === one} onChange={() => setCadence(one)} /> {cadenceNames[one]}
                </label>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid min-w-0 gap-1 font-bold">
                First day
                <input className={field} type="date" value={startsOn} onChange={(event) => setStartsOn(event.target.value)} />
              </label>
              <label className="grid min-w-0 gap-1 font-bold">
                Last day
                <input className={field} type="date" min={startsOn || undefined} value={endsOn} onChange={(event) => setEndsOn(event.target.value)} />
              </label>
            </div>
            <p className="text-sm">Leave the dates empty to start now and keep going. Days follow each player’s own calendar.</p>
          </Part>

          <Part title="Reward">
            <p className={`rounded-lg px-3 py-2 ${cadenceStyle[cadence].tone}`}>
              <strong>{difficulty(suggested)}.</strong> Suggested reward: about {suggested} Crumbs.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid min-w-0 content-end gap-1 font-bold">
                Kind
                <select className={field} value={prizeKind} onChange={(event) => setPrizeKind(event.target.value as QuestPrize["kind"])}>
                  <option value="crumbs">Crumbs</option>
                  <option value="crate">Loot box</option>
                  <option value="cosmetic">Cosmetic</option>
                  <option value="background">Random background</option>
                </select>
              </label>
              {prizeKind === "crumbs" && (
                <label className="grid content-end gap-1 font-bold">
                  Crumbs
                  <input className={field} type="number" inputMode="numeric" min={1} max={1000} step={1} required value={crumbs} onChange={(event) => setOwnCrumbs(event.target.value)} />
                </label>
              )}
              {prizeKind === "crate" && (
                <label className="grid min-w-0 content-end gap-1 font-bold">
                  Loot box
                  <select className={field} required value={box} onChange={(event) => setBox(event.target.value)}>
                    <option value="">Choose one</option>
                    {catalog.boxes.filter((one) => one.ready || one.id === box).map((one) => <option key={one.id} value={one.id}>{one.name}</option>)}
                  </select>
                </label>
              )}
              {prizeKind === "cosmetic" && (
                <button type="button" aria-haspopup="dialog" className={`${button} self-end bg-card`} onClick={() => setPicking(true)}>
                  {piece ? "Change piece" : "Choose a piece"}
                </button>
              )}
            </div>
            {prizeKind === "crumbs" && ownCrumbs !== null && Number(ownCrumbs) !== suggested && (
              <button type="button" className={`${quietAction} justify-self-start underline`} onClick={() => setOwnCrumbs(null)}>Use the suggested {suggested}</button>
            )}
            {worth !== undefined && <p className="font-semibold">Worth {worth} Crumbs{worth > suggested * 2 ? ", so this is a generous reward for the goal" : ""}.</p>}
            {prizeKind === "background" && <p>One they don’t have yet, or a spare once they have them all. Backgrounds only come from quests.</p>}
          </Part>

          <Part title="Who gets it">
            <div className="flex flex-wrap gap-2">
              <label className={choice}><input type="radio" name="audience" checked={everyone} onChange={() => setEveryone(true)} /> Everyone</label>
              <label className={choice}><input type="radio" name="audience" checked={!everyone} onChange={() => setEveryone(false)} /> Chosen players</label>
            </div>
            {!everyone && (
              <ul className="grid max-h-60 gap-1 overflow-auto rounded-xl border-2 border-border p-2">
                {players.map(({ id, name, email }) => (
                  <li key={id}>
                    <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 hover:bg-[#fff0bd]">
                      <input type="checkbox" checked={chosen.includes(id)}
                        onChange={(event) => setChosen(event.target.checked ? [...chosen, id] : chosen.filter((one) => one !== id))} />
                      <span className="min-w-0 wrap-anywhere"><strong>{name}</strong> ({email})</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </Part>

          <Part title="Title">
            <input aria-label="Title" className={field} maxLength={80} required value={title} onChange={(event) => setOwnTitle(event.target.value)} />
            {ownTitle !== null && ownTitle !== standardTitle(goal) && (
              <button type="button" className={`${quietAction} justify-self-start underline`} onClick={() => setOwnTitle(null)}>Use “{standardTitle(goal)}”</button>
            )}
          </Part>

          <div className="grid gap-3">
            {quest.started > 0 && <p>Changes are live right away. Anyone who already finished keeps what they earned.</p>}
            <button type="submit" className={`${button} bg-[#9be4be]`} disabled={saving}>{saving ? "Saving…" : isNew ? "Add quest" : "Save changes"}</button>
            {!isNew && !quest.started && (
              <button type="button" className={`${button} bg-[#ffd3dc]`} disabled={saving} onClick={remove}>Delete quest</button>
            )}
            <p role="alert" className="font-semibold empty:sr-only">{error}</p>
          </div>
        </form>
      </AdminDialog>
      {picking && (
        <AdminDialog title="Choose a piece" onClose={() => setPicking(false)}>
          <PieceGrid pieces={catalog.pieces.filter(({ starter }) => !starter)}
            onPick={(id) => {
              setPiece(id);
              setPicking(false);
            }} />
        </AdminDialog>
      )}
    </>
  );
}
