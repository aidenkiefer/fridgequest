const pushHost =
  /^(?:[a-z0-9-]+\.)*(?:googleapis\.com|google\.com|mozilla\.com|mozaws\.net|push\.apple\.com|notify\.windows\.com|windows\.com)$/i;

/** Reject anything that is not a browser push service before the job fetches it. */
export function isSafePushEndpoint(endpoint: string) {
  if (!URL.canParse(endpoint)) return false;
  const url = new URL(endpoint);
  if (url.protocol !== "https:") return false;
  if (url.username || url.password) return false;
  if (url.port && url.port !== "443") return false;
  return pushHost.test(url.hostname);
}
