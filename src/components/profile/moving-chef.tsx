"use client";

import { useEffect, useState } from "react";
import type { DrawnChef } from "@/lib/profile/chef";
import { chefFrames, movingPieces } from "@/lib/profile/chef-motion";
import { ChefAvatar } from "./chef-avatar";

/**
 * A chef whose Legendary clothes move. It starts as the still picture and loads the
 * movement only when it is needed, so use it where the chef is shown large.
 */
export function MovingChef({ chef, className }: { chef: DrawnChef; className?: string }) {
  const [moving, setMoving] = useState<{ look: string; frames: string[] } | null>(null);
  const look = JSON.stringify(chef);

  useEffect(() => {
    const wearer: DrawnChef = JSON.parse(look);
    if (!movingPieces(wearer).length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let current = true;
    chefFrames(wearer).then(
      (frames) => {
        if (current) setMoving({ look, frames });
      },
      () => {}, // The still picture is fine without its movement.
    );
    return () => {
      current = false;
    };
  }, [look]);

  return <ChefAvatar chef={chef} className={className} frames={moving?.look === look ? moving.frames : undefined} />;
}
