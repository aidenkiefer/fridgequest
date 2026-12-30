export const lootBoxLooks = ["strawberry", "lemon", "garden", "blueberry", "cocoa"] as const;

/** Box ids are a color family and a version, such as garden-1. */
export function lootBoxLook(id: string) {
  const family = id.replace(/-\d+$/, "");
  return lootBoxLooks.find((look) => look === family) ?? "strawberry";
}
