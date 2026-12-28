import { io } from "next/cache";
import { Suspense } from "react";
import { KitchenLoader } from "@/components/kitchen-loader";
import { GroceryList } from "@/components/grocery/grocery-list";
import { GrocerySignInNotice } from "@/components/grocery/sign-in-notice";
import { loadGroceryKitchen } from "@/lib/grocery/load";

export const metadata = { title: "Grocery list | FridgeQuest" };

async function GroceryScreen() {
  await io();
  const result = await loadGroceryKitchen();
  if (result.status === "unconfigured") {
    return (
      <section className="kitchen-card space-y-3 p-5">
        <h1 className="text-2xl font-bold">Grocery list unavailable</h1>
        <p>Accounts aren’t set up here, so a grocery list can’t be saved.</p>
      </section>
    );
  }
  if (result.status === "signed-out") return <GrocerySignInNotice />;
  if (result.status === "error") {
    return (
      <section className="kitchen-card space-y-3 p-5">
        <h1 className="text-2xl font-bold">Couldn’t open your grocery list</h1>
        <p>{result.message}</p>
      </section>
    );
  }
  return <GroceryList items={result.kitchen.items} shareToken={result.kitchen.shareToken} />;
}

export default function GroceryPage() {
  return (
    <Suspense fallback={<KitchenLoader label="Opening your grocery list…" />}>
      <GroceryScreen />
    </Suspense>
  );
}
