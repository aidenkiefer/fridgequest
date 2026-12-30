// Read as a signed-in cook through the API, so row security decides what comes
// back. This is what a hostile client of that cook would see.
import { PASSWORD } from "../fixtures/data.mjs";

export async function tokenFor(ctx, email) {
  const login = await fetch(`${ctx.stackUrl}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: ctx.publishableKey, "content-type": "application/json" },
    body: JSON.stringify({ email, password: PASSWORD }),
  });
  if (!login.ok) throw new Error(`Sign-in for ${email} failed: ${login.status}`);
  return (await login.json()).access_token;
}

export async function readAs(ctx, email, table, query) {
  const token = await tokenFor(ctx, email);
  const response = await fetch(`${ctx.stackUrl}/rest/v1/${table}?${query}`, {
    headers: { apikey: ctx.publishableKey, authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(`Read ${table} as ${email} failed: ${response.status} ${await response.text()}`);
  return response.json();
}

/** Call a function as a signed-in cook. Returns the status and body, whatever they are. */
export async function callAs(ctx, email, fn, body) {
  const token = await tokenFor(ctx, email);
  const response = await fetch(`${ctx.stackUrl}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: ctx.publishableKey, authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.text() };
}
