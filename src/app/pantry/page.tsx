import Link from "next/link";
import { Suspense } from "react";
import { SavedPantry } from "@/components/pantry/saved-pantry";
import type { Ingredient, PantryItem } from "@/components/pantry/inventory";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata = { title: "Pantry | FridgeQuest" };

const itemColumns =
  "id, ingredient_id, custom_name, custom_category, quantity, unit, expires_on, use_count";

async function PantryScreen() {
  if (!isSupabaseConfigured()) {
    return (
      <section className="space-y-3">
        <h1 className="text-2xl font-bold">Pantry unavailable</h1>
        <p>Accounts aren’t set up here, so pantry items can’t be saved.</p>
      </section>
    );
  }

  const account = await getAuthenticatedUser();
  if (!account) {
    return (
      <section className="space-y-3">
        <h1 className="text-2xl font-bold">Sign in to save your pantry</h1>
        <p>Pantry items stay with your account. Sign in before adding what you have.</p>
        <Link href="/login" className="inline-block py-3 font-bold underline">
          Sign in
        </Link>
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
      <section className="space-y-3">
        <h1 className="text-2xl font-bold">Couldn’t open your pantry</h1>
        <p>Please refresh and try again.</p>
      </section>
    );
  }

  return (
    <SavedPantry
      key={account.user.id}
      catalog={(catalogResult.data ?? []) as Ingredient[]}
      items={(itemsResult.data ?? []) as PantryItem[]}
    />
  );
}

export default function PantryPage() {
  return (
    <Suspense fallback={<p role="status">Opening your pantry…</p>}>
      <PantryScreen />
    </Suspense>
  );
}
