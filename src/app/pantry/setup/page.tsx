import Link from "next/link";
import { io } from "next/cache";
import { Suspense, type ReactNode } from "react";
import { KitchenLoader } from "@/components/kitchen-loader";
import { StapleSetup } from "@/components/pantry/staple-setup";
import {
  isStapleId,
  STAPLE_DEFAULTS,
  STAPLE_IDS,
  type StapleOption,
} from "@/lib/pantry/staples";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { loadStapleSetup } from "./actions";

export const metadata = { title: "Kitchen setup | FridgeQuest" };

async function Setup({ searchParams }: PageProps<"/pantry/setup">) {
  await io();
  if (!isSupabaseConfigured()) {
    return (
      <SetupCard>
        <h1 className="text-2xl font-bold">Kitchen setup unavailable</h1>
        <p className="mt-2">
          Accounts aren’t set up here, so staples can’t be saved yet.
        </p>
      </SetupCard>
    );
  }

  const setup = await loadStapleSetup();
  if (!setup) {
    return (
      <SetupCard>
        <h1 className="text-2xl font-bold">Sign in to stock staples</h1>
        <p className="mt-2">
          Kitchen setup saves salt, oil, and the rest to your own pantry.
        </p>
        <Link
          href="/login"
          className="mt-4 inline-flex min-h-12 items-center justify-center rounded-xl border-[3px] border-border bg-[#ffad6b] px-4 py-2 font-bold shadow-[0_4px_0_var(--border)]"
        >
          Sign in
        </Link>
      </SetupCard>
    );
  }

  if ("error" in setup) {
    return (
      <SetupCard>
        <h1 className="text-2xl font-bold">Kitchen setup</h1>
        <p role="alert" className="mt-2">
          {setup.error}
        </p>
      </SetupCard>
    );
  }

  const catalog = new Map(setup.catalog.map((row) => [row.id, row]));
  const staples: StapleOption[] = STAPLE_IDS.flatMap((id) => {
    const row = catalog.get(id);
    if (!row || !isStapleId(row.id)) return [];
    return [
      {
        id: row.id,
        name: row.name,
        unit: row.default_unit,
        defaultQuantity: STAPLE_DEFAULTS[row.id].quantity,
      },
    ];
  });
  const ownedIds = setup.owned
    .map((row) => row.ingredient_id)
    .filter((id): id is string => Boolean(id));
  const savedParam = (await searchParams).saved;
  const savedCount =
    typeof savedParam === "string" && /^\d+$/.test(savedParam)
      ? Number(savedParam)
      : null;

  return (
    <SetupCard>
      <p className="text-sm font-semibold uppercase tracking-wide text-muted">
        First kitchen quest
      </p>
      <h1 className="mt-1 text-2xl font-bold">Stock your usual staples</h1>
      <p className="mt-2 text-muted">
        Pick what you usually keep, change the amounts, and save only those
        items. You can skip and fill the pantry later.
      </p>
      {savedCount !== null && (
        <p role="status" className="mt-3 font-semibold">
          {savedCount === 0
            ? "Those staples were already in your pantry, so nothing new was added."
            : `Saved ${savedCount} staple${savedCount === 1 ? "" : "s"} to your pantry.`}
        </p>
      )}
      {staples.length === 0 ? (
        <p role="alert" className="mt-4">
          The staple catalog isn’t loaded yet.
        </p>
      ) : (
        <div className="mt-5">
          <StapleSetup staples={staples} ownedIds={ownedIds} />
        </div>
      )}
    </SetupCard>
  );
}

export default function PantrySetupPage(props: PageProps<"/pantry/setup">) {
  return (
    <Suspense fallback={<KitchenLoader label="Loading kitchen setup…" />}>
      <Setup {...props} />
    </Suspense>
  );
}

function SetupCard({ children }: { children: ReactNode }) {
  return (
    <section className="mx-auto w-full max-w-2xl rounded-2xl border-4 border-border bg-card p-5 shadow-[4px_4px_0_var(--border)] sm:p-7">
      <p className="mb-3">
        <Link href="/pantry" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
          Back to pantry
        </Link>
      </p>
      {children}
    </section>
  );
}
