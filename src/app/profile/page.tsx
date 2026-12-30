import type { Metadata } from "next";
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

export const metadata: Metadata = { title: "My chef | FridgeQuest" };

const chefLinks = [
  ["/profile/log", "Cooking log"],
  ["/quests", "Quests"],
  ["/shop", "Cosmetic shop"],
] as const;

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
            href="/settings"
          >
            Settings
          </Link>
        </header>
        <p role="alert">Couldn’t load your chef. Reload the page to try again.</p>
      </section>
    );
  }

  return (
    <div className="grid gap-4">
      <header className="kitchen-card grid gap-3 p-4 sm:p-5">
        <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl">My chef</h1>
        <nav aria-label="Chef activities">
          <ul className="grid grid-cols-3 gap-2">
            {chefLinks.map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex h-full min-h-12 items-center justify-center rounded-xl border-[3px] border-border bg-[#ffe9a0] px-2 text-center text-sm font-bold sm:px-3 sm:text-base"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      {insights && <KitchenStats streak={insights.streak} takeoutUsd={insights.takeoutUsd} />}
      <section className="rounded-2xl border-4 border-border bg-card px-3 py-2 shadow-[4px_4px_0_#5a3344] sm:p-5">
        <h2 className="mb-3 text-xl font-extrabold">Customize your chef</h2>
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
