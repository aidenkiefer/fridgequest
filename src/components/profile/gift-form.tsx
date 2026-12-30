"use client";

import { useId, useRef, useState } from "react";
import { PixelImage } from "@/components/art/pixel-image";
import { button } from "@/components/friends/styles";

export type GiftFriend = { id: string; name: string };

/** Picks a friend and sends one thing. `send` returns an error to show, or null once it is sent. */
export function GiftForm({
  warning,
  friends,
  send,
  onSent,
}: {
  warning?: string;
  friends: readonly GiftFriend[];
  send: (friendId: string) => Promise<string | null>;
  onSent: (friend: GiftFriend) => void;
}) {
  const form = useRef<HTMLFormElement>(null);
  const statusId = useId();
  const [recipient, setRecipient] = useState(friends.length === 1 ? friends[0].id : "");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    const friend = friends.find(({ id }) => id === recipient);
    if (!friend || sending) return;
    setSending(true);
    setError("");
    let problem: string | null;
    try {
      problem = await send(friend.id);
    } catch {
      problem = "Couldn’t confirm the gift. Send it again to check. It won’t be sent twice.";
    }
    setSending(false);
    if (problem) {
      setError(problem);
      return;
    }
    form.current?.closest("dialog")?.close();
    onSent(friend);
  }

  return (
    <details className="w-full text-left">
      <summary className={`${button} w-full list-none gap-2 bg-card [&::-webkit-details-marker]:hidden`}>
        <PixelImage src="/art/icons/heart.png" width={16} /> Gift to a friend
      </summary>
      {friends.length ? (
        <form
          ref={form}
          className="grid gap-3 pt-3"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          {warning && <p>{warning}</p>}
          <label className="grid gap-1 font-bold">
            Send to
            <select
              className="min-h-12 rounded-xl border-2 border-border bg-background px-3 font-normal"
              value={recipient}
              disabled={sending}
              aria-describedby={statusId}
              onChange={(event) => setRecipient(event.target.value)}
            >
              <option value="">Choose a friend</option>
              {friends.map((friend) => <option key={friend.id} value={friend.id}>{friend.name}</option>)}
            </select>
          </label>
          <button type="submit" className={`${button} bg-[#ffd3dc]`} disabled={sending || !recipient}>
            {sending ? "Sending…" : "Send gift"}
          </button>
          <p id={statusId} role="status" className="font-semibold empty:sr-only">{error}</p>
        </form>
      ) : (
        <p className="pt-3">Add a friend first, then you can send them gifts.</p>
      )}
    </details>
  );
}
