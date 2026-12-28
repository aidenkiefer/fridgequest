import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "./config";
import type { Database } from "./database.types";

export async function createClient() {
  const config = getSupabaseConfig();
  if (!config) return null;

  const cookieStore = await cookies();
  return createServerClient<Database>(config.url, config.key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(changes) {
        try {
          for (const { name, value, options } of changes) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components have read-only cookies; proxy persists refreshes.
        }
      },
    },
  });
}

/** Check on every private read or write. Never trust a cookie's user object. */
export async function getAuthenticatedUser() {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user || data.user.is_anonymous) return null;

  return { supabase, user: data.user };
}
