const timeZoneName = /^[A-Za-z0-9_+\-/]{1,64}$/;

export function isTimeZone(value: string) {
  if (!timeZoneName.test(value)) return false;
  try {
    Intl.DateTimeFormat("en-US", { timeZone: value }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export function calendarDateInZone(timeZone: string, now = new Date()) {
  const zone = isTimeZone(timeZone) ? timeZone : "UTC";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return `${year}-${month}-${day}`;
}

export function addCalendarDays(isoDate: string, days: number) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return next.toISOString().slice(0, 10);
}

/** Same window as pantry “use soon”: expired, today, or within 3 days. */
export function isNudgeWorthy(expiresOn: string | null, today: string) {
  if (!expiresOn) return false;
  return expiresOn <= addCalendarDays(today, 3);
}
