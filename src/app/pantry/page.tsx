import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { FixturePantry } from "@/components/pantry/fixture-pantry";
import { SavedPantry } from "@/components/pantry/saved-pantry";
import { PantrySignInNotice } from "@/components/pantry/sign-in-notice";
import type { Ingredient, PantryItem } from "@/components/pantry/inventory";
import type { LinkRow } from "@/lib/tags/resolve";
import { KitchenLoader } from "@/components/kitchen-loader";
import { readChef } from "@/lib/profile/chef";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const metadata = { title: "Pantry | FridgeQuest" };

const itemColumns =
  "id, ingredient_id, custom_name, custom_category, quantity, unit, expires_on, use_count";

async function PantryScreen() {
  // Auth cookies and the Supabase session clock are request-time work.
  await io();
  if (process.env.NODE_ENV === "development" && process.env.RECIPE_TEST_FIXTURES === "1") {
    const fixture = await import("./_test/fixture");
    return (
      <FixturePantry
        catalog={fixture.catalog}
        items={fixture.items}
        links={fixture.links}
      />
    );
  }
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
    return <PantrySignInNotice />;
  }

  const [catalogResult, itemsResult, linksResult, profileResult] = await Promise.all([
    account.supabase
      .from("ingredients")
      .select(
        "id, name, icon_key, category, default_unit, cost_tier, kitchen_tags, flavor_sweet, flavor_savory, flavor_salty, flavor_sour, flavor_spicy, flavor_umami",
      )
      .order("name"),
    account.supabase.from("pantry_items").select(itemColumns).order("expires_on"),
    account.supabase.from("ingredient_links").select("ingredient_id, related_id, kind"),
    account.supabase
      .from("profiles")
      .select(
        "presentation, hairstyle, skin_color, hair_color, eye_color, expression, name_color, personality, apron, hat, kitchen_background",
      )
      .eq("id", account.user.id)
      .maybeSingle(),
  ]);

  if (catalogResult.error || itemsResult.error || linksResult.error) {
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
          href="/grocery"
          className="inline-flex min-h-12 items-center rounded-xl border-[3px] border-border bg-[#b6e6f7] px-4 font-bold shadow-[0_4px_0_var(--border)]"
        >
          Grocery list
        </Link>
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
        links={(linksResult.data ?? []) as LinkRow[]}
        chef={readChef(profileResult.data)}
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
