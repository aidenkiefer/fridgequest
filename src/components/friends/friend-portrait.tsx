import { ChefAvatar } from "@/components/profile/chef-avatar";
import type { FriendCook } from "@/lib/friends/friends";
import { readChef } from "@/lib/profile/chef";
import { kitchenWall } from "@/lib/quests/kitchen-wall";

/** A small framed picture of a player's chef in what they have equipped, on their own wall. */
export function FriendPortrait({ cook }: { cook: FriendCook }) {
  const chef = readChef(cook.chef);
  return (
    <div
      className="flex h-16 w-14 shrink-0 items-end justify-center overflow-hidden rounded-lg border-2 border-border"
      style={kitchenWall(chef.background)}
    >
      <ChefAvatar chef={chef} className="h-[84%] w-auto" />
    </div>
  );
}
