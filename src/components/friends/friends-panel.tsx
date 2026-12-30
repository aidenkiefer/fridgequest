"use client";

import Link from "next/link";
import { ChefAvatar } from "@/components/profile/chef-avatar";
import {
  acceptFriend,
  declineFriend,
  removeFriend,
} from "@/app/friends/actions";
import { readChef } from "@/lib/profile/chef";
import { friendProfilePath, type FriendCook } from "@/lib/friends/friends";
import { BlockCookControl } from "./moderation-controls";
import { quietAction } from "@/components/kitchen-dialog";
import { button, pixel } from "./styles";

export type RequestRow = {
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
  return (
    <div className="grid gap-4">
      {incoming.length > 0 && (
        <section className="grid gap-2 border-b border-border/20 pb-3 last:border-b-0">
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
        <section className="grid gap-2 border-b border-border/20 pb-3 last:border-b-0">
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

      <section className="grid gap-2 border-b border-border/20 pb-3 last:border-b-0">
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
                <details>
                  <summary className={quietAction}>Manage <span className="sr-only">{cook.name}</span></summary>
                  <form action={removeFriend}>
                    <input type="hidden" name="id" value={cook.id} />
                    <button type="submit" className={quietAction}>Remove friend</button>
                  </form>
                </details>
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
