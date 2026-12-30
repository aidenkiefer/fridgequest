import type { Metadata } from "next";
import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { KitchenLoader } from "@/components/kitchen-loader";
import { PushPermission } from "@/components/notifications/push-permission";
import { SoundToggle } from "@/components/sound/sound-toggle";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { SignOutForm } from "../login/account-form";

export const metadata: Metadata = { title: "Settings | FridgeQuest" };

const section = "kitchen-card grid content-start gap-3 p-4 sm:p-5";
const action = "inline-flex min-h-11 items-center font-bold underline underline-offset-4";

async function AccountSettings() {
  await io();
  const account = await getAuthenticatedUser();

  return (
    <>
      <section className={section} aria-labelledby="settings-account">
        <h2 id="settings-account" className="text-2xl font-extrabold">Account</h2>
        {account ? (
          <>
            <p className="wrap-anywhere">{account.user.email}</p>
            <SignOutForm />
          </>
        ) : (
          <Link href="/login" className={action}>Sign in or create an account</Link>
        )}
      </section>

      <section className={section} aria-labelledby="settings-alerts">
        <h2 id="settings-alerts" className="text-2xl font-extrabold">Pantry reminders</h2>
        <p>Get notified about food that is about to expire.</p>
        {account ? (
          <PushPermission />
        ) : (
          <Link href="/login" className={action}>Sign in to set up reminders</Link>
        )}
      </section>

      {account && (
        <section className={section} aria-labelledby="settings-privacy">
          <h2 id="settings-privacy" className="text-2xl font-extrabold">Privacy</h2>
          <Link href="/friends?manage=blocked#blocked-cooks" className={action}>Manage blocked cooks</Link>
        </section>
      )}
    </>
  );
}

export default function SettingsPage() {
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-4">
      <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl">Settings</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <section className={section} aria-labelledby="settings-sound">
          <h2 id="settings-sound" className="text-2xl font-extrabold">Sound</h2>
          <p>Play sounds for taps and meal celebrations on this browser.</p>
          <SoundToggle />
        </section>
        <Suspense fallback={<KitchenLoader label="Loading account settings…" />}>
          <AccountSettings />
        </Suspense>
      </div>
    </div>
  );
}
