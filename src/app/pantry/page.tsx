import { Suspense } from "react";
import { TemporaryPantry } from "@/components/pantry/temporary-pantry";
import { getAuthenticatedUser } from "@/lib/supabase/server";

async function PantryWithCatalog() {
  const account = await getAuthenticatedUser();
  if (!account) return <TemporaryPantry catalog={[]} />;

  const { data } = await account.supabase
    .from("ingredients")
    .select("id, name, icon_key, category, default_unit")
    .order("name");

  return <TemporaryPantry key={account.user.id} catalog={data ?? []} />;
}

export default function PantryPage() {
  return (
    <Suspense fallback={<p role="status">Opening your pantry…</p>}>
      <PantryWithCatalog />
    </Suspense>
  );
}
