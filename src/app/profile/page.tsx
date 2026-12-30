import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { KitchenLoader } from "@/components/kitchen-loader";
import { ChefEditor } from "@/components/profile/chef-editor";
import { KitchenStats } from "@/components/profile/kitchen-stats";
import { ProfileSignInNotice } from "@/components/profile/sign-in-notice";
import { readChef } from "@/lib/profile/chef";
import { loadKitchenInsights } from "@/lib/profile/kitchen";
import { getAuthenticatedUser } from "@/lib/supabase/server";

async function ProfileContent() {
  // Auth cookies and the Supabase session clock are request-time work.
  await io();
  const auth = await getAuthenticatedUser();
  if (!auth) {
    return <ProfileSignInNotice />;
  }

  const [{ data, error }, insights] = await Promise.all([
    auth.supabase
      .from("profiles")
      .select(
        "display_name, presentation, hairstyle, skin_color, hair_color, eye_color, expression, name_color, personality, apron, hat, kitchen_background",
      )
      .eq("id", auth.user.id)
      .maybeSingle(),
    loadKitchenInsights(auth.supabase, auth.user.id),
  ]);

  if (error) {
    return (
      <section className="rounded-2xl border-4 border-border bg-card px-3 py-2 shadow-[4px_4px_0_#5a3344] sm:p-5">
        <header className="mb-2 flex items-center justify-between">
          <h1 className="font-mono text-2xl font-bold">My chef</h1>
          <Link
            className="flex min-h-11 items-center font-semibold underline underline-offset-4"
            href="/login"
          >
            Account
          </Link>
        </header>
        <p role="alert">Couldn’t load your chef. Reload the page to try again.</p>
      </section>
    );
  }

  return (
    <div className="grid gap-3">
      {insights ? (
        <KitchenStats streak={insights.streak} takeoutUsd={insights.takeoutUsd} />
      ) : null}
      <section className="rounded-2xl border-4 border-border bg-card px-3 py-2 shadow-[4px_4px_0_#5a3344] sm:p-5">
        <header className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-mono text-2xl font-bold">My chef</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-0">
            <Link
              className="flex min-h-11 items-center font-semibold underline underline-offset-4"
              href="/quests"
            >
              Quests
            </Link>
            <Link
              className="flex min-h-11 items-center font-semibold underline underline-offset-4"
              href="/shop"
            >
              Shop
            </Link>
            <Link
              className="flex min-h-11 items-center font-semibold underline underline-offset-4"
              href="/profile/log"
            >
              Cooking log
            </Link>
            <Link
              className="flex min-h-11 items-center font-semibold underline underline-offset-4"
              href="/friends"
            >
              Friends
            </Link>
            <Link
              className="flex min-h-11 items-center font-semibold underline underline-offset-4"
              href="/login"
            >
              Account
            </Link>
          </div>
        </header>
        <ChefEditor
          key={auth.user.id}
          initialName={data?.display_name ?? ""}
          initialChef={readChef(data)}
        />
      </section>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<KitchenLoader label="Loading your chef…" />}>
      <ProfileContent />
    </Suspense>
  );
}
