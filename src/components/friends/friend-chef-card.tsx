"use client";

import {
  nameColors,
  tagName,
  type Chef,
} from "@/lib/profile/chef";
import { ChefAvatar } from "@/components/profile/chef-avatar";
import { pacifico, permanentMarker } from "@/components/profile/name-tag-fonts";
import { PixelName } from "@/components/profile/pixel-name";

export function FriendChefCard({
  chef,
  name,
}: {
  chef: Chef;
  name: string;
}) {
  const plate = tagName(name);
  const nameFont =
    chef.personality === "fancy"
      ? pacifico.style.fontFamily
      : permanentMarker.style.fontFamily;

  return (
    <div className="flex h-[16.5rem] w-full flex-col items-center justify-between gap-2 overflow-hidden rounded-xl border-3 border-border bg-[#bcf1df] bg-[repeating-conic-gradient(#ffffff40_0%_25%,transparent_0%_50%)] bg-size-[32px_32px] px-2 py-3 sm:h-[18rem] sm:py-4">
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <ChefAvatar
          chef={chef}
          className="h-auto w-[min(72%,9.5rem)] sm:w-[min(78%,11rem)]"
        />
      </div>
      <div className="flex h-[6.5rem] w-[min(100%,18.9rem)] shrink-0 -rotate-1 flex-col items-center justify-center overflow-hidden rounded-sm border-3 border-border bg-[#fff4c4] px-3 py-1.5 text-center shadow-[3px_3px_0_var(--border)]">
        <p
          className="text-sm tracking-[0.22em] text-muted"
          style={{ fontFamily: "var(--font-display), monospace" }}
        >
          HELLO, CHEF
        </p>
        <PixelName
          text={plate || "______"}
          fontFamily={nameFont}
          color={nameColors[chef.nameColor].fill}
          offsetY={chef.personality === "fancy" ? 5 : 0}
        />
      </div>
    </div>
  );
}
