"use client";

import { useState, useTransition } from "react";
import { saveQuest } from "@/app/admin/actions";
import { PixelImage } from "@/components/art/pixel-image";
import { button } from "@/components/friends/styles";
import { quietAction } from "@/components/kitchen-dialog";
import { QuestReward } from "@/components/quests/quest-reward";
import { cadenceStyle, questDay, shapeIcon } from "@/components/quests/quest-row";
import type { Catalog, Player } from "@/lib/admin/admin";
import { prizePay, questState, weeklyCrumbs, type AdminQuest, type QuestPlan } from "@/lib/admin/quests";
import { allowedCadences, cadences, shapeIds, shapes, type QuestShape } from "@/lib/quests/shapes";
import { AdminDialog, notice } from "./parts";
import { QuestForm } from "./quest-form";

const groupNames = { daily: "Daily", weekly: "Weekly", special: "Special" } as const;

/** Good starting blanks for each shape. */
function newQuest(shape: QuestShape): AdminQuest {
  const first = { minutes: "20", ingredients: "8", flavor: "spicy", ingredient: null, recipe: null };
  const detail = "detail" in shapes[shape] ? first[(shapes[shape] as { detail: keyof typeof first }).detail] : null;
  return {
    id: crypto.randomUUID(),
    shape,
    target: shape === "cook-days" ? 3 : 1,
    detail,
    title: "",
    cadence: allowedCadences(shape)[0],
    prize: { kind: "crumbs", crumbs: 0 },
    everyone: true,
    players: [],
    enabled: true,
    startsOn: null,
    endsOn: null,
    started: 0,
    finished: 0,
  };
}

export function Quests({ plan, catalog, players, today }: {
  plan: QuestPlan;
  catalog: Catalog;
  players: readonly Player[];
  today: string;
}) {
  const [choosing, setChoosing] = useState(false);
  const [editing, setEditing] = useState<AdminQuest | null>(null);
  const [message, setMessage] = useState("");
  const [saving, startSaving] = useTransition();
  const boxName = (id: string) => catalog.boxes.find((box) => box.id === id)?.name ?? "Loot box";

  function turn(quest: AdminQuest, enabled: boolean) {
    setMessage("");
    startSaving(async () => {
      try {
        setMessage((await saveQuest({ ...quest, enabled })).error ?? `“${quest.title}” is ${enabled ? "on" : "off"}.`);
      } catch {
        setMessage("Couldn’t reach the kitchen. Try again.");
      }
    });
  }

  function facts(quest: AdminQuest) {
    const state = questState(quest, today);
    return [
      state === "later" ? `Starts ${questDay(quest.startsOn!)}` : state === "ended" ? `Ended ${questDay(quest.endsOn!)}` : state === "off" ? "Off" : null,
      quest.everyone ? "Everyone" : quest.players.length === 1 ? "1 player" : `${quest.players.length} players`,
      state !== "ended" && quest.endsOn ? `Ends ${questDay(quest.endsOn)}` : null,
      quest.started
        ? `Started by ${quest.started === 1 ? "1 player" : `${quest.started} players`}, ${!quest.finished ? "not finished yet" : quest.finished === 1 ? "finished once" : `finished ${quest.finished} times`}`
        : "Not started yet",
    ].filter(Boolean).join(" · ");
  }

  return (
    <section aria-label="Quests" className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-md">
          Live quests for everyone pay up to <strong>{weeklyCrumbs(plan.quests, today)} Crumbs a week</strong>, plus any specials. A regular
          week earns about 161 in all, and a loot box costs 100.
        </p>
        <button type="button" aria-haspopup="dialog" className={`${button} bg-[#9be4be]`} onClick={() => setChoosing(true)}>New quest</button>
      </div>
      <p role="status" className={notice}>{message}</p>
      {cadences.map((cadence) => {
        const group = plan.quests.filter((quest) => quest.cadence === cadence);
        return (
          <section key={cadence} aria-label={groupNames[cadence]} className="kitchen-card">
            <h2 className={`border-b-[3px] border-border px-3 py-1 font-[family-name:var(--font-display)] text-2xl leading-none ${cadenceStyle[cadence].tone}`}>
              {groupNames[cadence]}
            </h2>
            {!group.length && <p className="p-3">No {groupNames[cadence].toLowerCase()} quests yet.</p>}
            <ul className="divide-y-2 divide-border/15">
              {group.map((quest) => (
                <li key={quest.id} className="grid grid-cols-[2rem_1fr] gap-x-3 p-3">
                  <PixelImage src={shapeIcon(quest.shape)} width={32} className={quest.enabled ? "" : "opacity-50"} />
                  <div className="grid min-w-0 gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="min-w-0 text-lg leading-tight font-bold wrap-anywhere">{quest.title}</h3>
                      <QuestReward pay={prizePay(quest.prize, boxName)} />
                    </div>
                    <p className="text-sm font-semibold text-muted">{facts(quest)}</p>
                    <div className="flex gap-2">
                      <button type="button" aria-haspopup="dialog" aria-label={`Edit ${quest.title}`} className={`${quietAction} underline`} disabled={saving} onClick={() => setEditing(quest)}>
                        Edit
                      </button>
                      <button type="button" aria-label={`Turn ${quest.enabled ? "off" : "on"} ${quest.title}`} className={`${quietAction} underline`} disabled={saving}
                        onClick={() => turn(quest, !quest.enabled)}>
                        Turn {quest.enabled ? "off" : "on"}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {choosing && (
        <AdminDialog title="Choose a goal" onClose={() => setChoosing(false)}>
          <ul className="grid gap-2 sm:grid-cols-2">
            {shapeIds.map((shape) => (
              <li key={shape}>
                <button type="button" className="flex h-full min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl border-2 border-border bg-background p-3 text-left font-bold hover:bg-[#fff0bd]"
                  onClick={() => {
                    setChoosing(false);
                    setEditing(newQuest(shape));
                  }}>
                  <PixelImage src={shapeIcon(shape)} width={32} />
                  {shapes[shape].blank}
                </button>
              </li>
            ))}
          </ul>
        </AdminDialog>
      )}
      {editing && (
        <QuestForm key={editing.id} quest={editing} isNew={!plan.quests.some(({ id }) => id === editing.id)} plan={plan} catalog={catalog}
          players={players} boxName={boxName} onClose={() => setEditing(null)}
          onDone={(text) => {
            setEditing(null);
            setMessage(text);
          }} />
      )}
    </section>
  );
}
