import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import type { GraveyardItem, GraveyardRecap } from "@/lib/profile/insights";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const card =
  "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";

function Tomb({ item, tone }: { item: GraveyardItem; tone: "used" | "gone" }) {
  return (
    <li
      className={`${card} flex items-center justify-between gap-3 px-3 py-3 ${
        tone === "used" ? "bg-[#ffe9a0]" : "bg-[#e7e0f4]"
      }`}
    >
      <span className={`${pixel.className} text-2xl leading-none`}>{item.name}</span>
      <span className="font-mono text-sm font-bold text-muted">×{item.count}</span>
    </li>
  );
}

function Plot({
  title,
  items,
  empty,
  tone,
}: {
  title: string;
  items: GraveyardItem[];
  empty: string;
  tone: "used" | "gone";
}) {
  return (
    <section className="grid gap-2">
      <h2 className={`${pixel.className} text-3xl`}>{title}</h2>
      {items.length ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {items.map((item) => (
            <Tomb key={item.key} item={item} tone={tone} />
          ))}
        </ul>
      ) : (
        <p className={`${card} px-4 py-5 text-center font-semibold`}>{empty}</p>
      )}
    </section>
  );
}

export function GraveyardNotice({
  title,
  href,
  action,
}: {
  title: string;
  href: string;
  action: string;
}) {
  return (
    <section className={`${card} mx-auto grid max-w-md gap-3 px-6 py-10 text-center`}>
      <h1 className={`${pixel.className} text-4xl`}>{title}</h1>
      <Link
        href={href}
        className={`${pixel.className} inline-flex min-h-12 items-center justify-center rounded-xl border-[3px] border-border bg-[#ffbf69] px-4 text-lg shadow-[0_3px_var(--border)]`}
      >
        {action}
      </Link>
    </section>
  );
}

export function GraveyardRecapView({ recap }: { recap: GraveyardRecap }) {
  return (
    <section className="mx-auto grid w-full max-w-3xl gap-4 pb-2">
      <header className={`${card} bg-[#d9c7ef] p-4 sm:p-5`}>
        <p className="font-mono text-sm font-bold tracking-widest text-muted uppercase">
          {recap.monthLabel}
        </p>
        <h1 className={`${pixel.className} text-4xl sm:text-5xl`}>
          Ingredient Graveyard
        </h1>
      </header>
      <Plot
        title="Most used"
        items={recap.mostUsed}
        empty="No cooked ingredients this month yet."
        tone="used"
      />
      <Plot
        title="Didn’t make it"
        items={recap.unused}
        empty="Every held ingredient got some kitchen time."
        tone="gone"
      />
      <p className="text-center">
        <Link
          href="/profile"
          className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          Back to chef
        </Link>
      </p>
    </section>
  );
}
