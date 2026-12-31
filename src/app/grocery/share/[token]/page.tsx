import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { Pixelify_Sans } from "next/font/google";
import { KitchenLoader } from "@/components/kitchen-loader";
import { Measure } from "@/components/units/measure";
import { loadSharedGroceryList } from "@/lib/grocery/load";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const panel = "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";

export const metadata = { title: "Shared grocery list | FridgeQuest" };

async function SharedGrocery({
  params,
}: Pick<PageProps<"/grocery/share/[token]">, "params">) {
  await io();
  const { token } = await params;
  const result = await loadSharedGroceryList(token);

  if (result.status === "unconfigured") {
    return (
      <section className="kitchen-card space-y-3 p-5">
        <h1 className="text-2xl font-bold">Shared list unavailable</h1>
      </section>
    );
  }
  if (result.status === "error") {
    return (
      <section className="kitchen-card space-y-3 p-5">
        <h1 className="text-2xl font-bold">Couldn’t open this list</h1>
        <p>{result.message}</p>
      </section>
    );
  }
  if (result.status === "missing") {
    return (
      <section className={`${panel} grid justify-items-center gap-3 px-6 py-10 text-center`}>
        <h1 className={`${pixel.className} text-4xl`}>List not found</h1>
        <Link href="/" className="font-bold underline">
          Back to FridgeQuest
        </Link>
      </section>
    );
  }

  return (
    <section className="grid gap-4">
      <h1 className={`${pixel.className} text-4xl`}>Shared grocery list</h1>
      {result.items.length === 0 ? (
        <p className={`${panel} p-5`}>This list is empty.</p>
      ) : (
        <ul className="grid gap-3">
          {result.items.map((item) => (
            <li key={`${item.name}:${item.unit}`} className={`${panel} flex justify-between gap-4 p-4`}>
              <span className="font-bold">{item.name}</span>
              <strong>
                <Measure quantity={item.quantity} unit={item.unit} />
              </strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function SharedGroceryPage({
  params,
}: PageProps<"/grocery/share/[token]">) {
  return (
    <Suspense fallback={<KitchenLoader label="Opening shared list…" />}>
      <SharedGrocery params={params} />
    </Suspense>
  );
}
