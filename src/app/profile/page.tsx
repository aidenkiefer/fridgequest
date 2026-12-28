import Link from "next/link";
import { Suspense } from "react";
import { ChefEditor } from "@/components/profile/chef-editor";
import { readChef } from "@/lib/profile/chef";
import { getAuthenticatedUser } from "@/lib/supabase/server";

async function ProfileContent() {
  const auth = await getAuthenticatedUser();
  if (!auth) {
    return (
      <p>
        <Link className="font-semibold underline" href="/login">
          Sign in
        </Link>{" "}
        to create your chef and save your look.
      </p>
    );
  }

  const { data, error } = await auth.supabase
    .from("profiles")
    .select("display_name, hairstyle, apron, hat, expression")
    .eq("id", auth.user.id)
    .maybeSingle();

  if (error) {
    return (
      <p role="alert">Couldn’t load your chef. Reload the page to try again.</p>
    );
  }

  return (
    <ChefEditor
      key={auth.user.id}
      initialName={data?.display_name ?? ""}
      initialChef={readChef(data)}
    />
  );
}

export default function ProfilePage() {
  return (
    <section className="rounded-2xl border-4 border-border bg-card px-3 py-2 shadow-[4px_4px_0_#5a3344] sm:p-5">
      <header className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-mono text-2xl font-bold">My chef</h1>
        <div className="flex items-center gap-4">
          <Link
            className="flex min-h-11 items-center font-semibold underline underline-offset-4"
            href="/profile/log"
          >
            Cooking log
          </Link>
          <Link
            className="flex min-h-11 items-center font-semibold underline underline-offset-4"
            href="/login"
          >
            Account
          </Link>
        </div>
      </header>
      <Suspense fallback={<p role="status">Loading your chef…</p>}>
        <ProfileContent />
      </Suspense>
    </section>
  );
}
