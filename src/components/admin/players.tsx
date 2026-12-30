"use client";

import { useRef, useState } from "react";
import { adjustCrumbs } from "@/app/admin/actions";
import { CrumbsIcon } from "@/components/art/crumbs-icon";
import { button, card } from "@/components/friends/styles";
import type { Player } from "@/lib/admin/admin";
import { AdminDialog, day, field, notice } from "./parts";

function CrumbForm({ player, onDone }: { player: Player; onDone: (message: string) => void }) {
  const request = useRef<{ change: number; id: string } | null>(null);
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const crumbs = Number(amount);
  const ready = Number.isInteger(crumbs) && crumbs > 0 && crumbs <= 100_000;

  async function change(by: number) {
    if (!ready || saving) return;
    if (request.current?.change !== by) request.current = { change: by, id: crypto.randomUUID() };
    setSaving(true);
    setError("");
    let problem: string | null;
    try {
      problem = (await adjustCrumbs(player.id, by, request.current.id)).error;
    } catch {
      problem = "Couldn’t confirm the change. Try it again to check. It won’t count twice.";
    }
    setSaving(false);
    if (problem) return setError(problem);
    request.current = null;
    onDone(`${by > 0 ? "Added" : "Removed"} ${crumbs} Crumbs ${by > 0 ? "to" : "from"} ${player.name}’s balance.`);
  }

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        change(crumbs);
      }}
    >
      <p className="flex items-center gap-2 text-lg font-bold"><CrumbsIcon /> {player.crumbs} Crumbs now</p>
      <label className="grid gap-1 font-bold">
        Amount
        <input className={field} type="number" inputMode="numeric" min={1} max={100000} step={1} required value={amount}
          disabled={saving} onChange={(event) => setAmount(event.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <button type="submit" className={`${button} bg-[#9be4be]`} disabled={!ready || saving}>Add</button>
        <button type="button" className={`${button} bg-[#ffd3dc]`} disabled={!ready || saving || crumbs > player.crumbs} onClick={() => change(-crumbs)}>
          Remove
        </button>
      </div>
      <p>{ready ? `Adding makes ${player.crumbs + crumbs}. ${crumbs > player.crumbs ? "They don’t have that many to remove." : `Removing leaves ${player.crumbs - crumbs}.`}` : "The change shows in their Crumb activity."}</p>
      <p role="alert" className="font-semibold empty:sr-only">{error}</p>
    </form>
  );
}

export function Players({ players }: { players: readonly Player[] }) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Player | null>(null);
  const [message, setMessage] = useState("");
  const query = search.trim().toLowerCase();
  const shown = players.filter(({ name, email }) => `${name} ${email}`.toLowerCase().includes(query));

  return (
    <section aria-label="Users" className="grid gap-3">
      <label className="grid gap-1 font-bold">
        Find a user
        <input type="search" className={field} placeholder="Name or email" value={search} onChange={(event) => setSearch(event.target.value)} />
      </label>
      <p className="font-semibold text-muted">{shown.length} of {players.length} users</p>
      <p role="status" className={notice}>{message}</p>
      <ul className="grid gap-3">
        {shown.map((player) => (
          <li key={player.id} className={`${card} grid gap-2 p-3 sm:grid-cols-[1fr_auto] sm:items-center`}>
            <div className="min-w-0">
              <h2 className="flex flex-wrap items-center gap-2 text-lg leading-tight font-bold wrap-anywhere">
                {player.name}
                {player.admin && <span className="rounded-md border-2 border-border bg-[#d5dcf7] px-1.5 text-sm">Admin</span>}
              </h2>
              <p className="wrap-anywhere">{player.email}</p>
              <p className="text-sm text-muted">Joined {day(player.joinedAt)}. Last signed in {day(player.signedInAt)}.</p>
            </div>
            <button type="button" aria-haspopup="dialog" aria-label={`Change Crumbs for ${player.name}, ${player.crumbs} now`}
              className={`${button} gap-2 bg-[#ffd476]`} onClick={() => setEditing(player)}>
              {player.crumbs} <CrumbsIcon />
            </button>
          </li>
        ))}
      </ul>
      {editing && (
        <AdminDialog title={editing.name} onClose={() => setEditing(null)}>
          <CrumbForm
            player={editing}
            onDone={(text) => {
              setEditing(null);
              setMessage(text);
            }}
          />
        </AdminDialog>
      )}
    </section>
  );
}
