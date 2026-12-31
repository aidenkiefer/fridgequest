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
  "/profile/inbox",
  "/profile/log",
  "/profile/graveyard",
  "/quests",
  "/shop",
]);

const tradeDestination = /^\/trade\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function loginDestination(value: unknown) {
  return typeof value === "string" && (destinations.has(value) || tradeDestination.test(value))
    ? value : "/settings";
}
