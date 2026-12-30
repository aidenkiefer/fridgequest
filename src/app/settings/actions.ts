"use server";

import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function readSettingsAccount() {
  const account = await getAuthenticatedUser();
  return account ? { email: account.user.email ?? "" } : null;
}

export async function readBlockedCooks() {
  const account = await getAuthenticatedUser();
  if (!account) return { error: true, cooks: [] };
  const { data, error } = await account.supabase.rpc("list_blocked_cooks");
  return { error: Boolean(error), cooks: data ?? [] };
}
