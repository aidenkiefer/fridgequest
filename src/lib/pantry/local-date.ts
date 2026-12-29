export function localCalendarDate(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function watchLocalCalendarDate(refresh: () => void) {
  let timeout: number;
  function schedule() {
    window.clearTimeout(timeout);
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const untilMidnight = midnight.getTime() - now.getTime();
    timeout = window.setTimeout(schedule, Math.max(1, untilMidnight));
    refresh();
  }
  schedule();
  window.addEventListener("focus", schedule);
  document.addEventListener("visibilitychange", schedule);
  return () => {
    window.clearTimeout(timeout);
    window.removeEventListener("focus", schedule);
    document.removeEventListener("visibilitychange", schedule);
  };
}
