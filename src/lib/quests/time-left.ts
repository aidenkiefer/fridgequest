const hour = 3_600_000;
const count = (value: number, unit: string) => `${value} ${unit}${value === 1 ? "" : "s"}`;

/** "4 days 11 hours", without minutes. */
export function timeLeft(milliseconds: number) {
  const hours = Math.floor(milliseconds / hour);
  if (hours < 1) return "less than an hour";
  const days = Math.floor(hours / 24);
  return [days && count(days, "day"), hours % 24 && count(hours % 24, "hour")].filter(Boolean).join(" ");
}
