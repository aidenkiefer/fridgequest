"use client";

import { useState } from "react";
import { tagCookAlong } from "@/app/cooking/actions";
import type { CookAlongFriend } from "@/lib/cooking/cook-along";
import { button, pixel } from "./styles";

export function CookAlongPicker({
  mealId,
  friends,
  taggedIds,
}: {
  mealId: string;
  friends: CookAlongFriend[];
  taggedIds: string[];
}) {
  const [tagged, setTagged] = useState(() => new Set(taggedIds));
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!friends.length) return null;

  async function tag(friendId: string) {
    if (tagged.has(friendId) || busyId) return;
    setBusyId(friendId);
    setError(null);
    try {
      await tagCookAlong({ mealId, friendId });
      setTagged((current) => new Set(current).add(friendId));
    } catch {
      setError("Couldn’t tag that cook. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="grid gap-2">
      <h2 className={`${pixel.className} text-2xl`}>Cook-along</h2>
      <p className="text-sm">Tagging shares this meal and its photo with that cook, even before posting.</p>
      <ul className="grid gap-2">
        {friends.map((friend) => {
          const isTagged = tagged.has(friend.id);
          return (
            <li key={friend.id}>
              <button
                type="button"
                className={`${button} w-full ${isTagged ? "bg-[#9be4be]" : "bg-card"}`}
                disabled={isTagged || busyId !== null}
                aria-pressed={isTagged}
                onClick={() => tag(friend.id)}
              >
                {busyId === friend.id
                  ? "Saving…"
                  : isTagged
                    ? `${friend.name} tagged`
                    : friend.name}
              </button>
            </li>
          );
        })}
      </ul>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
