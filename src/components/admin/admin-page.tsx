import { Suspense, type ReactNode } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { pixel } from "@/components/friends/styles";
import { KitchenLoader } from "@/components/kitchen-loader";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { AdminNav } from "./admin-nav";

type AdminClient = NonNullable<Awaited<ReturnType<typeof getAuthenticatedUser>>>["supabase"];

/** Anyone who is not an admin gets the same page as a wrong address. */
async function Guarded({ load }: { load: (supabase: AdminClient) => Promise<ReactNode> }) {
  // Auth cookies and the Supabase session clock are request-time work.
  await io();
  const account = await getAuthenticatedUser();
  if (!account) notFound();
  const { data, error } = await account.supabase.rpc("is_admin");
  if (error) throw error;
  if (data !== true) notFound();
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-4">
      <h1 className={`${pixel.className} text-4xl`}>Admin</h1>
      <AdminNav />
      {await load(account.supabase)}
    </div>
  );
}

export function AdminPage({ load }: { load: (supabase: AdminClient) => Promise<ReactNode> }) {
  return (
    <Suspense fallback={<KitchenLoader label="Loading…" />}>
      <Guarded load={load} />
    </Suspense>
  );
}
