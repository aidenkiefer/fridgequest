import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";
import { formatTakeoutSaved } from "@/lib/profile/insights";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const tile =
  "rounded-2xl border-[3px] border-border px-3 py-3 shadow-[0_4px_var(--border)]";

function Flame() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="size-8"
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
      className="size-8"
      shapeRendering="crispEdges"
    >
      <path fill="#482835" d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2z" />
      <path fill="#ffbf69" d="M5 3h6v1h1v1h1v6h-1v1h-1v1H5v-1H4v-1H3V5h1V4h1z" />
      <path fill="#fff4c4" d="M6 5h4v1H6zm1 2h2v4H7z" />
    </svg>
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
    <section aria-label="Kitchen streak and takeout saved" className="grid gap-3 sm:grid-cols-2">
      <article className={`${tile} flex items-center gap-3 bg-[#ffe0c2]`}>
        <Flame />
        <div>
          <p className="font-mono text-xs font-bold tracking-widest text-muted uppercase">
            Streak
          </p>
          <p className={`${pixel.className} text-3xl leading-none`}>
            {streak} {streak === 1 ? "day" : "days"}
          </p>
        </div>
      </article>
      <article className={`${tile} flex items-center gap-3 bg-[#d9f3c8]`}>
        <Coin />
        <div>
          <p className="font-mono text-xs font-bold tracking-widest text-muted uppercase">
            Takeout saved
          </p>
          <p className={`${pixel.className} text-3xl leading-none`}>
            {formatTakeoutSaved(takeoutUsd)}
          </p>
        </div>
      </article>
      {showGraveyard && <p className="sm:col-span-2">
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
