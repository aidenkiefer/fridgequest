import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  confirmationDestinationCookie,
  confirmationPath,
  loginDestination,
} from "@/lib/login-destination";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const store = await cookies();
  const next = store.get(confirmationDestinationCookie);
  const destination = loginDestination(next?.value);
  if (next) store.set(confirmationDestinationCookie, "", { path: confirmationPath, maxAge: 0 });
  const supabase = await createClient();
  if (code && supabase) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) redirect(destination);
  }
  const query = new URLSearchParams({ confirmation: "failed", next: destination });
  redirect(`/login?${query}`);
}
