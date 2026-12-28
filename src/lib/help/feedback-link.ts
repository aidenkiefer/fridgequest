// The one outside link Help can show. It comes from NEXT_PUBLIC_FEEDBACK_URL, so it is
// public, fixed at build time, and never carries anything about the person tapping it.

export type FeedbackLink = { href: string; host: string };

export function parseFeedbackLink(value: string | undefined): FeedbackLink | null {
  const raw = value?.trim() ?? "";

  // Check the text itself first: the URL parser silently repairs missing slashes,
  // backslashes, tabs and line breaks. Queries and fragments are refused outright so
  // no prefilled field, tracking tag, or token can ride along.
  if (raw.length > 2048 || !/^https:\/\/[^/]/i.test(raw)) return null;
  if (/[^\x21-\x7e]|[\\?#]/.test(raw)) return null;
  if (raw.slice("https://".length).split("/")[0].includes("@")) return null;

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.username || url.password || url.port) return null;
  // Named public hosts only, so the person can recognize where they are going.
  if (!/^([a-z0-9-]+\.)+([a-z]{2,}|xn--[a-z0-9-]+)$/.test(url.hostname)) return null;

  return { href: url.href, host: url.hostname };
}
