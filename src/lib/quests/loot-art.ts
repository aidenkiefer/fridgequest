export const colorLooks = ["strawberry", "lemon", "garden", "blueberry", "cocoa"] as const;
/** These have a moving splash. */
export const themedLooks = [
  "castle", "space", "laboratory", "ancient", "odd-jobs", "jungle",
  "mystic", "haunted", "beach", "deep-sea", "breakfast", "sweets",
] as const;
export const lootBoxLooks = [...colorLooks, ...themedLooks];

/** Box ids are a look and a version, such as garden-1 or deep-sea-1. */
export function lootBoxLook(id: string) {
  const family = id.replace(/-\d+$/, "");
  return lootBoxLooks.find((look) => look === family) ?? "strawberry";
}

export const isThemed = (look: string) => themedLooks.some((themed) => themed === look);
