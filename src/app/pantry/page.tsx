import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { SavedPantry } from "@/components/pantry/saved-pantry";
import type { Ingredient, PantryItem } from "@/components/pantry/inventory";
import { KitchenLoader } from "@/components/kitchen-loader";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata = { title: "Pantry | FridgeQuest" };

const itemColumns =
  "id, ingredient_id, custom_name, custom_category, quantity, unit, expires_on, use_count";

async function PantryScreen() {
  // Auth cookies and the Supabase session clock are request-time work.
  await io();
  if (!isSupabaseConfigured()) {
    return (
      <section className="kitchen-card space-y-3 p-5">
        <h1 className="text-2xl font-bold">Pantry unavailable</h1>
        <p>Accounts aren’t set up here, so pantry items can’t be saved.</p>
        <Link
          href="/pantry/setup"
          className="inline-flex min-h-12 items-center font-bold underline underline-offset-4"
        >
          Kitchen setup
        </Link>
      </section>
    );
  }

  const account = await getAuthenticatedUser();
  if (!account) {
    return (
      <section className="kitchen-card space-y-3 p-5">
        <h1 className="text-2xl font-bold">Sign in to save your pantry</h1>
        <p>Pantry items stay with your account. Sign in before adding what you have.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/login" className="kitchen-button">
            Sign in
          </Link>
          <Link
            href="/pantry/setup"
            className="inline-flex min-h-12 items-center font-bold underline underline-offset-4"
          >
            Kitchen setup
          </Link>
        </div>
      </section>
    );
  }

  const [catalogResult, itemsResult] = await Promise.all([
    account.supabase
      .from("ingredients")
      .select("id, name, icon_key, category, default_unit")
      .order("name"),
    account.supabase.from("pantry_items").select(itemColumns).order("expires_on"),
  ]);

  if (catalogResult.error || itemsResult.error) {
    return (
      <section className="kitchen-card space-y-3 p-5">
        <h1 className="text-2xl font-bold">Couldn’t open your pantry</h1>
        <p>Please refresh and try again.</p>
      </section>
    );
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Link
          href="/pantry/setup"
          className="inline-flex min-h-12 items-center rounded-xl border-[3px] border-border bg-card px-4 font-bold shadow-[0_4px_0_var(--border)]"
        >
          Stock staples
        </Link>
      </div>
      <SavedPantry
        key={account.user.id}
        catalog={(catalogResult.data ?? []) as Ingredient[]}
        items={(itemsResult.data ?? []) as PantryItem[]}
      />
    </div>
  );
}

export default function PantryPage() {
  return (
    <Suspense fallback={<KitchenLoader label="Opening your pantry…" />}>
      <PantryScreen />
    </Suspense>
  );
}
