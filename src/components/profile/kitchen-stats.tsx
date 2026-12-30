import type { ReactNode } from "react";
import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import { formatTakeoutSaved } from "@/lib/profile/insights";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });

function Flame() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-6 shrink-0 sm:size-8"
      shapeRendering="crispEdges"
    >
      <path fill="#482835" d="M7 1h2v2h1v2h1v2h1v5h-1v2H5v-2H4V8h1V6h1V4h1z" />
      <path fill="#ff695b" d="M7 3h2v2h1v2h1v4h-1v1H6v-1H5V8h1V6h1z" />
      <path fill="#ffdf74" d="M7 8h2v3H7z" />
    </svg>
  );
}

function Coin() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-6 shrink-0 sm:size-8"
      shapeRendering="crispEdges"
    >
      <path fill="#482835" d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2z" />
      <path fill="#ffbf69" d="M5 3h6v1h1v1h1v6h-1v1h-1v1H5v-1H4v-1H3V5h1V4h1z" />
      <path fill="#fff4c4" d="M6 5h4v1H6zm1 2h2v4H7z" />
    </svg>
  );
}

function Stat({ label, value, tone, icon }: { label: string; value: string; tone: string; icon: ReactNode }) {
  return (
    <article className={`grid content-center gap-1 rounded-2xl border-[3px] border-border px-3 py-2 shadow-[0_4px_var(--border)] ${tone}`}>
      <p className="font-mono text-xs font-bold tracking-wide text-muted uppercase">{label}</p>
      <p className={`${pixel.className} flex items-center gap-2 text-2xl leading-none sm:text-3xl`}>
        {icon} {value}
      </p>
    </article>
  );
}

export function KitchenStats({
  streak,
  takeoutUsd,
  showGraveyard = true,
}: {
  streak: number;
  takeoutUsd: number;
  showGraveyard?: boolean;
}) {
  return (
    <section aria-label="Kitchen streak and takeout saved" className="grid grid-cols-2 gap-3">
      <Stat label="Streak" value={`${streak} ${streak === 1 ? "day" : "days"}`} tone="bg-[#ffe0c2]" icon={<Flame />} />
      <Stat label="Takeout saved" value={formatTakeoutSaved(takeoutUsd)} tone="bg-[#d9f3c8]" icon={<Coin />} />
      {showGraveyard && <p className="col-span-2">
        <Link
          href="/profile/graveyard"
          className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          Ingredient Graveyard
        </Link>
      </p>}
    </section>
  );
}
