export type NudgeLot = {
  name: string;
  expiresOn: string;
};

function listNames(names: string[]) {
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`;
}

function daysUntil(expiresOn: string, today: string) {
  return (Date.parse(expiresOn) - Date.parse(today)) / 86_400_000;
}

/** Character-driven kitchen voice. Keep it short enough for a lock-screen banner. */
export function expirationNudgeCopy(
  lots: readonly NudgeLot[],
  today: string,
  chefName?: string | null,
) {
  const names = [...new Set(lots.map((lot) => lot.name.trim()).filter(Boolean))];
  if (!names.length) return null;

  const soonest = lots.reduce((best, lot) =>
    lot.expiresOn < best.expiresOn ? lot : best,
  );
  const days = daysUntil(soonest.expiresOn, today);
  const who = chefName?.trim() || "Your chef";
  const food = listNames(names);
  const sleepy = names.length === 1 ? "is getting sleepy" : "are getting sleepy";

  let body: string;
  if (days < 0) {
    body =
      names.length === 1
        ? `Your ${food} waited too long! Rescue what you can.`
        : `Your ${food} waited too long! Rescue what you can.`;
  } else if (days === 0) {
    body = `Your ${food} ${sleepy}! Time to make something quick?`;
  } else {
    body = `Your ${food} ${sleepy}. Want to cook with ${names.length === 1 ? "it" : "them"} soon?`;
  }

  return {
    title: `${who} · FridgeQuest`,
    body,
    url: "/pantry",
  };
}

export function timerDoneCopy(step: number, recipeTitle?: string | null) {
  const dish = recipeTitle?.trim();
  return {
    title: "Time’s up!",
    body: dish
      ? `Step ${step} of ${dish} is ready for a check.`
      : `Step ${step} is ready for a check.`,
    url: "/cooking",
  };
}
