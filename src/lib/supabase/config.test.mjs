// node --experimental-strip-types --test src/lib/supabase/config.test.mjs
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { getSupabaseConfig, isSupabaseConfigured } from "./config.ts";

const keys = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
];
const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]));

afterEach(() => {
  for (const key of keys) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
});

function setEnv(values) {
  for (const key of keys) delete process.env[key];
  for (const [key, value] of Object.entries(values)) process.env[key] = value;
}

test("reads a trimmed URL and prefers the publishable key", () => {
  setEnv({
    NEXT_PUBLIC_SUPABASE_URL: "  https://example.supabase.co  ",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "  pub-key  ",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
  });
  assert.deepEqual(getSupabaseConfig(), {
    url: "https://example.supabase.co",
    key: "pub-key",
  });
  assert.equal(isSupabaseConfigured(), true);
});

test("falls back to the anon key and rejects missing or invalid URLs", () => {
  setEnv({
    NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
  });
  assert.equal(getSupabaseConfig()?.key, "anon-key");

  setEnv({
    NEXT_PUBLIC_SUPABASE_URL: "example.supabase.co",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
  });
  assert.equal(getSupabaseConfig(), null);

  setEnv({ NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key" });
  assert.equal(isSupabaseConfigured(), false);
});
