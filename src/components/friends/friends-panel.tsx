"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ChefAvatar } from "@/components/profile/chef-avatar";
import {
  acceptFriend,
  declineFriend,
  removeFriend,
  requestFriend,
} from "@/app/friends/actions";
import { readChef } from "@/lib/profile/chef";
import { friendProfilePath, type FriendCook } from "@/lib/friends/friends";
import { BlockCookControl } from "./moderation-controls";
import { button, card, pixel } from "./styles";

type RequestRow = {
  id: string;
  cook: FriendCook;
};

export function FriendsPanel({
  incoming,
  outgoing,
  friends,
}: {
  incoming: RequestRow[];
  outgoing: RequestRow[];
  friends: FriendCook[];
}) {
  const [feedback, submit, pending] = useActionState(requestFriend, null);

  return (
    <div className="grid gap-4">
      <section id="add-friend" className={`${card} @container grid scroll-mt-4 gap-3 p-4`}>
        <h2 className={`${pixel.className} text-3xl`}>Add a friend</h2>
        <form action={submit} className="grid gap-3 @md:grid-cols-[minmax(0,1fr)_auto]">
          <label className="grid min-w-0 gap-1 font-semibold">
            Friend code
            <input
              className="min-h-12 min-w-0 w-full rounded-xl border-2 border-border bg-background px-3 font-normal uppercase tracking-widest"
              name="code"
              autoComplete="off"
              spellCheck={false}
              maxLength={12}
              required
            />
          </label>
          <button
            type="submit"
            className={`${button} self-end bg-[#9be4be]`}
            disabled={pending}
          >
            {pending ? "Sending…" : "Send request"}
          </button>
        </form>
        {feedback?.error && <p role="alert">{feedback.error}</p>}
        {feedback?.message && <p role="status">{feedback.message}</p>}
      </section>

      {incoming.length > 0 && (
        <section className={`${card} grid gap-3 p-4`}>
          <h2 className={`${pixel.className} text-3xl`}>Requests</h2>
          <ul className="grid gap-3">
            {incoming.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-3"
              >
                <CookChip cook={row.cook} />
                <div className="flex flex-wrap items-start gap-2">
                  <form action={acceptFriend}>
                    <input type="hidden" name="id" value={row.id} />
                    <button type="submit" className={`${button} bg-[#9be4be]`}>
                      Accept
                    </button>
                  </form>
                  <form action={declineFriend}>
                    <input type="hidden" name="id" value={row.id} />
                    <button type="submit" className={`${button} bg-card`}>
                      Decline
                    </button>
                  </form>
                  <BlockCookControl cookId={row.cook.id} name={row.cook.name} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {outgoing.length > 0 && (
        <section className={`${card} grid gap-3 p-4`}>
          <h2 className={`${pixel.className} text-3xl`}>Sent</h2>
          <ul className="grid gap-3">
            {outgoing.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-3"
              >
                <CookChip cook={row.cook} />
                <form action={declineFriend}>
                  <input type="hidden" name="id" value={row.id} />
                  <button type="submit" className={`${button} bg-card`}>
                    Cancel
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={`${card} grid gap-3 p-4`}>
        <h2 className={`${pixel.className} text-3xl`}>Friends</h2>
        {friends.length === 0 ? (
          <p>No friends yet.</p>
        ) : (
          <ul className="grid gap-3">
            {friends.map((cook) => (
              <li
                key={cook.id}
                className="flex flex-wrap items-center justify-between gap-3"
              >
                <CookChip cook={cook} href={friendProfilePath(cook.id)} />
                <form action={removeFriend}>
                  <input type="hidden" name="id" value={cook.id} />
                  <button type="submit" className={`${button} bg-card`}>
                    Remove
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function CookChip({ cook, href }: { cook: FriendCook; href?: string }) {
  const body = (
    <>
      <div className="h-14 w-12 shrink-0">
        <ChefAvatar chef={readChef(cook.chef)} />
      </div>
      <p className={`${pixel.className} text-2xl`}>{cook.name}</p>
    </>
  );

  if (!href) {
    return <div className="flex items-center gap-3">{body}</div>;
  }

  return (
    <Link href={href} className="flex min-h-11 items-center gap-3">
      {body}
    </Link>
  );
}
