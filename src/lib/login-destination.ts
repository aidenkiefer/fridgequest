export const confirmationPath = "/auth/confirm";
export const confirmationDestinationCookie = "fridgequest-confirm-next";

const destinations = new Set([
  "/",
  "/settings",
  "/pantry",
  "/pantry/setup",
  "/grocery",
  "/friends",
  "/profile",
  "/profile/log",
  "/profile/graveyard",
  "/quests",
  "/shop",
]);

export function loginDestination(value: unknown) {
  return typeof value === "string" && destinations.has(value) ? value : "/settings";
}
