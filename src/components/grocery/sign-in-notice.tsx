import Link from "next/link";
import { Pixelify_Sans } from "next/font/google";

const pixel = Pixelify_Sans({ subsets: ["latin"], weight: "700" });
const panel =
  "rounded-2xl border-[3px] border-border bg-card shadow-[0_4px_var(--border)]";
const button = `${pixel.className} flex min-h-12 items-center justify-center gap-2 rounded-xl border-[3px] border-border px-3 text-lg shadow-[0_3px_var(--border)] active:translate-y-[3px] active:shadow-none`;

export function GrocerySignInNotice() {
  return (
    <section className={`${panel} flex flex-col items-center gap-3 px-6 py-10 text-center`}>
      <h1 className={`${pixel.className} text-4xl`}>Sign in to keep a grocery list</h1>
      <Link href="/login?next=/grocery" className={`${button} mt-3 bg-[#ffd476]`}>
        Sign in
      </Link>
    </section>
  );
}
